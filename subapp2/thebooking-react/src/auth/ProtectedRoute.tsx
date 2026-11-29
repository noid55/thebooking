import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';

// Gatekeeper for pages that need a logged-in user.
// Logged in: render the page (<Outlet />). Not logged in: send them to /login.
export default function ProtectedRoute() {
  const { user } = useAuth();

  // We check user (not token): an expired token still exists, but decodes to null
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
