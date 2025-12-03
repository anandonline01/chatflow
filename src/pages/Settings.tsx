import { Settings as SettingsIcon, User, CreditCard, Key } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Settings() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-1">Manage your account and preferences</p>
      </div>

      <div className="space-y-6">
        {/* Profile Settings */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <User className="h-5 w-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-900">Profile</h2>
          </div>
          <p className="text-sm text-gray-500">Profile settings will be available here</p>
        </div>

        {/* Subscription Settings */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <CreditCard className="h-5 w-5 text-gray-600" />
              <h2 className="text-lg font-semibold text-gray-900">Subscription</h2>
            </div>
            <Link
              to="/settings/subscription"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              Manage Subscription
            </Link>
          </div>
          <p className="text-sm text-gray-500">View and manage your subscription plan, billing, and usage limits.</p>
        </div>

        {/* API Keys */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Key className="h-5 w-5 text-gray-600" />
              <h2 className="text-lg font-semibold text-gray-900">API Keys</h2>
            </div>
            <Link
              to="/settings/api-keys"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              Manage API Keys
            </Link>
          </div>
          <p className="text-sm text-gray-500">View, copy, and regenerate API keys for all your chatbots in one place.</p>
        </div>
      </div>
    </div>
  );
}

