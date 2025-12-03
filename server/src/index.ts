import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import chatbotRoutes from './routes/chatbots.js';
import documentRoutes from './routes/documents.js';
import chatRoutes from './routes/chat.js';
import analyticsRoutes from './routes/analytics.js';
import subscriptionRoutes from './routes/subscription.js';
import healthRoutes from './routes/health.js';
import pool from './config/database.js';
import { setupLangSmithTracing } from './services/langsmithService.js';

dotenv.config();

// Setup LangSmith tracing
setupLangSmithTracing();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
const corsOptions = {
  origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:5173', 'http://localhost:80'],
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health check route (before other routes)
app.use('/api', healthRoutes);

// Routes
// IMPORTANT: Public routes (chat) must be registered BEFORE routes with /api prefix
// to avoid middleware conflicts
app.use('/api/chat', chatRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/chatbots', chatbotRoutes);
app.use('/api', documentRoutes);
app.use('/api', analyticsRoutes);
app.use('/api/subscription', subscriptionRoutes);

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});

