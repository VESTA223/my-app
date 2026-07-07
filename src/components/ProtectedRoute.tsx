import { Navigate, Outlet } from 'react-router-dom';
import { isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import LoadingScreen from './LoadingScreen';

export default function ProtectedRoute() {
  const { session, loading } = useAuth();

  if (!isSupabaseConfigured) return <Outlet />;

  if (loading) return <LoadingScreen message="Проверка сессии..." />;

  if (!session) return <Navigate to="/login" replace />;

  return <Outlet />;
}
