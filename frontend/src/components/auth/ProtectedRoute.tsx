import { Navigate, Outlet } from 'react-router';
import { useSession } from '../../lib/auth-client';
import { LoadingScreen } from '../ui/LoadingScreen';

// Solo deja pasar a usuarios con sesión; si no, los envía al login
export const ProtectedRoute = () => {
  const { data: session, isPending, isRefetching } = useSession();

  if (isPending || (isRefetching && !session)) return <LoadingScreen />;
  if (!session) return <Navigate to="/login" replace />;

  return <Outlet />;
};
