import { Navigate, Outlet } from 'react-router';
import { useSession } from '../../lib/auth-client';
import { LoadingScreen } from '../ui/LoadingScreen';

// Login y registro: si ya hay sesión, envía directo al dashboard
export const GuestRoute = () => {
  const { data: session, isPending } = useSession();

  if (isPending) return <LoadingScreen />;
  if (session) return <Navigate to="/dashboard" replace />;

  return <Outlet />;
};
