import { Client } from 'langsmith';
import dotenv from 'dotenv';

dotenv.config();

let langsmithClient: Client | null = null;

// Initialize LangSmith client for tracing
export function getLangSmithClient(): Client | null {
  if (!process.env.LANGSMITH_API_KEY) {
    console.warn('⚠️  LANGSMITH_API_KEY not set. Tracing will be disabled.');
    return null;
  }

  if (!langsmithClient) {
    langsmithClient = new Client({
      apiKey: process.env.LANGSMITH_API_KEY,
      apiUrl: process.env.LANGSMITH_API_URL || 'https://api.smith.langchain.com',
    });
  }

  return langsmithClient;
}

// Set up LangSmith environment variables for OpenAI
export function setupLangSmithTracing() {
  if (process.env.LANGSMITH_API_KEY) {
    process.env.LANGCHAIN_TRACING_V2 = 'true';
    process.env.LANGCHAIN_ENDPOINT = process.env.LANGSMITH_API_URL || 'https://api.smith.langchain.com';
    process.env.LANGCHAIN_API_KEY = process.env.LANGSMITH_API_KEY;
    process.env.LANGCHAIN_PROJECT = process.env.LANGSMITH_PROJECT || 'chatflow';
    
    if (process.env.LANGSMITH_TRACING) {
      process.env.LANGCHAIN_TRACING_V2 = process.env.LANGSMITH_TRACING;
    }
    
    console.log('✅ LangSmith tracing enabled');
  } else {
    console.warn('⚠️  LangSmith tracing disabled (no API key)');
  }
}

