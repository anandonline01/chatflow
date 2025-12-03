import { useEffect, useState } from 'react';
import { apiClient } from '../lib/api';
import { CreditCard, Check, X, AlertCircle, Loader } from 'lucide-react';

interface Subscription {
  tier: 'free' | 'starter' | 'pro';
  status: 'active' | 'cancelled' | 'past_due';
  limits: {
    chatbots: number;
    documents_per_chatbot: number;
    messages_per_month: number;
  };
}

interface Plan {
  id: string;
  name: string;
  price: number;
  priceLabel: string;
  features: string[];
  limits: {
    chatbots: number;
    documents_per_chatbot: number;
    messages_per_month: number;
  };
}

export function Subscription() {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [subscriptionData, plansData] = await Promise.all([
        apiClient.getSubscription(),
        apiClient.getSubscriptionPlans(),
      ]);

      setSubscription(subscriptionData.subscription);
      setPlans(plansData.plans);
    } catch (error: any) {
      setError(error.message || 'Failed to load subscription data');
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = async (tier: string) => {
    if (!confirm(`Are you sure you want to upgrade to ${tier}? This will update your subscription immediately.`)) {
      return;
    }

    setUpdating(true);
    setError('');
    try {
      const { subscription: updated } = await apiClient.updateSubscriptionTier(tier);
      setSubscription(updated);
      alert('Subscription updated successfully!');
      await loadData();
    } catch (error: any) {
      setError(error.message || 'Failed to update subscription');
    } finally {
      setUpdating(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel your subscription? You will lose access to premium features at the end of your billing period.')) {
      return;
    }

    setUpdating(true);
    setError('');
    try {
      const { subscription: updated } = await apiClient.cancelSubscription();
      setSubscription(updated);
      alert('Subscription cancelled successfully');
      await loadData();
    } catch (error: any) {
      setError(error.message || 'Failed to cancel subscription');
    } finally {
      setUpdating(false);
    }
  };

  const handleReactivate = async () => {
    setUpdating(true);
    setError('');
    try {
      const { subscription: updated } = await apiClient.reactivateSubscription();
      setSubscription(updated);
      alert('Subscription reactivated successfully!');
      await loadData();
    } catch (error: any) {
      setError(error.message || 'Failed to reactivate subscription');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const currentPlan = plans.find(p => p.id === subscription?.tier);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Subscription</h1>
        <p className="text-gray-600 mt-1">Manage your subscription and billing</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-red-600" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* Current Subscription */}
      {subscription && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Current Plan</h2>
              <p className="text-sm text-gray-600 mt-1">
                {currentPlan?.name} Plan • {subscription.status === 'active' ? 'Active' : subscription.status === 'cancelled' ? 'Cancelled' : 'Past Due'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {subscription.status === 'cancelled' && subscription.tier !== 'free' && (
                <button
                  onClick={handleReactivate}
                  disabled={updating}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium disabled:opacity-50"
                >
                  Reactivate
                </button>
              )}
              {subscription.status === 'active' && subscription.tier !== 'free' && (
                <button
                  onClick={handleCancel}
                  disabled={updating}
                  className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors text-sm font-medium disabled:opacity-50"
                >
                  Cancel Subscription
                </button>
              )}
            </div>
          </div>

          {subscription.limits && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-200">
              <div>
                <p className="text-sm text-gray-600">Chatbots</p>
                <p className="text-2xl font-bold text-gray-900">
                  {subscription.limits.chatbots === -1 ? 'Unlimited' : subscription.limits.chatbots}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Documents per Chatbot</p>
                <p className="text-2xl font-bold text-gray-900">
                  {subscription.limits.documents_per_chatbot === -1 ? 'Unlimited' : subscription.limits.documents_per_chatbot}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Messages per Month</p>
                <p className="text-2xl font-bold text-gray-900">
                  {subscription.limits.messages_per_month === -1 ? 'Unlimited' : subscription.limits.messages_per_month.toLocaleString()}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Available Plans */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Available Plans</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => {
            const isCurrentPlan = subscription?.tier === plan.id;
            const isUpgrade = !isCurrentPlan && (
              (plan.id === 'starter' && subscription?.tier === 'free') ||
              (plan.id === 'pro' && (subscription?.tier === 'free' || subscription?.tier === 'starter'))
            );

            return (
              <div
                key={plan.id}
                className={`bg-white rounded-xl shadow-sm border-2 p-6 ${
                  isCurrentPlan
                    ? 'border-blue-500'
                    : plan.id === 'pro'
                    ? 'border-purple-200'
                    : 'border-gray-200'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">{plan.name}</h3>
                  {isCurrentPlan && (
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                      Current
                    </span>
                  )}
                </div>

                <div className="mb-4">
                  <span className="text-3xl font-bold text-gray-900">{plan.priceLabel}</span>
                </div>

                <ul className="space-y-2 mb-6">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-600">{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handleUpgrade(plan.id)}
                  disabled={isCurrentPlan || updating || subscription?.status === 'cancelled'}
                  className={`w-full py-3 rounded-lg font-medium transition-colors ${
                    isCurrentPlan
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : isUpgrade
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  } disabled:opacity-50`}
                >
                  {isCurrentPlan ? 'Current Plan' : isUpgrade ? 'Upgrade' : 'Downgrade'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Billing Information */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Billing Information</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Payment Method</span>
            <span className="text-sm text-gray-900">Not configured</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Billing Email</span>
            <span className="text-sm text-gray-900">-</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Next Billing Date</span>
            <span className="text-sm text-gray-900">-</span>
          </div>
        </div>
        <p className="text-xs text-gray-500 mt-4">
          Note: Full payment integration with Stripe will be available in production. For now, you can manually upgrade/downgrade plans.
        </p>
      </div>
    </div>
  );
}

