import { readFileSync } from 'fs';
import pdf from 'pdf-parse';
import axios from 'axios';
import * as cheerio from 'cheerio';
import pool from '../config/database.js';
import { generateEmbedding } from './openaiService.js';
import { upsertVectors } from './pineconeService.js';
import { randomBytes } from 'node:crypto';

const CHUNK_SIZE = 2000; // Increased from 1000 to 2000 for faster processing
const CHUNK_OVERLAP = 200; // Overlap between chunks
const MAX_PDF_FILE_SIZE = 20 * 1024 * 1024; // 20MB max PDF file size
const MAX_TEXT_SIZE = 5 * 1024 * 1024; // 5MB max extracted text (reduced from 10MB)
const MAX_CHUNKS = 10000; // Maximum number of chunks to prevent array overflow (safety limit)

// Helper function to clean up uploaded files after processing
async function cleanupFile(filePath: string): Promise<void> {
  try {
    if (!filePath) return;
    
    // Only delete files in the uploads directory
    if (!filePath.includes('uploads')) {
      console.log(`[Cleanup] Skipping cleanup for non-upload file: ${filePath}`);
      return;
    }
    
    const fs = await import('fs/promises');
    const path = await import('path');
    const { fileURLToPath } = await import('url');
    const { dirname } = await import('path');
    
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = dirname(__filename);
    
    // Resolve the full path
    const fullPath = path.isAbsolute(filePath) 
      ? filePath 
      : path.join(__dirname, '../../', filePath);
    
    await fs.unlink(fullPath);
    console.log(`✅ Cleaned up file: ${fullPath}`);
  } catch (error: any) {
    // File might not exist (already deleted or never created)
    if (error.code !== 'ENOENT') {
      console.warn(`[Cleanup] Could not delete file ${filePath}:`, error.message);
    }
  }
}

