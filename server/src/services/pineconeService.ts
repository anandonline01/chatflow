import { Pinecone } from '@pinecone-database/pinecone';
import dotenv from 'dotenv';

dotenv.config();

let pineconeClient: Pinecone | null = null;
const INDEX_NAME = process.env.PINECONE_INDEX_NAME || 'chatflow-embeddings';

// Initialize Pinecone client
export async function getPineconeClient(): Promise<Pinecone> {
  if (!process.env.PINECONE_API_KEY) {
    throw new Error('PINECONE_API_KEY is not set. Please add it to server/.env file');
  }

  if (!pineconeClient) {
    try {
      // Pinecone v3+ initialization
      pineconeClient = new Pinecone({
        apiKey: process.env.PINECONE_API_KEY,
      });
      console.log('✅ Pinecone client initialized');
    } catch (error: any) {
      console.error('Error initializing Pinecone client:', error);
      throw new Error(`Failed to initialize Pinecone: ${error.message}`);
    }
  }

  return pineconeClient;
}

// Get or create index
export async function getIndex() {
  const client = await getPineconeClient();
  
  // Check if index exists by trying to describe it
  let indexExists = false;
  try {
    const indexList = await client.listIndexes();
    indexExists = indexList.indexes?.some((idx: any) => idx.name === INDEX_NAME) || false;
  } catch (error: any) {
    // If list fails, try to describe directly
    try {
      await client.describeIndex(INDEX_NAME);
      indexExists = true;
    } catch {
      indexExists = false;
    }
  }
  
  if (!indexExists) {
    // Create index if it doesn't exist
    console.log(`📦 Creating Pinecone index: ${INDEX_NAME}`);
    try {
      const createOptions: any = {
        name: INDEX_NAME,
        dimension: 1536, // OpenAI text-embedding-3-small dimension
        metric: 'cosine' as const,
      };

      // Add serverless spec if cloud is specified
      if (process.env.PINECONE_CLOUD) {
        createOptions.spec = {
          serverless: {
            cloud: process.env.PINECONE_CLOUD as 'aws' | 'gcp',
            region: process.env.PINECONE_REGION || 'us-east-1',
          },
        };
      } else {
        // Default to serverless if not specified
        createOptions.spec = {
          serverless: {
            cloud: 'aws' as const,
            region: 'us-east-1',
          },
        };
      }

      await client.createIndex(createOptions);
      
      // Wait for index to be ready
      console.log('⏳ Waiting for index to be ready...');
      let ready = false;
      let attempts = 0;
      const maxAttempts = 30;
      
      while (!ready && attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 2000));
        try {
          const indexDescription = await client.describeIndex(INDEX_NAME);
          if (indexDescription.status?.ready) {
            ready = true;
            console.log('✅ Pinecone index is ready!');
          } else {
            console.log(`   Attempt ${attempts + 1}/${maxAttempts}: Index not ready yet...`);
          }
        } catch (err: any) {
          // Still creating or error
          if (attempts % 5 === 0) {
            console.log(`   Attempt ${attempts + 1}/${maxAttempts}: Waiting...`);
          }
        }
        attempts++;
      }
      
      if (!ready) {
        console.warn('⚠️  Index creation is taking longer than expected. It may still be initializing.');
      }
    } catch (error: any) {
      console.error('❌ Error creating Pinecone index:', error);
      // Don't throw - allow the app to continue, index might already exist
      console.warn('⚠️  Continuing without index creation. If index exists, operations will work.');
    }
  }

  return client.index(INDEX_NAME);
}

// Upsert vectors to Pinecone
export async function upsertVectors(
  vectors: Array<{
    id: string;
    values: number[];
    metadata: {
      document_id: string;
      chunk_index: number;
      content: string;
      chatbot_id: string;
    };
  }>
) {
  try {
    if (vectors.length === 0) {
      return; // Nothing to upsert
    }

    const index = await getIndex();
    
    // Ensure all vectors have valid dimensions (1536)
    const validVectors = vectors.filter(v => v.values.length === 1536);
    
    if (validVectors.length === 0) {
      throw new Error('No valid vectors to upsert (all must have 1536 dimensions)');
    }

    if (validVectors.length !== vectors.length) {
      console.warn(`Filtered out ${vectors.length - validVectors.length} invalid vectors`);
    }

    await index.upsert(validVectors);
    console.log(`✅ Upserted ${validVectors.length} vectors to Pinecone`);
  } catch (error: any) {
    console.error('Error upserting vectors to Pinecone:', error);
    
    // Handle specific errors
    if (error.message?.includes('PINECONE_API_KEY')) {
      throw new Error('PINECONE_API_KEY is not set. Please add it to server/.env file');
    }
    
    if (error.message?.includes('index') || error.message?.includes('not found')) {
      throw new Error('Pinecone index not found. It will be created automatically, please try again in a few moments.');
    }
    
    throw new Error(`Failed to upsert vectors: ${error.message}`);
  }
}

