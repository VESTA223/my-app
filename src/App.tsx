import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AppProvider, useApp } from './context/AppContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoadingScreen from './components/LoadingScreen';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Council from './pages/Council';
import Workshops from './pages/Workshops';
import Events from './pages/Events';
import EventDetail from './pages/EventDetail';
import Code from './pages/Code';
import Notes from './pages/Notes';
import Stats from './pages/Stats';
import Archive from './pages/Archive';
import Settings from './pages/Settings';

function AppRoutes() {
  const { loading, useBackend } = useApp();

  if (loading && useBackend) {
    return <LoadingScreen message="Загрузка данных..." />;
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="council" element={<Council />} />
          <Route path="workshops" element={<Workshops />} />
          <Route path="events" element={<Events />} />
          <Route path="events/:id" element={<EventDetail />} />
          <Route path="code" element={<Code />} />
          <Route path="notes" element={<Notes />} />
          <Route path="stats" element={<Stats />} />
          <Route path="archive" element={<Archive />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AppProvider>
    </AuthProvider>
  );
}
