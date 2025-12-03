import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

// LangSmith tracing is set up via environment variables in index.ts

// Initialize OpenAI client only if API key is available
let openai: OpenAI | null = null;

if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
} else {
  console.warn('⚠️  OPENAI_API_KEY not set. AI features will be disabled.');
}

const EMBEDDING_MODEL = 'text-embedding-3-small'; // 1536 dimensions
const CHAT_MODEL = 'gpt-4o-mini'; // Cost-effective model

export async function generateEmbedding(text: string): Promise<number[]> {
  try {
    if (!openai || !process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not set. Please add it to server/.env file');
    }

    const response = await openai.embeddings.create({
      model: EMBEDDING_MODEL,
      input: text.trim(),
    });

    return response.data[0].embedding;
  } catch (error: any) {
    console.error('Error generating embedding:', error);
    throw new Error(`Failed to generate embedding: ${error.message}`);
  }
}

export async function generateChatResponse(
  userMessage: string,
  context: string[],
  systemPrompt?: string
): Promise<string> {
  try {
    if (!openai || !process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not set. Please add it to server/.env file to enable AI features.');
    }

    // Build context from relevant chunks
    const contextText = context.length > 0
      ? `\n\nRelevant information:\n${context.join('\n\n')}`
      : '';

    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
      {
        role: 'system',
        content: systemPrompt || `You are a helpful AI assistant. Answer questions based on the provided context. If the context doesn't contain enough information, say so. Be concise and accurate.${contextText}`,
      },
      {
        role: 'user',
        content: userMessage,
      },
    ];

    const response = await openai!.chat.completions.create({
      model: CHAT_MODEL,
      messages,
      temperature: 0.7,
      max_tokens: 500,
    });

    return response.choices[0]?.message?.content || 'Sorry, I could not generate a response.';
  } catch (error: any) {
    console.error('Error generating chat response:', error);
    throw new Error(`Failed to generate response: ${error.message}`);
  }
}

// Streaming version for real-time responses
export async function* generateChatResponseStream(
  userMessage: string,
  context: string[],
  systemPrompt?: string
): AsyncGenerator<string, void, unknown> {
  try {
    if (!openai || !process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not set. Please add it to server/.env file to enable AI features.');
    }

    // Build context from relevant chunks
    const contextText = context.length > 0
      ? `\n\nRelevant information:\n${context.join('\n\n')}`
      : '';

    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
      {
        role: 'system',
        content: systemPrompt || `You are a helpful AI assistant. Answer questions based on the provided context. If the context doesn't contain enough information, say so. Be concise and accurate.${contextText}`,
      },
      {
        role: 'user',
        content: userMessage,
      },
    ];

    const stream = await openai!.chat.completions.create({
      model: CHAT_MODEL,
      messages,
      temperature: 0.7,
      max_tokens: 1000,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        yield content;
      }
    }
  } catch (error: any) {
    console.error('Error generating streaming chat response:', error);
    throw new Error(`Failed to generate streaming response: ${error.message}`);
  }
}

