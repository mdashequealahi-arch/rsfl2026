import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { auth } from '../../lib/firebase';

export default function ProtectedRoute() {
  const { currentUser, userProfile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-950"></div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If logged in but no profile, maybe it's not setup yet, but for now we require a profile
  if (currentUser && !userProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 flex-col">
        <h2 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h2>
        <p className="text-gray-600 mb-4">Your user profile was not found. Please contact an administrator.</p>
        <button 
          onClick={() => {
            auth.signOut();
          }}
          className="bg-blue-950 text-white px-4 py-2 rounded-sm"
        >
          Logout
        </button>
      </div>
    );
  }

  if (userProfile && userProfile.role !== 'admin') {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}
