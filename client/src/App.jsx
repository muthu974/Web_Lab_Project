import { Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import AuthPage from './pages/AuthPage';
import ArenaSetupPage from './pages/ArenaSetupPage';
import QuizArenaPage from './pages/QuizArenaPage';
import DashboardPage from './pages/DashboardPage';
import MistakeVaultPage from './pages/MistakeVaultPage';
import CustomCreatorPage from './pages/CustomCreatorPage';

function SessionGateLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen items-center justify-center bg-[#F7F2E7] px-4 text-[#172154]"
    >
      <div className="ink-card flex items-center gap-3 px-5 py-4">
        <Loader2
          className="h-5 w-5 animate-spin riso-spin text-[#1B43B8]"
          aria-hidden="true"
        />
        <span className="font-mono text-xs font-bold tracking-wider uppercase">
          Loading Inkwell Session...
        </span>
      </div>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <SessionGateLoader />;
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return children;
}

function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <SessionGateLoader />;
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route
          path="/auth"
          element={
            <PublicOnlyRoute>
              <AuthPage />
            </PublicOnlyRoute>
          }
        />

        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<ArenaSetupPage />} />
          <Route path="/play" element={<QuizArenaPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/mistakes" element={<MistakeVaultPage />} />
          <Route path="/create" element={<CustomCreatorPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