export async function processDocument(documentId: string, storagePath: string, type: string) {
  try {
    console.log(`Processing document ${documentId}, type: ${type}`);

    // Extract text based on type (with memory limits)
    let text = '';
    if (type === 'pdf') {
      text = await extractTextFromPDF(storagePath);
    } else if (type === 'text') {
      text = await extractTextFromFile(storagePath);
    } else {
      throw new Error(`Unsupported document type: ${type}`);
    }

    // Limit text size to prevent memory issues (10MB max)
    const MAX_TEXT_SIZE = 10 * 1024 * 1024; // 10MB
    if (text.length > MAX_TEXT_SIZE) {
      console.warn(`Text size ${text.length} exceeds limit ${MAX_TEXT_SIZE}, truncating...`);
      text = text.substring(0, MAX_TEXT_SIZE);
    }

    if (!text || text.trim().length === 0) {
      throw new Error('No text extracted from document');
    }

    // Chunk the text
    const chunks = chunkText(text);

    // Get chatbot_id from document
    const docResult = await pool.query(
      'SELECT chatbot_id FROM documents WHERE id = $1',
      [documentId]
    );
    const chatbotId = docResult.rows[0]?.chatbot_id;

    if (!chatbotId) {
      throw new Error('Chatbot ID not found for document');
    }

    // Process chunks and generate embeddings in batches to avoid memory issues
    let processedChunks = 0;
    const BATCH_SIZE = 100; // Increased from 50 to 100 for faster processing
    const PINECONE_BATCH_SIZE = 100; // Pinecone batch limit
    
    // Update status to processing
    await pool.query(
      'UPDATE documents SET status = $1 WHERE id = $2',
      ['processing', documentId]
    );

    for (let batchStart = 0; batchStart < chunks.length; batchStart += BATCH_SIZE) {
      const batchEnd = Math.min(batchStart + BATCH_SIZE, chunks.length);
      const batch = chunks.slice(batchStart, batchEnd);
      
      const vectorsToUpsert: Array<{
        id: string;
        values: number[];
        metadata: {
          document_id: string;
          chunk_index: number;
          content: string;
          chatbot_id: string;
        };
      }> = [];

      // Process batch in parallel for faster processing
      const batchPromises = batch.map(async (chunk, i) => {
        const chunkIndex = batchStart + i;
        
        try {
          // Generate embedding
          const embedding = await generateEmbedding(chunk);

          // Store chunk in PostgreSQL (without embedding)
          const chunkId = randomBytes(16).toString('hex');
          await pool.query(
            `INSERT INTO document_chunks (id, document_id, content, chunk_index, embedding_id)
             VALUES ($1, $2, $3, $4, $5)`,
            [chunkId, documentId, chunk, chunkIndex, chunkId]
          );

          // Prepare vector for Pinecone
          return {
            id: chunkId,
            values: embedding,
            metadata: {
              document_id: documentId,
              chunk_index: chunkIndex,
              content: chunk,
              chatbot_id: chatbotId,
            },
          };
        } catch (error: any) {
          console.error(`Error processing chunk ${chunkIndex}:`, error);
          // If it's an API key error, mark document as failed
          if (error.message?.includes('OPENAI_API_KEY') || error.message?.includes('PINECONE')) {
            throw error; // Re-throw to fail the entire document
          }
          // Return null for failed chunks (will be filtered out)
          return null;
        }
      });

      // Wait for all chunks in batch to process
      const batchResults = await Promise.all(batchPromises);
      const validVectors = batchResults.filter((v): v is NonNullable<typeof v> => v !== null);
      vectorsToUpsert.push(...validVectors);
      processedChunks += validVectors.length;

      // Upsert batch to Pinecone immediately to free memory
      if (vectorsToUpsert.length > 0) {
        try {
          // Upsert in Pinecone batches of 100 (parallel for faster processing)
          const pineconeBatches = [];
          for (let i = 0; i < vectorsToUpsert.length; i += PINECONE_BATCH_SIZE) {
            pineconeBatches.push(vectorsToUpsert.slice(i, i + PINECONE_BATCH_SIZE));
          }
          
          // Upsert all batches in parallel (Pinecone can handle concurrent requests)
          await Promise.all(pineconeBatches.map(batch => upsertVectors(batch)));
          
          console.log(`Upserted batch of ${vectorsToUpsert.length} vectors to Pinecone`);
          
          // Update chunk count in database for progress tracking
          await pool.query(
            'UPDATE documents SET chunk_count = $1 WHERE id = $2',
            [processedChunks, documentId]
          );
          
          // Clear batch from memory
          vectorsToUpsert.length = 0;
        } catch (error: any) {
          console.error('Error upserting vectors to Pinecone:', error);
          // Don't throw - continue processing other batches
        }
      }

      // Force garbage collection hint (if available)
      if (global.gc) {
        global.gc();
      }
    }

    // Update document status
    await pool.query(
      'UPDATE documents SET status = $1, chunk_count = $2 WHERE id = $3',
      ['completed', processedChunks, documentId]
    );

    console.log(`✅ Document ${documentId} processed: ${processedChunks} chunks`);
    
    // Clean up: Delete the original file after successful processing
    await cleanupFile(storagePath);
  } catch (error: any) {
    console.error(`❌ Error processing document ${documentId}:`, error);
    console.error(`Error details:`, {
      message: error.message,
      stack: error.stack,
      name: error.name,
    });
    
    // Always update status to failed
    try {
      await pool.query(
        'UPDATE documents SET status = $1 WHERE id = $2',
        ['failed', documentId]
      );
      console.log(`✅ Updated document ${documentId} status to 'failed'`);
    } catch (dbError: any) {
      console.error(`❌ Failed to update document status in database:`, dbError);
    }
    
    // Clean up: Delete the original file even if processing failed
    if (storagePath) {
      await cleanupFile(storagePath).catch((err: any) => {
        console.warn(`Failed to cleanup file ${storagePath}:`, err.message);
      });
    }
    
    throw error;
  }
}

