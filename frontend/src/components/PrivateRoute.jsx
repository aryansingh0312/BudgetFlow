import { Navigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

// Shows a spinner while auth is being verified on mount
const Spinner = () => (
  <div className="flex items-center justify-center min-h-screen bg-gray-950">
    <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
  </div>
);

const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <Spinner />;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

export default PrivateRoute;
