import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';

// Layouts
import Layout from './components/layout/Layout';

// Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import GitHubCallbackPage from './pages/auth/GitHubCallbackPage';
import FeedPage from './pages/feed/FeedPage';
import ProfilePage from './pages/profile/ProfilePage';
import ExplorePage from './pages/explore/ExplorePage';
import NotificationsPage from './pages/notifications/NotificationsPage';
import SearchPage from './pages/search/SearchPage';
import HashtagPage from './pages/hashtag/HashtagPage';
import PostDetailPage from './pages/post/PostDetailPage';
import AdminPage from './pages/admin/AdminPage';
import ConnectionsPage from './pages/profile/ConnectionsPage';
import SettingsPage from './pages/settings/SettingsPage';
import PaymentsPage from './pages/payments/PaymentsPage';
import Loader from './components/common/Loader';
import ToastContainer from './components/common/Toast';

// Protected Route Wrapper
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { user, loading, isAdmin } = useAuth();

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader size="lg" /></div>;
  if (!user) return <Navigate to="/login" />;
  if (requireAdmin && !isAdmin) return <Navigate to="/" />;

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/auth/github/callback" element={<GitHubCallbackPage />} />

      <Route path="/" element={<Layout />}>
        <Route index element={<FeedPage />} />
        <Route path="explore" element={<ExplorePage />} />
        <Route path="notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="profile/:username" element={<ProfilePage />} />
        <Route path="profile/:username/followers" element={<ConnectionsPage />} />
        <Route path="profile/:username/following" element={<ConnectionsPage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="hashtag/:tag" element={<HashtagPage />} />
        <Route path="post/:postId" element={<PostDetailPage />} />
        <Route path="post/create" element={<ProtectedRoute><FeedPage /></ProtectedRoute>} />
        <Route path="settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
        <Route path="payments" element={<ProtectedRoute><PaymentsPage /></ProtectedRoute>} />
        
        <Route path="admin" element={
          <ProtectedRoute requireAdmin={true}>
            <AdminPage />
          </ProtectedRoute>
        } />
      </Route>
      
      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <AppRoutes />
          <ToastContainer />
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