export async function processUrlDocument(documentId: string, url: string) {
  try {
    console.log(`Processing URL document ${documentId}: ${url}`);

    // Fetch and scrape URL
    let text = await scrapeUrl(url);

    // Limit text size to prevent memory issues (5MB max)
    if (text.length > MAX_TEXT_SIZE) {
      console.warn(`[URL] Text size ${(text.length / 1024 / 1024).toFixed(2)}MB exceeds limit ${(MAX_TEXT_SIZE / 1024 / 1024).toFixed(2)}MB, truncating...`);
      text = text.substring(0, MAX_TEXT_SIZE);
    }

    if (!text || text.trim().length === 0) {
      throw new Error('No text extracted from URL');
    }

    // Chunk the text
    const chunks = chunkText(text);

    // Get chatbot_id from document
    const docResult = await pool.query(
      'SELECT chatbot_id FROM documents WHERE id = $1',
      [documentId]
    );
    const chatbotId = docResult.rows[0]?.chatbot_id;

    if (!chatbotId) {
      throw new Error('Chatbot ID not found for document');
    }

    // Process chunks and generate embeddings in batches to avoid memory issues
    let processedChunks = 0;
    // Dynamically adjust batch size based on document size to prevent memory issues
    const textSizeMB = text.length / (1024 * 1024);
    const BATCH_SIZE = textSizeMB > 5 ? 25 : (textSizeMB > 2 ? 50 : 100); // Smaller batches for large docs
    const PINECONE_BATCH_SIZE = 50; // Reduced from 100 to 50 for better memory management
    
    console.log(`[Memory] Processing ${chunks.length} chunks, text size: ${textSizeMB.toFixed(2)}MB, batch size: ${BATCH_SIZE}`);
    
    // Update status to processing
    await pool.query(
      'UPDATE documents SET status = $1 WHERE id = $2',
      ['processing', documentId]
    );

    for (let batchStart = 0; batchStart < chunks.length; batchStart += BATCH_SIZE) {
      const batchEnd = Math.min(batchStart + BATCH_SIZE, chunks.length);
      const batch = chunks.slice(batchStart, batchEnd);
      
      const vectorsToUpsert: Array<{
        id: string;
        values: number[];
        metadata: {
          document_id: string;
          chunk_index: number;
          content: string;
          chatbot_id: string;
        };
      }> = [];

      // Process batch - use sequential for large documents to save memory
      if (textSizeMB > 5) {
        // Sequential processing for large documents
        for (let i = 0; i < batch.length; i++) {
          const chunkIndex = batchStart + i;
          const chunk = batch[i];
          
          try {
            const embedding = await generateEmbedding(chunk);
            const chunkId = randomBytes(16).toString('hex');
            
            await pool.query(
              `INSERT INTO document_chunks (id, document_id, content, chunk_index, embedding_id)
               VALUES ($1, $2, $3, $4, $5)`,
              [chunkId, documentId, chunk, chunkIndex, chunkId]
            );

            vectorsToUpsert.push({
              id: chunkId,
              values: embedding,
              metadata: {
                document_id: documentId,
                chunk_index: chunkIndex,
                content: chunk,
                chatbot_id: chatbotId,
              },
            });

            processedChunks++;
            
            // Upsert to Pinecone every 10 chunks for large docs to free memory
            if (vectorsToUpsert.length >= 10) {
              await upsertVectors(vectorsToUpsert);
              await pool.query(
                'UPDATE documents SET chunk_count = $1 WHERE id = $2',
                [processedChunks, documentId]
              );
              vectorsToUpsert.length = 0;
              
              // Force GC hint
              if (global.gc) {
                global.gc();
              }
            }
          } catch (error: any) {
            console.error(`Error processing chunk ${chunkIndex}:`, error);
            if (error.message?.includes('OPENAI_API_KEY') || error.message?.includes('PINECONE')) {
              throw error;
            }
          }
        }
      } else {
        // Parallel processing for smaller documents (faster)
        const batchPromises = batch.map(async (chunk, i) => {
          const chunkIndex = batchStart + i;
          
          try {
            // Generate embedding
            const embedding = await generateEmbedding(chunk);

            // Store chunk in PostgreSQL (without embedding)
            const chunkId = randomBytes(16).toString('hex');
            await pool.query(
              `INSERT INTO document_chunks (id, document_id, content, chunk_index, embedding_id)
               VALUES ($1, $2, $3, $4, $5)`,
              [chunkId, documentId, chunk, chunkIndex, chunkId]
            );

            // Prepare vector for Pinecone
            return {
              id: chunkId,
              values: embedding,
              metadata: {
                document_id: documentId,
                chunk_index: chunkIndex,
                content: chunk,
                chatbot_id: chatbotId,
              },
            };
          } catch (error: any) {
            console.error(`Error processing chunk ${chunkIndex}:`, error);
            if (error.message?.includes('OPENAI_API_KEY') || error.message?.includes('PINECONE')) {
              throw error;
            }
            // Return null for failed chunks (will be filtered out)
            return null;
          }
        });

        // Wait for all chunks in batch to process
        const batchResults = await Promise.all(batchPromises);
        const validVectors = batchResults.filter((v): v is NonNullable<typeof v> => v !== null);
        vectorsToUpsert.push(...validVectors);
        processedChunks += validVectors.length;
      }

      // Upsert batch to Pinecone immediately to free memory
      if (vectorsToUpsert.length > 0) {
        try {
          // Upsert in Pinecone batches of 100 (parallel for faster processing)
          const pineconeBatches = [];
          for (let i = 0; i < vectorsToUpsert.length; i += PINECONE_BATCH_SIZE) {
            pineconeBatches.push(vectorsToUpsert.slice(i, i + PINECONE_BATCH_SIZE));
          }
          
          // Upsert all batches in parallel (Pinecone can handle concurrent requests)
          await Promise.all(pineconeBatches.map(batch => upsertVectors(batch)));
          
          console.log(`Upserted batch of ${vectorsToUpsert.length} vectors to Pinecone`);
          
          // Update chunk count in database for progress tracking
          await pool.query(
            'UPDATE documents SET chunk_count = $1 WHERE id = $2',
            [processedChunks, documentId]
          );
          
          // Clear batch from memory
          vectorsToUpsert.length = 0;
        } catch (error: any) {
          console.error('Error upserting vectors to Pinecone:', error);
          // Don't throw - continue processing other batches
        }
      }

      // Force garbage collection hint (if available)
      if (global.gc) {
        global.gc();
      }
    }

    // Update document status
    await pool.query(
      'UPDATE documents SET status = $1, chunk_count = $2 WHERE id = $3',
      ['completed', processedChunks, documentId]
    );

    console.log(`✅ URL document ${documentId} processed: ${processedChunks} chunks`);
    // Note: URL documents don't have physical files to clean up
  } catch (error: any) {
    console.error(`❌ Error processing URL document ${documentId}:`, error);
    console.error(`Error details:`, {
      message: error.message,
      stack: error.stack,
      name: error.name,
    });
    
    // Always update status to failed, with error message if possible
    try {
      await pool.query(
        'UPDATE documents SET status = $1 WHERE id = $2',
        ['failed', documentId]
      );
      console.log(`✅ Updated document ${documentId} status to 'failed'`);
    } catch (dbError: any) {
      console.error(`❌ Failed to update document status in database:`, dbError);
    }
    
    // Note: URL documents don't have physical files to clean up
    
    throw error;
  }
}

