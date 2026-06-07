import { Navigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import { canAccess } from '../utils/permissions';

export default function FeatureGuard({ feature, minAccess = 'read', children }) {
  const { user, isAuthenticated } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!canAccess(user, feature, minAccess)) return <Navigate to="/unauthorized" replace />;
  return children;
}
