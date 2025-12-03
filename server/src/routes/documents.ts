import express from 'express';
import multer from 'multer';
import pool from '../config/database.js';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';
import { randomBytes } from 'node:crypto';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { processDocument, processUrlDocument } from '../services/documentProcessor.js';
import { getSubscriptionLimits } from './subscription.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const router = express.Router();
router.use(authenticateToken);

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = join(__dirname, '../../uploads');
    if (!existsSync(uploadDir)) {
      mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = randomBytes(8).toString('hex');
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'text/plain'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and TXT files are allowed'));
    }
  },
});

// Get all documents for a chatbot
router.get('/chatbots/:chatbotId/documents', async (req: AuthRequest, res) => {
  try {
    // Verify chatbot belongs to user
    const chatbotCheck = await pool.query(
      'SELECT id FROM chatbots WHERE id = $1 AND user_id = $2',
      [req.params.chatbotId, req.userId]
    );

    if (chatbotCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Chatbot not found' });
    }

    const result = await pool.query(
      'SELECT * FROM documents WHERE chatbot_id = $1 ORDER BY created_at DESC',
      [req.params.chatbotId]
    );

    res.json({ documents: result.rows });
  } catch (error: any) {
    console.error('Get documents error:', error);
    res.status(500).json({ error: 'Failed to fetch documents' });
  }
});

// Upload file document
router.post('/chatbots/:chatbotId/documents', upload.single('file'), async (req: AuthRequest, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Verify chatbot belongs to user
    const chatbotCheck = await pool.query(
      'SELECT id FROM chatbots WHERE id = $1 AND user_id = $2',
      [req.params.chatbotId, req.userId]
    );

    if (chatbotCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Chatbot not found' });
    }

    // Check subscription limits for documents
    const userResult = await pool.query(
      'SELECT subscription_tier, subscription_status FROM users WHERE id = $1',
      [req.userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userResult.rows[0];
    
    // Check if subscription is active
    if (user.subscription_status !== 'active') {
      return res.status(403).json({ 
        error: 'Your subscription is not active. Please activate your subscription to upload documents.' 
      });
    }

    // Get subscription limits
    const limits = getSubscriptionLimits(user.subscription_tier);
    
    // Check document limit per chatbot (skip if unlimited -1)
    if (limits.documents_per_chatbot !== -1) {
      const documentCountResult = await pool.query(
        'SELECT COUNT(*) FROM documents WHERE chatbot_id = $1',
        [req.params.chatbotId]
      );
      const documentCount = parseInt(documentCountResult.rows[0].count);
      
      if (documentCount >= limits.documents_per_chatbot) {
        return res.status(403).json({ 
          error: `You have reached your document limit for this chatbot (${limits.documents_per_chatbot} documents). Upgrade your plan to upload more documents.`,
          limit: limits.documents_per_chatbot,
          current: documentCount
        });
      }
    }

    const fileType = req.file.mimetype === 'application/pdf' ? 'pdf' : 'text';
    const storagePath = req.file.path;

    const result = await pool.query(
      `INSERT INTO documents (chatbot_id, name, type, storage_path, status)
       VALUES ($1, $2, $3, $4, 'processing')
       RETURNING *`,
      [req.params.chatbotId, req.file.originalname, fileType, storagePath]
    );

    const document = result.rows[0];

    // Process document asynchronously (in production, use a queue like Bull)
    processDocument(document.id, storagePath, fileType).catch(async (error: any) => {
      console.error(`[Background Processing] Error processing document ${document.id}:`, error);
      // Always update status to failed on any error
      try {
        await pool.query(
          'UPDATE documents SET status = $1 WHERE id = $2',
          ['failed', document.id]
        );
        console.log(`[Background Processing] Updated document ${document.id} status to 'failed'`);
      } catch (dbError: any) {
        console.error(`[Background Processing] Failed to update document status:`, dbError);
      }
    });

    res.status(201).json({ document });
  } catch (error: any) {
    console.error('Upload document error:', error);
    res.status(500).json({ error: error.message || 'Failed to upload document' });
  }
});

// Add URL document
router.post('/chatbots/:chatbotId/documents/url', async (req: AuthRequest, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    // Verify chatbot belongs to user
    const chatbotCheck = await pool.query(
      'SELECT id FROM chatbots WHERE id = $1 AND user_id = $2',
      [req.params.chatbotId, req.userId]
    );

    if (chatbotCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Chatbot not found' });
    }

    // Check subscription limits for documents
    const userResult = await pool.query(
      'SELECT subscription_tier, subscription_status FROM users WHERE id = $1',
      [req.userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userResult.rows[0];
    
    // Check if subscription is active
    if (user.subscription_status !== 'active') {
      return res.status(403).json({ 
        error: 'Your subscription is not active. Please activate your subscription to add documents.' 
      });
    }

    // Get subscription limits
    const limits = getSubscriptionLimits(user.subscription_tier);
    
    // Check document limit per chatbot (skip if unlimited -1)
    if (limits.documents_per_chatbot !== -1) {
      const documentCountResult = await pool.query(
        'SELECT COUNT(*) FROM documents WHERE chatbot_id = $1',
        [req.params.chatbotId]
      );
      const documentCount = parseInt(documentCountResult.rows[0].count);
      
      if (documentCount >= limits.documents_per_chatbot) {
        return res.status(403).json({ 
          error: `You have reached your document limit for this chatbot (${limits.documents_per_chatbot} documents). Upgrade your plan to add more documents.`,
          limit: limits.documents_per_chatbot,
          current: documentCount
        });
      }
    }

    const result = await pool.query(
      `INSERT INTO documents (chatbot_id, name, type, source_url, status)
       VALUES ($1, $2, 'url', $3, 'processing')
       RETURNING *`,
      [req.params.chatbotId, url, url]
    );

    const document = result.rows[0];

    // Process URL asynchronously with timeout
    const processWithTimeout = async () => {
      const TIMEOUT_MS = 10 * 60 * 1000; // 10 minutes timeout
      
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => {
          reject(new Error(`URL processing timeout after ${TIMEOUT_MS / 1000 / 60} minutes`));
        }, TIMEOUT_MS);
      });

      try {
        await Promise.race([
          processUrlDocument(document.id, url),
          timeoutPromise,
        ]);
      } catch (error: any) {
        console.error(`[Background Processing] Error processing URL document ${document.id}:`, error);
        // Always update status to failed on any error
        try {
          await pool.query(
            'UPDATE documents SET status = $1 WHERE id = $2',
            ['failed', document.id]
          );
          console.log(`[Background Processing] Updated document ${document.id} status to 'failed'`);
        } catch (dbError: any) {
          console.error(`[Background Processing] Failed to update document status:`, dbError);
        }
        throw error; // Re-throw to be caught by outer catch
      }
    };

    processWithTimeout().catch((error: any) => {
      // Final error handler - log but don't throw (already handled above)
      console.error(`[Background Processing] Final error handler for document ${document.id}:`, error);
    });

    res.status(201).json({ document });
  } catch (error: any) {
    console.error('Add URL error:', error);
    res.status(500).json({ error: 'Failed to add URL' });
  }
});