async function extractTextFromPDF(filePath: string): Promise<string> {
  try {
    // Check file size BEFORE reading to prevent memory issues
    const fs = await import('fs/promises');
    const stats = await fs.stat(filePath);
    
    if (stats.size > MAX_PDF_FILE_SIZE) {
      throw new Error(`PDF file size (${(stats.size / 1024 / 1024).toFixed(2)}MB) exceeds limit of ${(MAX_PDF_FILE_SIZE / 1024 / 1024).toFixed(2)}MB`);
    }
    
    console.log(`[PDF] Reading PDF: ${(stats.size / 1024 / 1024).toFixed(2)}MB`);
    
    const dataBuffer = readFileSync(filePath);
    const data = await pdf(dataBuffer);
    const text = data.text;
    
    // Clear buffer to free memory immediately
    dataBuffer.fill(0);
    
    return text;
  } catch (error: any) {
    throw new Error(`Failed to extract text from PDF: ${error.message || error}`);
  }
}

async function extractTextFromFile(filePath: string): Promise<string> {
  try {
    // Check file size first (limit to 50MB)
    const fs = await import('fs');
    const stats = fs.statSync(filePath);
    const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
    
    if (stats.size > MAX_FILE_SIZE) {
      throw new Error(`Text file size (${(stats.size / 1024 / 1024).toFixed(2)}MB) exceeds limit of ${MAX_FILE_SIZE / 1024 / 1024}MB`);
    }

    return readFileSync(filePath, 'utf-8');
  } catch (error: any) {
    throw new Error(`Failed to read text file: ${error.message || error}`);
  }
}

