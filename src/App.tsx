import React, { useEffect } from 'react';
import { ToastProvider } from './contexts/ToastContext';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CRTOverlay } from './components/CRTOverlay';
import { NavBar } from './components/NavBar';
import { AuthScreen } from './screens/AuthScreen';
import { TodayScreen } from './screens/TodayScreen';
import { LeaderboardScreen } from './screens/LeaderboardScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { requestNotificationPermission, scheduleLocalReminder } from './utils/notifications';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  
  useEffect(() => {
    if (user) {
      requestNotificationPermission();
      scheduleLocalReminder(20); // 8 PM reminder
    }
  }, [user]);
  
  if (!user) {
    return <Navigate to="/auth" replace />;
  }
  return <>{children}</>;
}

function AppContent() {
  const location = useLocation();
  const isAuthPage = location.pathname === '/auth';

  return (
    <div className="min-h-screen pb-20 selection:bg-neon-green selection:text-bg">
      <CRTOverlay />
      <div className="max-w-md mx-auto relative z-10 p-4">
        <Routes>
          <Route path="/auth" element={<AuthScreen />} />
          <Route path="/" element={<ProtectedRoute><TodayScreen /></ProtectedRoute>} />
          <Route path="/leaderboard" element={<ProtectedRoute><LeaderboardScreen /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfileScreen /></ProtectedRoute>} />
        </Routes>
      </div>
      {!isAuthPage && <NavBar />}
    </div>
  );
}

import { ThemeProvider } from './contexts/ThemeContext';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <ThemeProvider>
          <BrowserRouter>
            <AppContent />
          </BrowserRouter>
        </ThemeProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
