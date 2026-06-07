import { Navigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import { userHasRole } from '../utils/permissions';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (allowedRoles && !userHasRole(user, ...allowedRoles)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;
