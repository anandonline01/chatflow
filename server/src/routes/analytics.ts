import express from 'express';
import pool from '../config/database.js';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticateToken);

// Get analytics for a chatbot
router.get('/chatbots/:id/analytics', async (req: AuthRequest, res) => {
  try {
    // Verify chatbot belongs to user
    const chatbotCheck = await pool.query(
      'SELECT id FROM chatbots WHERE id = $1 AND user_id = $2',
      [req.params.id, req.userId]
    );

    if (chatbotCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Chatbot not found' });
    }

    // Get aggregated analytics
    const analyticsResult = await pool.query(
      `SELECT 
        COUNT(DISTINCT cm.id) as total_messages,
        COUNT(DISTINCT cs.session_id) as unique_sessions,
        AVG(cm.response_time_ms)::INTEGER as avg_response_time_ms
       FROM chat_sessions cs
       LEFT JOIN chat_messages cm ON cm.session_id = cs.session_id
       WHERE cs.chatbot_id = $1
       AND cs.started_at >= CURRENT_DATE - INTERVAL '30 days'`,
      [req.params.id]
    );

    res.json({ analytics: analyticsResult.rows });
  } catch (error: any) {
    console.error('Get analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// Get conversations for a chatbot
router.get('/chatbots/:id/conversations', async (req: AuthRequest, res) => {
  try {
    // Verify chatbot belongs to user
    const chatbotCheck = await pool.query(
      'SELECT id FROM chatbots WHERE id = $1 AND user_id = $2',
      [req.params.id, req.userId]
    );

    if (chatbotCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Chatbot not found' });
    }

    const result = await pool.query(
      `SELECT cs.*, COUNT(cm.id) as message_count
       FROM chat_sessions cs
       LEFT JOIN chat_messages cm ON cm.session_id = cs.session_id
       WHERE cs.chatbot_id = $1
       GROUP BY cs.id
       ORDER BY cs.started_at DESC
       LIMIT 50`,
      [req.params.id]
    );

    res.json({ sessions: result.rows });
  } catch (error: any) {
    console.error('Get conversations error:', error);
    res.status(500).json({ error: 'Failed to fetch conversations' });
  }
});

export default router;

