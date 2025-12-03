import { BarChart3, TrendingUp, MessageSquare, Clock } from 'lucide-react';

export function Analytics() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-600 mt-1">Track your chatbot performance</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
        <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Analytics Dashboard</h3>
        <p className="text-gray-600 mb-6">
          View message volume, response times, popular questions, and more
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
          <div className="bg-gray-50 rounded-lg p-4">
            <MessageSquare className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Total Messages</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">-</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <TrendingUp className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Sessions</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">-</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <Clock className="h-8 w-8 text-purple-600 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Avg Response</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">-</p>
          </div>
        </div>
      </div>

      <p className="text-sm text-gray-500 text-center">
        Analytics tracking and visualization will be implemented in the next phase
      </p>
    </div>
  );
}

