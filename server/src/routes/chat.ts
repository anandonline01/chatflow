import express from 'express';
import pool from '../config/database.js';
import { randomBytes } from 'node:crypto';
import { generateEmbedding } from '../services/openaiService.js';
import { generateChatResponse, generateChatResponseStream } from '../services/openaiService.js';
import { findSimilarChunks } from '../services/vectorSearch.js';

const router = express.Router();

// Debug endpoint to test route registration
router.get('/test', (req, res) => {
  res.json({ message: 'Chat routes are working!', timestamp: new Date().toISOString() });
});

// Public chat endpoint (uses API key for authentication)
// IMPORTANT: This must come BEFORE the /:apiKey/info route to avoid route conflicts
router.post('/:apiKey', async (req, res) => {
  try {
    const { apiKey } = req.params;
    const { session_id, message } = req.body;

    console.log(`[CHAT] POST /api/chat/${apiKey.substring(0, 10)}... - Message: ${message?.substring(0, 50)}`);

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Verify API key and get chatbot
    const chatbotResult = await pool.query(
      'SELECT * FROM chatbots WHERE api_key = $1 AND is_active = true',
      [apiKey]
    );

    console.log(`[CHAT] Found ${chatbotResult.rows.length} chatbot(s) with API key`);

    if (chatbotResult.rows.length === 0) {
      console.log(`[CHAT] Chatbot not found or inactive for API key: ${apiKey.substring(0, 10)}...`);
      return res.status(404).json({ error: 'Chatbot not found or inactive' });
    }

    const chatbot = chatbotResult.rows[0];

    // Get or create session
    let sessionId = session_id;
    if (!sessionId) {
      // Create new session
      sessionId = `session-${Date.now()}-${randomBytes(8).toString('hex')}`;
      
      await pool.query(
        `INSERT INTO chat_sessions (chatbot_id, session_id, user_ip, user_agent)
         VALUES ($1, $2, $3, $4)`,
        [chatbot.id, sessionId, req.ip, req.get('user-agent')]
      );
      console.log(`[CHAT] Created new session: ${sessionId}`);
    } else {
      // Check if session exists, if not create it
      const sessionCheck = await pool.query(
        'SELECT id FROM chat_sessions WHERE session_id = $1',
        [sessionId]
      );
      
      if (sessionCheck.rows.length === 0) {
        // Session doesn't exist, create it
        console.log(`[CHAT] Session ${sessionId} not found, creating new session`);
        await pool.query(
          `INSERT INTO chat_sessions (chatbot_id, session_id, user_ip, user_agent)
           VALUES ($1, $2, $3, $4)`,
          [chatbot.id, sessionId, req.ip, req.get('user-agent')]
        );
      } else {
        // Update last message time for existing session
        await pool.query(
          'UPDATE chat_sessions SET last_message_at = NOW() WHERE session_id = $1',
          [sessionId]
        );
        console.log(`[CHAT] Updated existing session: ${sessionId}`);
      }
    }

    // Save user message
    await pool.query(
      `INSERT INTO chat_messages (session_id, role, content)
       VALUES ($1, 'user', $2)`,
      [sessionId, message]
    );

    // Check if client wants streaming (via query parameter or header)
    const streamRequested = req.query.stream === 'true' || req.headers.accept?.includes('text/event-stream');

    if (streamRequested) {
      // Streaming response
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no'); // Disable nginx buffering

      const startTime = Date.now();
      let fullResponse = '';

      try {
        // Get context for RAG
        const queryEmbedding = await generateEmbedding(message);
        const similarChunks = await findSimilarChunks(
          queryEmbedding,
          chatbot.id,
          0.7,
          5
        );
        const context = similarChunks.map((chunk) => chunk.content);

        // Build system prompt
        const tone = chatbot.widget_config?.tone || 'Professional';
        const language = chatbot.widget_config?.language || 'English';
        const industry = chatbot.widget_config?.industry || '';
        const useCase = chatbot.widget_config?.use_case || '';

        let systemPrompt = `You are a helpful AI assistant for ${industry ? `a ${industry} business` : 'a business'}. `;
        systemPrompt += `Your role is ${useCase || 'to assist customers'}. `;
        systemPrompt += `Maintain a ${tone.toLowerCase()} tone. `;
        systemPrompt += `Respond in ${language}. `;
        systemPrompt += `Answer questions based on the provided context. If the context doesn't contain enough information, politely say so and offer to help in other ways.`;

        // Stream the response
        for await (const chunk of generateChatResponseStream(message, context, systemPrompt)) {
          fullResponse += chunk;
          res.write(`data: ${JSON.stringify({ content: chunk, done: false })}\n\n`);
        }

        const responseTime = Date.now() - startTime;

        // Save complete assistant message
        await pool.query(
          `INSERT INTO chat_messages (session_id, role, content, response_time_ms)
           VALUES ($1, 'assistant', $2, $3)`,
          [sessionId, fullResponse, responseTime]
        );

        // Send completion signal
        res.write(`data: ${JSON.stringify({ content: '', done: true, session_id: sessionId })}\n\n`);
        res.end();
      } catch (error: any) {
        console.error('[CHAT] Streaming error:', error);
        const errorMessage = error.message?.includes('OPENAI_API_KEY')
          ? 'AI service is not configured. Please add your OpenAI API key.'
          : 'An error occurred while generating the response.';
        
        res.write(`data: ${JSON.stringify({ error: errorMessage, done: true })}\n\n`);
        res.end();
      }
    } else {
      // Non-streaming response (original behavior)
      const startTime = Date.now();
      const response = await generateResponse(chatbot.id, message, chatbot.widget_config);
      const responseTime = Date.now() - startTime;

      // Save assistant message
      await pool.query(
        `INSERT INTO chat_messages (session_id, role, content, response_time_ms)
         VALUES ($1, 'assistant', $2, $3)`,
        [sessionId, response, responseTime]
      );

      res.json({ message: response, session_id: sessionId });
    }
  } catch (error: any) {
    console.error('Chat error:', error);
    
    // Provide more detailed error messages
    if (error.message?.includes('OPENAI_API_KEY')) {
      return res.status(500).json({ 
        error: 'AI service is not configured. Please add your OpenAI API key to server/.env file.' 
      });
    }
    
    if (error.message?.includes('Pinecone') || error.message?.includes('PINECONE')) {
      return res.status(500).json({ 
        error: 'Vector database is not configured. Please add your Pinecone API key to server/.env file.' 
      });
    }
    
    res.status(500).json({ 
      error: error.message || 'Failed to process message',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Public endpoint to verify API key and get chatbot info (for preview)
// This must come AFTER the POST route to avoid conflicts
router.get('/:apiKey/info', async (req, res) => {
  try {
    const { apiKey } = req.params;

    console.log(`[CHAT INFO] GET /api/chat/${apiKey.substring(0, 10)}.../info`);

    // Verify API key and get chatbot
    const chatbotResult = await pool.query(
      'SELECT id, name, widget_config, is_active FROM chatbots WHERE api_key = $1',
      [apiKey]
    );

    console.log(`[CHAT INFO] Found ${chatbotResult.rows.length} chatbot(s) with API key`);

    if (chatbotResult.rows.length === 0) {
      console.log(`[CHAT INFO] Chatbot not found for API key: ${apiKey.substring(0, 10)}...`);
      return res.status(404).json({ error: 'Chatbot not found' });
    }

    const chatbot = chatbotResult.rows[0];

    if (!chatbot.is_active) {
      console.log(`[CHAT INFO] Chatbot is inactive: ${chatbot.id}`);
      return res.status(403).json({ error: 'Chatbot is inactive' });
    }

    console.log(`[CHAT INFO] Successfully returned info for chatbot: ${chatbot.name}`);

    res.json({ 
      chatbot: {
        id: chatbot.id,
        name: chatbot.name,
        widget_config: chatbot.widget_config,
      }
    });
  } catch (error: any) {
    console.error('Chat info error:', error);
    res.status(500).json({ error: 'Failed to get chatbot info' });
  }
});

// RAG implementation with vector search and OpenAI
async function generateResponse(
  chatbotId: string,
  userMessage: string,
  widgetConfig?: any
): Promise<string> {
  try {
    // Step 1: Generate embedding for user message
    const queryEmbedding = await generateEmbedding(userMessage);

    // Step 2: Search for similar chunks in vector database
    const similarChunks = await findSimilarChunks(
      queryEmbedding,
      chatbotId,
      0.7, // similarity threshold
      5    // top 5 chunks
    );

    // Step 3: Build context from similar chunks
    const context = similarChunks.map((chunk) => chunk.content);

    // Step 4: Build system prompt based on chatbot configuration
    const tone = widgetConfig?.tone || 'Professional';
    const language = widgetConfig?.language || 'English';
    const industry = widgetConfig?.industry || '';
    const useCase = widgetConfig?.use_case || '';

    let systemPrompt = `You are a helpful AI assistant for ${industry ? `a ${industry} business` : 'a business'}. `;
    systemPrompt += `Your role is ${useCase || 'to assist customers'}. `;
    systemPrompt += `Maintain a ${tone.toLowerCase()} tone. `;
    systemPrompt += `Respond in ${language}. `;
    systemPrompt += `Answer questions based on the provided context. If the context doesn't contain enough information, politely say so and offer to help in other ways.`;

    // Step 5: Generate response using OpenAI with context
    const response = await generateChatResponse(
      userMessage,
      context,
      systemPrompt
    );

    return response;
  } catch (error: any) {
    console.error('Error generating response:', error);
    
    // Fallback response if AI fails
    if (error.message?.includes('OPENAI_API_KEY')) {
      return 'I apologize, but the AI service is not configured. Please add your OpenAI API key to server/.env file to enable AI features. For now, I can only provide basic responses.';
    }
    
    if (error.message?.includes('vector') || error.message?.includes('operator')) {
      return 'I apologize, but the knowledge base search is not available. Please ensure documents are processed and the pgvector extension is installed in your database.';
    }
    
    return 'I apologize, but I encountered an error processing your request. Please try again.';
  }
}

export default router;

