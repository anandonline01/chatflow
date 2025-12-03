export interface User {
  id: string;
  email: string;
  full_name?: string;
  created_at: string;
  subscription_tier: 'free' | 'starter' | 'pro';
  subscription_status: 'active' | 'cancelled' | 'past_due';
}

export interface Chatbot {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  widget_config: WidgetConfig;
  api_key: string;
  created_at: string;
  updated_at: string;
  is_active: boolean;
}

export interface WidgetConfig {
  primary_color?: string;
  welcome_message?: string;
  position?: 'bottom-right' | 'bottom-left';
  button_text?: string;
  industry?: string;
  use_case?: string;
  language?: string;
  tone?: string;
}

export interface Document {
  id: string;
  chatbot_id: string;
  name: string;
  type: 'pdf' | 'text' | 'url';
  source_url?: string;
  storage_path?: string;
  status: 'processing' | 'completed' | 'failed';
  chunk_count: number;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  session_id: string;
  role: 'user' | 'assistant';
  content: string;
  response_time_ms?: number;
  created_at: string;
}

export interface ChatSession {
  id: string;
  chatbot_id: string;
  session_id: string;
  user_ip?: string;
  user_agent?: string;
  started_at: string;
  last_message_at: string;
}

export interface Analytics {
  chatbot_id: string;
  date: string;
  total_messages: number;
  unique_sessions: number;
  avg_response_time_ms: number;
}

