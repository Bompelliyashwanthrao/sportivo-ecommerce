import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, adminRequired = false }) => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (adminRequired && user.role !== 'admin') {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
        <h2 className="font-heading text-4xl font-extrabold uppercase text-white mb-2">
          Access Restricted
        </h2>
        <p className="text-sm text-[#888888] max-w-md">
          Administrator privileges are required to access the SPORTIVO Admin Dashboard.
        </p>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
