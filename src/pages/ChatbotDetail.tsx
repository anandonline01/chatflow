import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { apiClient } from '../lib/api';
import { Chatbot, Document } from '../types';
import { 
  ArrowLeft, 
  MessageSquare, 
  Settings, 
  BarChart3, 
  Upload, 
  Globe,
  Copy,
  Check,
  Play,
  FileText
} from 'lucide-react';

export function ChatbotDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [chatbot, setChatbot] = useState<Chatbot | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    try {
      const [chatbotData, documentsData] = await Promise.all([
        apiClient.getChatbot(id!),
        apiClient.getDocuments(id!),
      ]);

      setChatbot(chatbotData.chatbot);
      setDocuments(documentsData.documents || []);
    } catch (error) {
      console.error('Error loading chatbot:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyShareLink = () => {
    if (chatbot?.api_key) {
      const shareLink = `${window.location.origin}/chat/${chatbot.api_key}`;
      navigator.clipboard.writeText(shareLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const testChat = () => {
    if (chatbot?.api_key) {
      console.log('[ChatbotDetail] Opening chat with API key:', chatbot.api_key.substring(0, 10) + '...');
      window.open(`/chat/${chatbot.api_key}`, '_blank');
    } else {
      console.error('[ChatbotDetail] No API key found for chatbot:', chatbot?.id);
      alert('API key not found. Please regenerate the API key in Settings > API Keys.');
    }
  };


  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!chatbot) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Chatbot not found</p>
        <Link to="/chatbots" className="text-blue-600 hover:text-blue-700 mt-4 inline-block">
          ← Back to Chatbots
        </Link>
      </div>
    );
  }

  const shareLink = `${window.location.origin}/chat/${chatbot.api_key}`;
  const completedDocuments = documents.filter(d => d.status === 'completed').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/chatbots"
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900">{chatbot.name}</h1>
          {chatbot.description && (
            <p className="text-gray-600 mt-1">{chatbot.description}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            chatbot.is_active
              ? 'bg-green-100 text-green-700'
              : 'bg-gray-100 text-gray-700'
          }`}>
            {chatbot.is_active ? 'Active' : 'Inactive'}
          </span>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={testChat}
          className="bg-blue-600 text-white p-6 rounded-xl hover:bg-blue-700 transition-colors flex flex-col items-center gap-2"
        >
          <Play className="h-6 w-6" />
          <span className="font-medium">Test Chat</span>
        </button>

        <Link
          to={`/chatbots/${id}/setup`}
          className="bg-white border-2 border-gray-200 p-6 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-colors flex flex-col items-center gap-2"
        >
          <Upload className="h-6 w-6 text-gray-700" />
          <span className="font-medium text-gray-900">Upload Docs</span>
        </Link>

        <Link
          to={`/chatbots/${id}/customize`}
          className="bg-white border-2 border-gray-200 p-6 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-colors flex flex-col items-center gap-2"
        >
          <Settings className="h-6 w-6 text-gray-700" />
          <span className="font-medium text-gray-900">Customize</span>
        </Link>

        <Link
          to={`/chatbots/${id}/analytics`}
          className="bg-white border-2 border-gray-200 p-6 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-colors flex flex-col items-center gap-2"
        >
          <BarChart3 className="h-6 w-6 text-gray-700" />
          <span className="font-medium text-gray-900">Analytics</span>
        </Link>
      </div>

      {/* Documents Status */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Knowledge Base</h2>
          <Link
            to={`/chatbots/${id}/setup`}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            Manage →
          </Link>
        </div>
        <div className="flex items-center gap-6">
          <div>
            <p className="text-sm text-gray-600">Total Documents</p>
            <p className="text-2xl font-bold text-gray-900">{documents.length}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Ready</p>
            <p className="text-2xl font-bold text-green-600">{completedDocuments}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Processing</p>
            <p className="text-2xl font-bold text-yellow-600">
              {documents.filter(d => d.status === 'processing').length}
            </p>
          </div>
        </div>
      </div>

      {/* Share & Integration */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Share & Integration</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Share Link
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={shareLink}
                readOnly
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-sm"
              />
              <button
                onClick={copyShareLink}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center gap-2 text-sm font-medium"
              >
                {copied ? (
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
            <p className="text-xs text-gray-500 mt-2">
              Share this link with your users to let them chat with your bot.
            </p>
          </div>

          <div className="flex items-center gap-4 pt-4 border-t border-gray-200">
            <button
              onClick={testChat}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 font-medium"
            >
              <Globe className="h-5 w-5" />
              Test Chat
            </button>
            <Link
              to={`/chatbots/${id}/customize`}
              className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2 font-medium"
            >
              <Settings className="h-5 w-5" />
              Get Embed Code
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Documents */}
      {documents.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Documents</h2>
          <div className="space-y-2">
            {documents.slice(0, 5).map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="font-medium text-gray-900">{doc.name}</p>
                    <p className="text-sm text-gray-500">
                      {doc.type.toUpperCase()} • {doc.chunk_count} chunks
                    </p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  doc.status === 'completed'
                    ? 'bg-green-100 text-green-700'
                    : doc.status === 'processing'
                    ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-red-100 text-red-700'
                }`}>
                  {doc.status}
                </span>
              </div>
            ))}
          </div>
          {documents.length > 5 && (
            <Link
              to={`/chatbots/${id}/setup`}
              className="block text-center text-blue-600 hover:text-blue-700 text-sm font-medium mt-4"
            >
              View all documents →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

