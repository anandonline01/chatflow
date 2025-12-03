import { useEffect, useState } from 'react';
import { apiClient } from '../lib/api';
import { Chatbot } from '../types';
import { Key, Copy, Check, RefreshCw, Eye, EyeOff, AlertCircle, Loader } from 'lucide-react';
import { Link } from 'react-router-dom';

export function ApiKeys() {
  const [chatbots, setChatbots] = useState<Chatbot[]>([]);
  const [loading, setLoading] = useState(true);
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});
  const [copiedKeys, setCopiedKeys] = useState<Record<string, boolean>>({});
  const [regenerating, setRegenerating] = useState<Record<string, boolean>>({});

  useEffect(() => {
    loadChatbots();
  }, []);

  const loadChatbots = async () => {
    try {
      const { chatbots: data } = await apiClient.getChatbots();
      setChatbots(data as Chatbot[]);
    } catch (error) {
      console.error('Error loading chatbots:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleShowKey = (chatbotId: string) => {
    setShowKeys(prev => ({
      ...prev,
      [chatbotId]: !prev[chatbotId],
    }));
  };

  const copyApiKey = (apiKey: string, chatbotId: string) => {
    navigator.clipboard.writeText(apiKey);
    setCopiedKeys(prev => ({
      ...prev,
      [chatbotId]: true,
    }));
    setTimeout(() => {
      setCopiedKeys(prev => ({
        ...prev,
        [chatbotId]: false,
      }));
    }, 2000);
  };

  const handleRegenerateApiKey = async (chatbotId: string, chatbotName: string) => {
    if (!confirm(`Are you sure you want to regenerate the API key for "${chatbotName}"? This will invalidate the current key and any existing integrations using it will stop working.`)) {
      return;
    }

    setRegenerating(prev => ({ ...prev, [chatbotId]: true }));
    try {
      const { chatbot: updatedChatbot } = await apiClient.regenerateApiKey(chatbotId);
      setChatbots(prev => prev.map(c => c.id === chatbotId ? updatedChatbot : c));
      setShowKeys(prev => ({ ...prev, [chatbotId]: true })); // Show the new key
      alert('API key regenerated successfully! Make sure to update any integrations using the old key.');
    } catch (error: any) {
      alert(error.message || 'Failed to regenerate API key');
    } finally {
      setRegenerating(prev => ({ ...prev, [chatbotId]: false }));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">API Key Management</h1>
        <p className="text-gray-600 mt-1">Manage API keys for all your chatbots</p>
      </div>

      {chatbots.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <Key className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No chatbots yet</h3>
          <p className="text-gray-600 mb-6">Create your first chatbot to get an API key</p>
          <Link
            to="/chatbots/new"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Create Chatbot
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {chatbots.map((chatbot) => (
            <div
              key={chatbot.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{chatbot.name}</h3>
                    <Link
                      to={`/chatbots/${chatbot.id}`}
                      className="text-sm text-blue-600 hover:text-blue-700"
                    >
                      View Details →
                    </Link>
                  </div>
                  {chatbot.description && (
                    <p className="text-sm text-gray-600">{chatbot.description}</p>
                  )}
                </div>
                <button
                  onClick={() => handleRegenerateApiKey(chatbot.id, chatbot.name)}
                  disabled={regenerating[chatbot.id]}
                  className="px-4 py-2 bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200 transition-colors flex items-center gap-2 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <RefreshCw className={`h-4 w-4 ${regenerating[chatbot.id] ? 'animate-spin' : ''}`} />
                  {regenerating[chatbot.id] ? 'Regenerating...' : 'Regenerate'}
                </button>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  API Key
                </label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 relative">
                    <input
                      type={showKeys[chatbot.id] ? 'text' : 'password'}
                      value={chatbot.api_key || ''}
                      readOnly
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-sm font-mono"
                    />
                    <button
                      onClick={() => toggleShowKey(chatbot.id)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-500 hover:text-gray-700"
                      type="button"
                    >
                      {showKeys[chatbot.id] ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  <button
                    onClick={() => copyApiKey(chatbot.api_key, chatbot.id)}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center gap-2 text-sm font-medium"
                  >
                    {copiedKeys[chatbot.id] ? (
                      <>
                        <Check className="h-4 w-4" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <div className="flex items-start gap-2 mt-2">
                  <AlertCircle className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-gray-500">
                    Use this API key to integrate your chatbot. Keep it secure and don't share it publicly.
                    Share link: <code className="bg-gray-100 px-1 rounded">{window.location.origin}/chat/{chatbot.api_key}</code>
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

