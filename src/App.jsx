import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import HomePage from './pages/HomePage';
import CategoryPage from './pages/CategoryPage';
import MovieDetailPage from './pages/MovieDetailPage';
import EpisodesPage from './pages/EpisodesPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import DonatePage from './pages/DonatePage';
import FollowPage from './pages/FollowPage';
import MaintenancePage from './pages/MaintenancePage';
import NotFoundPage from './pages/NotFoundPage';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminForgotPasswordPage from './pages/admin/AdminForgotPasswordPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AiAssistant from './components/AiAssistant';

function AppRoutes() {
  const { pathname } = useLocation();
  const hideAssistant =
    pathname.startsWith('/admin') ||
    pathname.startsWith('/dashboard') ||
    pathname === '/maintenance' ||
    pathname === '/home/maintainence.html';

  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/home/" element={<HomePage />} />
        <Route path="/category" element={<CategoryPage />} />
        <Route path="/category/" element={<CategoryPage />} />
        <Route path="/movie" element={<MovieDetailPage />} />
        <Route path="/movie/" element={<MovieDetailPage />} />
        <Route path="/episodes" element={<EpisodesPage />} />
        <Route path="/episodes/" element={<EpisodesPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/about/" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/contact/" element={<ContactPage />} />
        <Route path="/donate" element={<DonatePage />} />
        <Route path="/donate/" element={<DonatePage />} />
        <Route path="/follow" element={<FollowPage />} />
        <Route path="/follow/" element={<FollowPage />} />
        <Route path="/maintenance" element={<MaintenancePage />} />
        <Route path="/home/maintainence.html" element={<MaintenancePage />} />

        {/* Admin Routes */}
        <Route path="/admin" element={<Navigate to="/admin/login/" replace />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin/login/" element={<AdminLoginPage />} />
        <Route path="/admin/forgot-password" element={<AdminForgotPasswordPage />} />
        <Route path="/admin/forgot-password/" element={<AdminForgotPasswordPage />} />
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
        <Route path="/admin/dashboard/" element={<AdminDashboardPage />} />
        <Route path="/dashboard" element={<Navigate to="/admin/dashboard/" replace />} />
        <Route path="/dashboard/" element={<Navigate to="/admin/dashboard/" replace />} />

        {/* 404 */}
        <Route path="/404" element={<NotFoundPage />} />
        <Route path="/404.html" element={<NotFoundPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      {!hideAssistant && <AiAssistant />}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
