import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from './store/authStore';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/Layout';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { Chatbots } from './pages/Chatbots';
import { CreateChatbot } from './pages/CreateChatbot';
import { ChatbotDetail } from './pages/ChatbotDetail';
import { ChatbotSetup } from './pages/ChatbotSetup';
import { CustomizeChatbot } from './pages/CustomizeChatbot';
import { ChatbotAnalytics } from './pages/ChatbotAnalytics';
import { ChatInterface } from './pages/ChatInterface';
import { Documents } from './pages/Documents';
import { Analytics } from './pages/Analytics';
import { Settings } from './pages/Settings';
import { Subscription } from './pages/Subscription';
import { ApiKeys } from './pages/ApiKeys';
import { FAQ } from './pages/FAQ';

function App() {
  const { checkSession } = useAuthStore();

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/chatbots"
          element={
            <ProtectedRoute>
              <Layout>
                <Chatbots />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/chatbots/new"
          element={
            <ProtectedRoute>
              <Layout>
                <CreateChatbot />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/chatbots/:id"
          element={
            <ProtectedRoute>
              <Layout>
                <ChatbotDetail />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/chatbots/:id/setup"
          element={
            <ProtectedRoute>
              <Layout>
                <ChatbotSetup />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/chatbots/:id/customize"
          element={
            <ProtectedRoute>
              <Layout>
                <CustomizeChatbot />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/chatbots/:id/analytics"
          element={
            <ProtectedRoute>
              <Layout>
                <ChatbotAnalytics />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat/:apiKey"
          element={<ChatInterface />}
        />
        <Route
          path="/documents"
          element={
            <ProtectedRoute>
              <Layout>
                <Documents />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/analytics"
          element={
            <ProtectedRoute>
              <Layout>
                <Analytics />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Layout>
                <Settings />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings/subscription"
          element={
            <ProtectedRoute>
              <Layout>
                <Subscription />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings/api-keys"
          element={
            <ProtectedRoute>
              <Layout>
                <ApiKeys />
              </Layout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
