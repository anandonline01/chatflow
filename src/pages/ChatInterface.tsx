import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Send, Bot, User, ArrowLeft } from 'lucide-react';
import { apiClient } from '../lib/api';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export function ChatInterface() {
  const { apiKey } = useParams<{ apiKey: string }>();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [chatbotName, setChatbotName] = useState('');
  const [sessionId] = useState(() => `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load chatbot info and verify API key
  useEffect(() => {
    const loadChatbotInfo = async () => {
      if (!apiKey) return;

      // Check if it's a UUID format (chatbot ID) - UUIDs are 36 chars with dashes
      // Or if it's a short numeric ID (like "614")
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(apiKey);
      const isShortId = /^\d+$/.test(apiKey) && apiKey.length < 10;

      if (isUUID || isShortId) {
        // This is a chatbot ID, not an API key
        // Check if user is authenticated (has token)
        const token = localStorage.getItem('auth_token');
        if (token) {
          // Try to get the chat URL for this chatbot ID (only if authenticated)
          try {
            console.log('[CHAT UI] Detected chatbot ID, fetching API key...');
            const { api_key } = await apiClient.getChatUrl(apiKey);
            console.log('[CHAT UI] Got API key, redirecting to:', `/chat/${api_key}`);
            // Redirect to the correct URL with the API key
            navigate(`/chat/${api_key}`, { replace: true });
            return;
          } catch (err: any) {
            // If not authenticated or chatbot not found, show error
            console.error('[CHAT UI] Error getting chat URL:', err);
            if (err.message?.includes('Access token required') || err.message?.includes('401')) {
              setError('You need to be logged in to access this chatbot by ID. Please use the share link (with API key) instead.');
            } else {
              setError('Unable to access this chatbot. Please use the share link from your chatbot settings.');
            }
            return;
          }
        } else {
          // Not authenticated - show error
          console.log('[CHAT UI] Not authenticated, cannot resolve chatbot ID to API key');
          setError('Invalid chat link. Please use the share link provided in your chatbot settings. Share links use API keys, not chatbot IDs.');
          return;
        }
      }
      
      // If it looks like an API key (long hex string), verify it and load chatbot info
      if (apiKey.length >= 32) {
        try {
          const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
          // URL encode the API key to handle any special characters
          const encodedApiKey = encodeURIComponent(apiKey);
          console.log('[CHAT UI] Loading chatbot info for API key:', apiKey.substring(0, 10) + '...');
          console.log('[CHAT UI] Fetching:', `${apiUrl}/api/chat/${encodedApiKey}/info`);
          
          const response = await fetch(`${apiUrl}/api/chat/${encodedApiKey}/info`);
          console.log('[CHAT UI] Info response status:', response.status);
          
          if (response.ok) {
            const data = await response.json();
            console.log('[CHAT UI] Chatbot info loaded:', data);
            setChatbotName(data.chatbot?.name || 'Chat Assistant');
            setError(''); // Clear any previous errors
          } else if (response.status === 404) {
            const errorData = await response.json().catch(() => ({}));
            console.error('[CHAT UI] Chatbot not found:', errorData);
            setError(errorData.error || 'Chatbot not found. Please check the share link.');
          } else if (response.status === 403) {
            setError('This chatbot is currently inactive.');
          } else {
            const errorData = await response.json().catch(() => ({}));
            console.error('[CHAT UI] Error loading chatbot info:', errorData);
            setError(errorData.error || 'Failed to load chatbot information.');
          }
        } catch (err: any) {
          // Show error if it's a network issue
          console.error('[CHAT UI] Error loading chatbot info:', err);
          if (err.message?.includes('fetch') || err.message?.includes('network') || err.message?.includes('Failed to fetch')) {
            setError('Cannot connect to the server. Please make sure the backend is running on port 3001.');
          } else {
            setError(`Error: ${err.message || 'Unknown error occurred'}`);
          }
        }
      } else {
        // API key format is invalid
        setError('Invalid API key format. Please use the share link from your chatbot settings.');
      }
    };

    loadChatbotInfo();
  }, [apiKey, navigate]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    if (!apiKey) {
      setError('Chatbot API key is missing. Please use a valid share link.');
      return;
    }

    setError('');
    const userMessage: Message = {
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    // Create a placeholder assistant message for streaming
    const assistantMessageId = Date.now();
    const assistantMessage: Message = {
      role: 'assistant',
      content: '',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, assistantMessage]);

    try {
      console.log('[CHAT UI] Sending message:', { apiKey: apiKey?.substring(0, 10) + '...', sessionId, message: input.trim() });
      
      // Stream the response
      const response = await apiClient.sendChatMessage(
        apiKey,
        sessionId,
        input.trim(),
        (chunk: string) => {
          // Update the assistant message as chunks arrive
          setMessages((prev) => {
            const newMessages = [...prev];
            const lastMessage = newMessages[newMessages.length - 1];
            if (lastMessage && lastMessage.role === 'assistant') {
              // Create a new message object to trigger React re-render
              newMessages[newMessages.length - 1] = {
                ...lastMessage,
                content: lastMessage.content + chunk,
              };
            }
            return newMessages;
          });
        }
      );

      console.log('[CHAT UI] Received complete response:', response);

      if (!response || !response.message) {
        console.error('[CHAT UI] Invalid response format:', response);
        throw new Error('Invalid response from server');
      }

      // Final update to ensure complete message is saved
      setMessages((prev) => {
        const newMessages = [...prev];
        const lastMessage = newMessages[newMessages.length - 1];
        if (lastMessage && lastMessage.role === 'assistant') {
          lastMessage.content = response.message;
        }
        return newMessages;
      });

      setError(''); // Clear any errors on success
    } catch (error: any) {
      console.error('[CHAT UI] Chat error:', error);
      
      // Handle specific error cases
      let errorText = 'Sorry, I encountered an error. Please try again.';
      
      if (error.message?.includes('not found') || error.message?.includes('inactive')) {
        setError('This chatbot is not available. Please check the share link.');
        errorText = 'This chatbot is not available. Please check the share link.';
      } else if (error.message?.includes('API key') || error.message?.includes('Invalid')) {
        setError('Invalid API key. Please use the correct share link.');
        errorText = 'Invalid API key. Please use the correct share link.';
      } else if (error.message?.includes('fetch') || error.message?.includes('network') || error.message?.includes('Failed to fetch')) {
        setError('Cannot connect to the server. Please make sure the backend is running on port 3001.');
        errorText = 'Cannot connect to the server. Please make sure the backend is running.';
      } else if (error.message) {
        errorText = error.message;
      }
      
      const errorMessage: Message = {
        role: 'assistant',
        content: errorText,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-xl font-semibold text-gray-900">
              {chatbotName || 'Chat Assistant'}
            </h1>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border-b border-red-200 px-6 py-3">
          <p className="text-sm text-red-700">{error}</p>
          <p className="text-xs text-red-600 mt-1">
            If you're the chatbot owner, go to your chatbot settings to get the correct share link.
          </p>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <Bot className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">Start a conversation by asking a question</p>
          </div>
        )}

        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {message.role === 'assistant' && (
              <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <Bot className="h-5 w-5 text-blue-600" />
              </div>
            )}

            <div
              className={`max-w-2xl rounded-lg px-4 py-2 ${
                message.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-900 border border-gray-200'
              }`}
            >
              <p className="whitespace-pre-wrap">{message.content}</p>
            </div>

            {message.role === 'user' && (
              <div className="flex-shrink-0 w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                <User className="h-5 w-5 text-gray-600" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 justify-start">
            <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <Bot className="h-5 w-5 text-blue-600" />
            </div>
            <div className="bg-white border border-gray-200 rounded-lg px-4 py-2">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="bg-white border-t border-gray-200 px-6 py-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Send className="h-5 w-5" />
          </button>
        </div>
      </form>
    </div>
  );
}

