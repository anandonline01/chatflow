import express from 'express';
import pool from '../config/database.js';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';
import { randomBytes } from 'node:crypto';
import { getSubscriptionLimits } from './subscription.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Get all chatbots for user
router.get('/', async (req: AuthRequest, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM chatbots WHERE user_id = $1 ORDER BY created_at DESC',
      [req.userId]
    );

    res.json({ chatbots: result.rows });
  } catch (error: any) {
    console.error('Get chatbots error:', error);
    res.status(500).json({ error: 'Failed to fetch chatbots' });
  }
});

// Get single chatbot
router.get('/:id', async (req: AuthRequest, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM chatbots WHERE id = $1 AND user_id = $2',
      [req.params.id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Chatbot not found' });
    }

    res.json({ chatbot: result.rows[0] });
  } catch (error: any) {
    console.error('Get chatbot error:', error);
    res.status(500).json({ error: 'Failed to fetch chatbot' });
  }
});

// Create chatbot
router.post('/', async (req: AuthRequest, res) => {
  try {
    const { name, description, widget_config } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Chatbot name is required' });
    }

    // Check subscription limits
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
        error: 'Your subscription is not active. Please activate your subscription to create chatbots.' 
      });
    }

    // Get subscription limits
    const limits = getSubscriptionLimits(user.subscription_tier);
    
    // Check chatbot limit (skip if unlimited -1)
    if (limits.chatbots !== -1) {
      const chatbotCountResult = await pool.query(
        'SELECT COUNT(*) FROM chatbots WHERE user_id = $1',
        [req.userId]
      );
      const chatbotCount = parseInt(chatbotCountResult.rows[0].count);
      
      if (chatbotCount >= limits.chatbots) {
        return res.status(403).json({ 
          error: `You have reached your chatbot limit (${limits.chatbots}). Upgrade your plan to create more chatbots.`,
          limit: limits.chatbots,
          current: chatbotCount
        });
      }
    }

    // Generate API key
    const apiKey = randomBytes(32).toString('hex');

    const result = await pool.query(
      `INSERT INTO chatbots (user_id, name, description, widget_config, api_key)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        req.userId,
        name,
        description || null,
        widget_config || {
          primary_color: '#3B82F6',
          welcome_message: 'Hello! How can I help you?',
          position: 'bottom-right',
          button_text: 'Chat with us',
        },
        apiKey,
      ]
    );

    res.status(201).json({ chatbot: result.rows[0] });
  } catch (error: any) {
    console.error('Create chatbot error:', error);
    res.status(500).json({ error: 'Failed to create chatbot' });
  }
});

// Update chatbot
router.put('/:id', async (req: AuthRequest, res) => {
  try {
    const { name, description, widget_config, is_active } = req.body;

    const updates: any[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (name !== undefined) {
      updates.push(`name = $${paramCount++}`);
      values.push(name);
    }
    if (description !== undefined) {
      updates.push(`description = $${paramCount++}`);
      values.push(description);
    }
    if (widget_config !== undefined) {
      updates.push(`widget_config = $${paramCount++}`);
      values.push(JSON.stringify(widget_config));
    }
    if (is_active !== undefined) {
      updates.push(`is_active = $${paramCount++}`);
      values.push(is_active);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push(`updated_at = NOW()`);
    values.push(req.params.id, req.userId);

    const result = await pool.query(
      `UPDATE chatbots 
       SET ${updates.join(', ')}
       WHERE id = $${paramCount++} AND user_id = $${paramCount++}
       RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Chatbot not found' });
    }

    res.json({ chatbot: result.rows[0] });
  } catch (error: any) {
    console.error('Update chatbot error:', error);
    res.status(500).json({ error: 'Failed to update chatbot' });
  }
});

// Delete chatbot
router.delete('/:id', async (req: AuthRequest, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM chatbots WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Chatbot not found' });
    }

    res.json({ message: 'Chatbot deleted successfully' });
  } catch (error: any) {
    console.error('Delete chatbot error:', error);
    res.status(500).json({ error: 'Failed to delete chatbot' });
  }
});

// Get chat URL for a chatbot (for authenticated users)
router.get('/:id/chat-url', async (req: AuthRequest, res) => {
  try {
    const result = await pool.query(
      'SELECT api_key FROM chatbots WHERE id = $1 AND user_id = $2',
      [req.params.id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Chatbot not found' });
    }

    const apiKey = result.rows[0].api_key;
    const chatUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/chat/${apiKey}`;

    res.json({ chat_url: chatUrl, api_key: apiKey });
  } catch (error: any) {
    console.error('Get chat URL error:', error);
    res.status(500).json({ error: 'Failed to get chat URL' });
  }
});

// Regenerate API key for a chatbot
router.post('/:id/regenerate-api-key', async (req: AuthRequest, res) => {
  try {
    // Verify chatbot belongs to user
    const chatbotCheck = await pool.query(
      'SELECT id FROM chatbots WHERE id = $1 AND user_id = $2',
      [req.params.id, req.userId]
    );

    if (chatbotCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Chatbot not found' });
    }

    // Generate new API key
    const newApiKey = randomBytes(32).toString('hex');

    // Update chatbot with new API key
    const result = await pool.query(
      `UPDATE chatbots 
       SET api_key = $1, updated_at = NOW()
       WHERE id = $2 AND user_id = $3
       RETURNING id, api_key, name`,
      [newApiKey, req.params.id, req.userId]
    );

    res.json({ 
      chatbot: result.rows[0],
      api_key: newApiKey,
      message: 'API key regenerated successfully'
    });
  } catch (error: any) {
    console.error('Regenerate API key error:', error);
    res.status(500).json({ error: 'Failed to regenerate API key' });
  }
});

export default router;

