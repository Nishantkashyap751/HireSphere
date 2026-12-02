import { useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { io } from 'socket.io-client';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider, useToast } from './context/ToastContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Toast from './components/Toast';

import Jobs from './pages/Jobs';
import JobDetails from './pages/JobDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import CandidateDashboard from './pages/CandidateDashboard';
import CandidateProfile from './pages/CandidateProfile';
import RecruiterDashboard from './pages/RecruiterDashboard';
import CompanyProfile from './pages/CompanyProfile';
import ManageJobs from './pages/ManageJobs';
import JobApplicants from './pages/JobApplicants';
import Interviews from './pages/Interviews';
import AdminDashboard from './pages/AdminDashboard';

// Manages socket connection and fires toasts on incoming notifications
function SocketManager() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const socketRef = useRef(null);

  useEffect(() => {
    if (!user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    const socketUrl = (import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000').replace(/\/api\/?$/, '');
    const socket = io(socketUrl, {
      transports: ['websocket'],
    });
    socketRef.current = socket;

    socket.on('notification', (notification) => {
      const userId = user._id || user.id;
      if (!notification.userId || notification.userId === userId) {
        addToast(notification.message, notification);
      }
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [user, addToast]);

  return null;
}

// Inner app — has access to ToastContext
function AppInner() {
  const { toasts, removeToast } = useToast();

  return (
    <BrowserRouter>
      <SocketManager />
      <div className="min-h-screen bg-[#F1F3F0] text-[#14201B]">
        <Navbar />
        <Routes>
          <Route path="/" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          <Route
            path="/candidate/dashboard"
            element={<ProtectedRoute roles={['candidate']}><CandidateDashboard /></ProtectedRoute>}
          />
          <Route
            path="/candidate/profile"
            element={<ProtectedRoute roles={['candidate']}><CandidateProfile /></ProtectedRoute>}
          />

          <Route
            path="/recruiter/dashboard"
            element={<ProtectedRoute roles={['recruiter']}><RecruiterDashboard /></ProtectedRoute>}
          />
          <Route
            path="/recruiter/company"
            element={<ProtectedRoute roles={['recruiter']}><CompanyProfile /></ProtectedRoute>}
          />
          <Route
            path="/recruiter/jobs"
            element={<ProtectedRoute roles={['recruiter']}><ManageJobs /></ProtectedRoute>}
          />
          <Route
            path="/recruiter/jobs/:jobId/applicants"
            element={<ProtectedRoute roles={['recruiter']}><JobApplicants /></ProtectedRoute>}
          />

          <Route
            path="/interviews"
            element={<ProtectedRoute roles={['candidate', 'recruiter']}><Interviews /></ProtectedRoute>}
          />

          <Route
            path="/admin/dashboard"
            element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>}
          />
        </Routes>
      </div>
      {/* Global toast overlay */}
      <Toast toasts={toasts} onRemove={removeToast} />
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppInner />
      </ToastProvider>
    </AuthProvider>
  );
}
