import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import useAuthStore from '../stores/authStore';

const ProtectedRoute = ({
  children,
  requiredRole,
  allowedRoles,
  requireSchool = false,
}) => {
  const { isAuthenticated, user, checkAuth, isLoading } = useAuthStore();
  const location = useLocation();

  // Check authentication status on mount
  useEffect(() => {
    // Always check auth on mount, even if we think we're authenticated
    // This ensures the server-side auth state is verified
    checkAuth();
  }, [checkAuth]);

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-neutral-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check role requirements
  const hasRequiredRole = () => {
    if (!user?.role) return false;

    // Check single required role
    if (requiredRole) {
      return user.role === requiredRole;
    }

    // Check multiple allowed roles
    if (allowedRoles && Array.isArray(allowedRoles)) {
      return allowedRoles.includes(user.role);
    }

    // No role requirements
    return true;
  };

  if ((requiredRole || allowedRoles) && !hasRequiredRole()) {
    // Redirect to appropriate page based on user role
    if (user?.role === 'admin') {
      return <Navigate to="/" replace />;
    } else if (user?.role === 'teacher') {
      return <Navigate to="/" replace />;
    } else {
      return <Navigate to="/" replace />;
    }
  }

  // Check school requirement
  if (requireSchool && !user?.schoolId) {
    return <Navigate to="/school-join" replace />;
  }

  return children;
};

export default ProtectedRoute;