// Query similar vectors from Pinecone
export async function queryVectors(
  queryVector: number[],
  chatbotId: string,
  topK: number = 5,
  filter?: any
) {
  try {
    const index = await getIndex();
    
    // Build filter - Pinecone uses $eq for equality
    const queryFilter: any = {
      chatbot_id: { $eq: chatbotId },
    };
    
    // Merge with additional filters if provided
    if (filter) {
      Object.assign(queryFilter, filter);
    }
    
    const queryResponse = await index.query({
      vector: queryVector,
      topK,
      includeMetadata: true,
      filter: Object.keys(queryFilter).length > 0 ? queryFilter : undefined,
    });

    return queryResponse.matches || [];
  } catch (error: any) {
    console.error('Error querying Pinecone:', error);
    
    // Handle specific Pinecone errors
    if (error.message?.includes('PINECONE_API_KEY')) {
      throw new Error('PINECONE_API_KEY is not set. Please add it to server/.env file');
    }
    
    if (error.message?.includes('index') || error.message?.includes('not found')) {
      console.warn('Pinecone index may not exist yet. It will be created on first document upload.');
      return [];
    }
    
    throw new Error(`Failed to query vectors: ${error.message}`);
  }
}

// Delete vectors by document ID
export async function deleteVectorsByDocument(documentId: string) {
  try {
    const index = await getIndex();
    
    // Method 1: Try to delete using filter (most efficient if supported)
    try {
      await index.deleteMany({
        filter: {
          document_id: { $eq: documentId },
        },
      });
      console.log(`✅ Deleted vectors from Pinecone for document ${documentId} using filter`);
      // Return a positive number to indicate success (we don't know exact count with filter delete)
      return 1;
    } catch (filterError: any) {
      // If filter-based delete doesn't work, fall back to query + delete by ID
      console.log('Filter-based delete not supported, using query + delete by ID method');
      
      // Query all vectors for this document to get their IDs
      const queryResponse = await index.query({
        vector: new Array(1536).fill(0), // Dummy vector for filtering
        topK: 10000, // Maximum allowed by Pinecone
        includeMetadata: true,
        filter: {
          document_id: { $eq: documentId },
        },
      });

      if (queryResponse.matches && queryResponse.matches.length > 0) {
        // Extract vector IDs
        const vectorIds = queryResponse.matches.map(match => match.id);
        
        // Delete vectors in batches
        const BATCH_SIZE = 1000;
        let deletedCount = 0;
        
        for (let i = 0; i < vectorIds.length; i += BATCH_SIZE) {
          const batch = vectorIds.slice(i, i + BATCH_SIZE);
          try {
            // Try deleteMany with array of IDs
            await index.deleteMany(batch);
            deletedCount += batch.length;
            console.log(`Deleted ${batch.length} vectors (batch ${Math.floor(i / BATCH_SIZE) + 1})`);
          } catch (batchError: any) {
            // If batch delete fails, try individual deletes
            console.warn(`Batch delete failed, trying individual deletes: ${batchError.message}`);
            for (const id of batch) {
              try {
                await index.delete1([id]);
                deletedCount++;
              } catch (err: any) {
                console.warn(`Failed to delete vector ${id}: ${err.message}`);
              }
            }
          }
        }
        
        console.log(`✅ Deleted ${deletedCount} vectors from Pinecone for document ${documentId}`);
        return deletedCount;
      } else {
        console.log(`No vectors found for document ${documentId}`);
        return 0;
      }
    }
  } catch (error: any) {
    console.error('Error deleting vectors from Pinecone:', error);
    
    // If index doesn't exist or other errors, log but don't throw
    // This allows document deletion to continue even if Pinecone deletion fails
    if (error.message?.includes('index') || error.message?.includes('not found')) {
      console.warn('Pinecone index may not exist. Skipping vector deletion.');
      return 0;
    }
    
    // For other errors, log but don't throw to allow document deletion to proceed
    console.warn(`Warning: Could not delete vectors from Pinecone: ${error.message}`);
    return 0;
  }
}

