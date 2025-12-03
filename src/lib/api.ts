import { Document } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
    // Load token from localStorage
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('auth_token');
    }
  }

  setToken(token: string | null) {
    this.token = token;
    if (token && typeof window !== 'undefined') {
      localStorage.setItem('auth_token', token);
    } else if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    console.log('[API] Making request to:', url, 'Method:', options.method || 'GET');
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> || {}),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      console.log('[API] Response status:', response.status, response.statusText);
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Request failed' }));
        console.error('[API] Error response:', error);
        throw new Error(error.error || `HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error: any) {
      // Handle network errors
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        throw new Error(
          `Cannot connect to backend server at ${this.baseUrl}. Make sure the backend is running on port 3001.`
        );
      }
      throw error;
    }
  }

  // Auth endpoints
  async register(email: string, password: string, fullName?: string) {
    const data = await this.request<{ user: any; token: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, full_name: fullName }),
    });
    this.setToken(data.token);
    return data;
  }

  async login(email: string, password: string) {
    const data = await this.request<{ user: any; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    this.setToken(data.token);
    return data;
  }

  async getCurrentUser() {
    return this.request<{ user: any }>('/api/auth/me');
  }

  // Chatbot endpoints
  async getChatbots() {
    return this.request<{ chatbots: any[] }>('/api/chatbots');
  }

  async getChatbot(id: string) {
    return this.request<{ chatbot: any }>(`/api/chatbots/${id}`);
  }

  async createChatbot(data: { name: string; description?: string; widget_config?: any }) {
    return this.request<{ chatbot: any }>('/api/chatbots', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateChatbot(id: string, data: Partial<any>) {
    return this.request<{ chatbot: any }>(`/api/chatbots/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteChatbot(id: string) {
    return this.request<{ message: string }>(`/api/chatbots/${id}`, {
      method: 'DELETE',
    });
  }

  // Document endpoints
  async getDocuments(chatbotId: string) {
    return this.request<{ documents: Document[] }>(`/api/chatbots/${chatbotId}/documents`);
  }

  async uploadDocument(chatbotId: string, file: File) {
    const formData = new FormData();
    formData.append('file', file);

    const url = `${this.baseUrl}/api/chatbots/${chatbotId}/documents`;
    const headers: HeadersInit = {};
    
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Upload failed' }));
      throw new Error(error.error || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async addUrlDocument(chatbotId: string, url: string) {
    return this.request<{ document: Document }>(`/api/chatbots/${chatbotId}/documents/url`, {
      method: 'POST',
      body: JSON.stringify({ url }),
    });
  }

  async deleteDocument(documentId: string) {
    return this.request<{ message: string }>(`/api/documents/${documentId}`, {
      method: 'DELETE',
    });
  }

  // Chat endpoints
  async sendChatMessage(apiKey: string, sessionId: string, message: string, onStream?: (chunk: string) => void): Promise<{ message: string; session_id: string }> {
    // URL encode the API key to handle any special characters
    const encodedApiKey = encodeURIComponent(apiKey);
    const url = `${this.baseUrl}/api/chat/${encodedApiKey}?stream=true`;
    console.log('[API] Sending chat message to:', url);
    console.log('[API] Request body:', { session_id: sessionId, message });
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
        },
        body: JSON.stringify({ session_id: sessionId, message }),
      });

      console.log('[API] Response status:', response.status, response.statusText);
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Request failed' }));
        console.error('[API] Error response:', error);
        throw new Error(error.error || `HTTP error! status: ${response.status}`);
      }

      // Handle streaming response
      if (onStream && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullMessage = '';
        let currentSessionId = sessionId;

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split('\n');

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                try {
                  const data = JSON.parse(line.slice(6));
                  if (data.error) {
                    throw new Error(data.error);
                  }
                  if (data.content) {
                    fullMessage += data.content;
                    onStream(data.content);
                  }
                  if (data.done) {
                    if (data.session_id) currentSessionId = data.session_id;
                    return { message: fullMessage, session_id: currentSessionId };
                  }
                } catch (e) {
                  // Skip invalid JSON
                }
              }
            }
          }
        } finally {
          reader.releaseLock();
        }

        return { message: fullMessage, session_id: currentSessionId };
      } else {
        // Fallback to non-streaming (shouldn't happen with stream=true)
        const data = await response.json();
        console.log('[API] Success response:', data);
        return data;
      }
    } catch (fetchError: any) {
      console.error('[API] Fetch error:', fetchError);
      if (fetchError.message?.includes('Failed to fetch') || fetchError.message?.includes('network')) {
        throw new Error('Cannot connect to the server. Please make sure the backend is running on port 3001.');
      }
      throw fetchError;
    }
  }

  // Analytics endpoints
  async getAnalytics(chatbotId: string) {
    return this.request<{ analytics: any[] }>(`/api/chatbots/${chatbotId}/analytics`);
  }

  async getConversations(chatbotId: string) {
    return this.request<{ sessions: any[] }>(`/api/chatbots/${chatbotId}/conversations`);
  }

  async getChatUrl(chatbotId: string) {
    return this.request<{ chat_url: string; api_key: string }>(`/api/chatbots/${chatbotId}/chat-url`);
  }

  async regenerateApiKey(chatbotId: string) {
    return this.request<{ chatbot: any; api_key: string; message: string }>(`/api/chatbots/${chatbotId}/regenerate-api-key`, {
      method: 'POST',
    });
  }

  // Subscription endpoints
  async getSubscription() {
    return this.request<{ subscription: any }>('/api/subscription');
  }

  async getSubscriptionPlans() {
    return this.request<{ plans: any[] }>('/api/subscription/plans');
  }

  async updateSubscriptionTier(tier: string) {
    return this.request<{ subscription: any; message: string }>('/api/subscription/tier', {
      method: 'PUT',
      body: JSON.stringify({ tier }),
    });
  }

  async cancelSubscription() {
    return this.request<{ message: string; subscription: any }>('/api/subscription/cancel', {
      method: 'POST',
    });
  }

  async reactivateSubscription() {
    return this.request<{ message: string; subscription: any }>('/api/subscription/reactivate', {
      method: 'POST',
    });
  }
}

export const apiClient = new ApiClient(API_URL);

