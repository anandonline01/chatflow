import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiClient } from '../lib/api';
import { Chatbot } from '../types';
import { BarChart3, MessageSquare, Users, Clock, ArrowLeft } from 'lucide-react';

export function ChatbotAnalytics() {
  const { id } = useParams<{ id: string }>();
  const [chatbot, setChatbot] = useState<Chatbot | null>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    try {
      const [chatbotData, analyticsData, conversationsData] = await Promise.all([
        apiClient.getChatbot(id!),
        apiClient.getAnalytics(id!),
        apiClient.getConversations(id!),
      ]);

      setChatbot(chatbotData.chatbot);
      setAnalytics(analyticsData.analytics?.[0] || {
        total_messages: 0,
        unique_sessions: 0,
        avg_response_time_ms: 0,
      });
      setConversations(conversationsData.sessions || []);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          to={`/chatbots/${id}`}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics: {chatbot?.name}</h1>
          <p className="text-gray-600 mt-1">Track your chatbot's performance</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Messages</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{analytics?.total_messages || 0}</p>
            </div>
            <div className="bg-blue-100 rounded-lg p-3">
              <MessageSquare className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Unique Sessions</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{analytics?.unique_sessions || 0}</p>
            </div>
            <div className="bg-green-100 rounded-lg p-3">
              <Users className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Response Time</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {analytics?.avg_response_time_ms ? `${(analytics.avg_response_time_ms / 1000).toFixed(1)}s` : '0s'}
              </p>
            </div>
            <div className="bg-purple-100 rounded-lg p-3">
              <Clock className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Conversations */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Recent Conversations</h2>

        {conversations.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <MessageSquare className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p>No conversations yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {conversations.map((session) => (
              <div
                key={session.id}
                className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">Session {session.session_id.slice(0, 8)}...</p>
                    <p className="text-sm text-gray-500 mt-1">
                      Started: {new Date(session.started_at).toLocaleString()}
                    </p>
                  </div>
                  <Link
                    to={`/chatbots/${id}/conversations/${session.session_id}`}
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    View →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

