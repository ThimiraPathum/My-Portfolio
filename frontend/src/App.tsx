import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import RouteTitle from './components/RouteTitle';
import ProtectedRoute from './components/ProtectedRoute';
import CodeBackground from './components/CodeBackground';
import Home from './pages/Home';
import About from './pages/About';
import Projects from './pages/Projects';
import Skills from './pages/Skills';
import Experience from './pages/Experience';
import Contact from './pages/Contact';
import BlogList from './pages/Blog';
import BlogPost from './pages/BlogPost';
import AdminLogin from './pages/admin/Login';
import ForgotPassword from './pages/admin/ForgotPassword';
import ResetPassword from './pages/admin/ResetPassword';
import ProjectDetail from './pages/ProjectDetail';
import NotFound from './pages/NotFound';
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));
import { useLenis } from './hooks/useLenis';
import './index.css';

export default function App() {
  useLenis();

  return (
    <AuthProvider>
      <SettingsProvider>
        <MotionConfig reducedMotion="user">
        <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#FAF4EF',
              color: '#1A1410',
              border: '1px solid rgba(212, 175, 55, 0.2)',
              fontFamily: 'Manrope, sans-serif',
              fontSize: '14px',
              boxShadow: '0 4px 12px rgba(212, 175, 55, 0.1)',
            },
          }}
        />

        <ScrollToTop />
        <RouteTitle />
        <Routes>
          {/* Admin routes (no main layout) */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <Suspense fallback={<div role="status">Loading dashboard…</div>}><AdminDashboard /></Suspense>
              </ProtectedRoute>
            }
          />

          {/* Main portfolio routes */}
          <Route
            path="/*"
            element={
              <>
                <Navbar />
                <CodeBackground />
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/projects" element={<Projects />} />
                  <Route path="/project/:id" element={<ProjectDetail />} />
                  <Route path="/skills" element={<Skills />} />
                  <Route path="/experience" element={<Experience />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/blog" element={<BlogList />} />
                  <Route path="/blog/:slug" element={<BlogPost />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
                <Footer />
              </>
            }
          />
        </Routes>
        </BrowserRouter>
        </MotionConfig>
      </SettingsProvider>
    </AuthProvider>
  );
}