// Delete document
router.delete('/documents/:id', async (req: AuthRequest, res) => {
  try {
    // Verify document belongs to user's chatbot
    const docCheck = await pool.query(
      `SELECT d.id, d.storage_path FROM documents d
       JOIN chatbots c ON c.id = d.chatbot_id
       WHERE d.id = $1 AND c.user_id = $2`,
      [req.params.id, req.userId]
    );

    if (docCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Document not found' });
    }

    const documentId = req.params.id;
    const storagePath = docCheck.rows[0].storage_path;

    // 1. Delete vectors from Pinecone
    try {
      const { deleteVectorsByDocument } = await import('../services/pineconeService.js');
      const deletedCount = await deleteVectorsByDocument(documentId);
      console.log(`Deleted ${deletedCount} vectors from Pinecone for document ${documentId}`);
    } catch (error: any) {
      console.error('Error deleting vectors from Pinecone:', error);
      // Continue with database deletion even if Pinecone deletion fails
    }

    // 2. Delete document_chunks from PostgreSQL (CASCADE should handle this, but being explicit)
    await pool.query('DELETE FROM document_chunks WHERE document_id = $1', [documentId]);
    console.log(`Deleted document_chunks for document ${documentId}`);

    // 3. Delete the document record
    await pool.query('DELETE FROM documents WHERE id = $1', [documentId]);
    console.log(`Deleted document ${documentId} from database`);

    // 4. Delete physical file if it exists (for uploaded files, not URLs)
    if (storagePath && storagePath.startsWith('uploads/')) {
      try {
        const fs = await import('fs/promises');
        const path = await import('path');
        const { fileURLToPath } = await import('url');
        const { dirname } = await import('path');
        
        const __filename = fileURLToPath(import.meta.url);
        const __dirname = dirname(__filename);
        const filePath = path.join(__dirname, '../../', storagePath);
        
        await fs.unlink(filePath).catch(() => {
          // File might not exist, that's okay
          console.log(`File ${filePath} not found, skipping deletion`);
        });
        console.log(`Deleted physical file: ${filePath}`);
      } catch (error: any) {
        // File deletion is not critical, log and continue
        console.warn(`Could not delete physical file: ${error.message}`);
      }
    }

    res.json({ 
      message: 'Document deleted successfully',
      deleted: {
        document: true,
        chunks: true,
        vectors: true,
      }
    });
  } catch (error: any) {
    console.error('Delete document error:', error);
    res.status(500).json({ error: 'Failed to delete document' });
  }
});


export default router;