async function scrapeUrl(url: string): Promise<string> {
  try {
    console.log(`[Scrape] Starting to scrape URL: ${url}`);
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      timeout: 60000, // 60 seconds timeout for large pages
      maxContentLength: MAX_TEXT_SIZE * 2, // Limit response size to 2x MAX_TEXT_SIZE
      maxBodyLength: MAX_TEXT_SIZE * 2,
      validateStatus: (status) => status >= 200 && status < 400, // Accept 2xx and 3xx
    });
    
    console.log(`[Scrape] Successfully fetched URL, status: ${response.status}, content length: ${response.data?.length || 0}`);

    const $ = cheerio.load(response.data);
    
    // Remove script and style elements, and other non-content elements
    $('script, style, nav, footer, header, aside, .sidebar, .navigation, .menu').remove();
    
    // For Wikipedia and similar sites, focus on main content
    let text = '';
    const mainContent = $('main, article, .content, .main-content, #content, #mw-content-text');
    
    if (mainContent.length > 0) {
      // Extract text from main content area
      text = mainContent.text();
    } else {
      // Fallback to body if no main content found
      text = $('body').text();
    }
    
    // Clean up text (remove extra whitespace)
    text = text
      .replace(/\s+/g, ' ')
      .replace(/\n\s*\n/g, '\n')
      .trim();
    
    // Limit text size early to prevent memory issues
    if (text.length > MAX_TEXT_SIZE) {
      console.warn(`[Scrape] Extracted text ${(text.length / 1024 / 1024).toFixed(2)}MB exceeds limit, truncating...`);
      text = text.substring(0, MAX_TEXT_SIZE);
    }
    
    console.log(`[Scrape] Successfully extracted ${(text.length / 1024).toFixed(2)}KB of text from URL`);
    return text;
  } catch (error: any) {
    console.error(`[Scrape] Error scraping URL ${url}:`, {
      code: error.code,
      message: error.message,
      response: error.response?.status,
    });
    
    if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      throw new Error(`Failed to scrape URL: Request timeout after 60 seconds. The page may be too large or the server is slow.`);
    }
    
    if (error.response) {
      throw new Error(`Failed to scrape URL: HTTP ${error.response.status} - ${error.response.statusText}`);
    }
    
    if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
      throw new Error(`Failed to scrape URL: Cannot connect to server. Please check if the URL is correct.`);
    }
    
    throw new Error(`Failed to scrape URL: ${error.message || error}`);
  }
}

function chunkText(text: string): string[] {
  const chunks: string[] = [];
  let start = 0;
  let chunkCount = 0;

  // Estimate maximum chunks to prevent array overflow
  const estimatedChunks = Math.ceil(text.length / (CHUNK_SIZE - CHUNK_OVERLAP));
  if (estimatedChunks > MAX_CHUNKS) {
    console.warn(`[Chunk] Text would create ${estimatedChunks} chunks, limiting to ${MAX_CHUNKS} chunks`);
    // Truncate text to prevent overflow
    const maxTextLength = MAX_CHUNKS * (CHUNK_SIZE - CHUNK_OVERLAP);
    text = text.substring(0, maxTextLength);
    console.warn(`[Chunk] Text truncated to ${(text.length / 1024 / 1024).toFixed(2)}MB`);
  }

  while (start < text.length && chunkCount < MAX_CHUNKS) {
    let end = start + CHUNK_SIZE;

    // If not at the end, try to break at a sentence or word boundary
    if (end < text.length) {
      // Try to break at sentence end
      const sentenceEnd = text.lastIndexOf('.', end);
      const paragraphEnd = text.lastIndexOf('\n\n', end);
      
      if (paragraphEnd > start && paragraphEnd > sentenceEnd) {
        end = paragraphEnd + 2;
      } else if (sentenceEnd > start) {
        end = sentenceEnd + 1;
      } else {
        // Break at word boundary
        const wordEnd = text.lastIndexOf(' ', end);
        if (wordEnd > start) {
          end = wordEnd;
        }
      }
    }

    const chunk = text.slice(start, end).trim();
    if (chunk.length > 0) {
      try {
        chunks.push(chunk);
        chunkCount++;
      } catch (error: any) {
        // If array push fails (array too large), stop chunking
        console.error(`[Chunk] Failed to add chunk ${chunkCount}: ${error.message}`);
        console.warn(`[Chunk] Stopping chunking at ${chunkCount} chunks to prevent overflow`);
        break;
      }
    }

    // Move start position with overlap
    start = end - CHUNK_OVERLAP;
    if (start < 0) start = end;
    
    // Safety check: if we're not making progress, break to prevent infinite loop
    if (start >= text.length) {
      break;
    }
  }

  console.log(`[Chunk] Created ${chunks.length} chunks from ${(text.length / 1024 / 1024).toFixed(2)}MB text`);
  
  if (chunks.length === 0) {
    throw new Error('No chunks created from text');
  }

  return chunks;
}

