import express from 'express';
import pool from '../config/database.js';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Get current subscription
router.get('/', async (req: AuthRequest, res) => {
  try {
    const result = await pool.query(
      `SELECT 
        subscription_tier, 
        subscription_status, 
        stripe_customer_id, 
        stripe_subscription_id,
        created_at
       FROM users 
       WHERE id = $1`,
      [req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];

    // Get subscription limits based on tier
    const limits = getSubscriptionLimits(user.subscription_tier);

    res.json({
      subscription: {
        tier: user.subscription_tier,
        status: user.subscription_status,
        stripe_customer_id: user.stripe_customer_id,
        stripe_subscription_id: user.stripe_subscription_id,
        created_at: user.created_at,
        limits,
      },
    });
  } catch (error: any) {
    console.error('Get subscription error:', error);
    res.status(500).json({ error: 'Failed to fetch subscription' });
  }
});

// Update subscription tier (for testing/manual upgrades)
router.put('/tier', async (req: AuthRequest, res) => {
  try {
    const { tier } = req.body;

    if (!tier || !['free', 'starter', 'pro'].includes(tier)) {
      return res.status(400).json({ error: 'Invalid subscription tier' });
    }

    const result = await pool.query(
      `UPDATE users 
       SET subscription_tier = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING subscription_tier, subscription_status`,
      [tier, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const limits = getSubscriptionLimits(tier);

    res.json({
      subscription: {
        tier: result.rows[0].subscription_tier,
        status: result.rows[0].subscription_status,
        limits,
      },
      message: 'Subscription tier updated successfully',
    });
  } catch (error: any) {
    console.error('Update subscription tier error:', error);
    res.status(500).json({ error: 'Failed to update subscription tier' });
  }
});

// Cancel subscription
router.post('/cancel', async (req: AuthRequest, res) => {
  try {
    const result = await pool.query(
      `UPDATE users 
       SET subscription_status = 'cancelled', updated_at = NOW()
       WHERE id = $1 AND subscription_tier != 'free'
       RETURNING subscription_tier, subscription_status`,
      [req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ error: 'No active subscription to cancel' });
    }

    res.json({
      message: 'Subscription cancelled successfully',
      subscription: {
        tier: result.rows[0].subscription_tier,
        status: result.rows[0].subscription_status,
      },
    });
  } catch (error: any) {
    console.error('Cancel subscription error:', error);
    res.status(500).json({ error: 'Failed to cancel subscription' });
  }
});

// Reactivate subscription
router.post('/reactivate', async (req: AuthRequest, res) => {
  try {
    const result = await pool.query(
      `UPDATE users 
       SET subscription_status = 'active', updated_at = NOW()
       WHERE id = $1 AND subscription_status = 'cancelled'
       RETURNING subscription_tier, subscription_status`,
      [req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ error: 'No cancelled subscription to reactivate' });
    }

    const limits = getSubscriptionLimits(result.rows[0].subscription_tier);

    res.json({
      message: 'Subscription reactivated successfully',
      subscription: {
        tier: result.rows[0].subscription_tier,
        status: result.rows[0].subscription_status,
        limits,
      },
    });
  } catch (error: any) {
    console.error('Reactivate subscription error:', error);
    res.status(500).json({ error: 'Failed to reactivate subscription' });
  }
});

// Get subscription plans/pricing
router.get('/plans', async (req: AuthRequest, res) => {
  try {
    const plans = [
      {
        id: 'free',
        name: 'Free',
        price: 0,
        priceLabel: 'Free',
        features: [
          '1 chatbot',
          '10 documents per chatbot',
          '1,000 messages/month',
          'Basic support',
        ],
        limits: {
          chatbots: 1,
          documents_per_chatbot: 10,
          messages_per_month: 1000,
        },
      },
      {
        id: 'starter',
        name: 'Starter',
        price: 30,
        priceLabel: '$30/month',
        features: [
          '5 chatbots',
          '50 documents per chatbot',
          '10,000 messages/month',
          'Priority support',
          'Custom branding',
        ],
        limits: {
          chatbots: 5,
          documents_per_chatbot: 50,
          messages_per_month: 10000,
        },
      },
      {
        id: 'pro',
        name: 'Pro',
        price: 99,
        priceLabel: '$99/month',
        features: [
          'Unlimited chatbots',
          'Unlimited documents',
          'Unlimited messages',
          'Priority support',
          'Custom branding',
          'Advanced analytics',
          'API access',
        ],
        limits: {
          chatbots: -1, // -1 means unlimited
          documents_per_chatbot: -1,
          messages_per_month: -1,
        },
      },
    ];

    res.json({ plans });
  } catch (error: any) {
    console.error('Get plans error:', error);
    res.status(500).json({ error: 'Failed to fetch plans' });
  }
});

// Helper function to get subscription limits (exported for use in other routes)
export function getSubscriptionLimits(tier: string) {
  const limits: Record<string, any> = {
    free: {
      chatbots: 1,
      documents_per_chatbot: 10,
      messages_per_month: 1000,
    },
    starter: {
      chatbots: 5,
      documents_per_chatbot: 50,
      messages_per_month: 10000,
    },
    pro: {
      chatbots: -1, // -1 means unlimited
      documents_per_chatbot: -1,
      messages_per_month: -1,
    },
  };

  return limits[tier] || limits.free;
}

export default router;

