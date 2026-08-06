import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Eye, EyeOff, LogIn, Mail, Lock } from 'lucide-react';
import { auth, db } from '../../lib/firebase';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import Image from '../../components/Image';
import { useAuth } from '../../contexts/AuthContext';
import GoogleSignInButton from '../../components/GoogleSignInButton';

export default function UserLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, userProfile } = useAuth();
  
  React.useEffect(() => {
    if (currentUser && userProfile) {
      const r = userProfile.role?.toLowerCase() || 'user';
      if (r === 'super_admin' || r === 'admin' || r === 'administrator' || r === 'super admin') {
         navigate('/admin/dashboard');
      } else {
         navigate('/dashboard');
      }
    }
  }, [currentUser, userProfile, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      if (resetMode) {
        await sendPasswordResetEmail(auth, email);
        setMessage('Password reset email sent. Check your inbox.');
        setResetMode(false);
      } else {
        await import('firebase/auth').then(({ setPersistence, browserLocalPersistence }) => setPersistence(auth, browserLocalPersistence));
        const result = await signInWithEmailAndPassword(auth, email, password);
        
        let userDoc;
        try {
          userDoc = await getDoc(doc(db, 'users', result.user.uid));
        } catch (dbErr: any) {
          if (dbErr.message && dbErr.message.includes('client is offline')) {
             throw new Error('Database connection failed. Firestore is not enabled in your Firebase project. Please enable Firestore in the Firebase Console.');
          }
          throw dbErr;
        }
        
        if (userDoc.exists()) {
          const profile = userDoc.data();
          const r = profile.role?.toLowerCase() || 'user';
          if (r === 'super_admin' || r === 'admin' || r === 'administrator' || r === 'super admin') {
            navigate('/admin/dashboard', { replace: true });
          } else {
            navigate('/dashboard', { replace: true });
          }
        } else {
          navigate('/dashboard', { replace: true });
        }
      }
    } catch (err: any) {
      let errMsg = err.message || 'Authentication failed';
      if (err.code === 'auth/wrong-password') errMsg = 'Incorrect password.';
      if (err.code === 'auth/user-not-found') errMsg = 'User not found.';
      if (err.code === 'auth/invalid-credential') errMsg = 'Invalid email or password.';
      if (err.code === 'auth/too-many-requests') errMsg = 'Too many failed login attempts. Please try again later.';
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-grow bg-gray-50 justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="text-center text-3xl font-black text-blue-950 uppercase tracking-tight">
          Welcome Back
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600 font-medium">
          Sign in to your RSFL account
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl sm:rounded-sm sm:px-10 border border-gray-100">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
                <p className="text-red-700 text-sm font-bold">{error}</p>
              </div>
            )}
            
            {message && (
              <div className="bg-green-50 border-l-4 border-green-500 p-4 mb-6">
                <p className="text-green-700 text-sm font-bold">{message}</p>
              </div>
            )}
            
            <div>
              <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 block w-full border-gray-300 rounded-sm shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm h-12 bg-gray-50 font-medium"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            {!resetMode && (
              <div>
                <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 block w-full border-gray-300 rounded-sm shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm h-12 bg-gray-50 font-medium"
                    placeholder="••••••••"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-gray-400 hover:text-gray-500 focus:outline-none"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {!resetMode && (
              <div className="flex items-center justify-end">
                <div className="text-sm">
                  <button type="button" onClick={() => setResetMode(true)} className="font-bold text-blue-900 hover:text-amber-500 transition-colors">
                    Forgot password?
                  </button>
                </div>
              </div>
            )}
            
            {resetMode && (
              <div className="flex items-center justify-between text-sm">
                <button type="button" onClick={() => setResetMode(false)} className="font-bold text-blue-900 hover:text-amber-500 transition-colors">
                  Back to login
                </button>
              </div>
            )}

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-sm shadow-sm text-sm font-black text-blue-950 bg-amber-500 hover:bg-amber-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 uppercase tracking-widest transition-colors disabled:opacity-50"
              >
                {loading ? 'Processing...' : resetMode ? 'Reset Password' : (
                  <>
                    <LogIn className="w-5 h-5 mr-2" />
                    Sign In
                  </>
                )}
              </button>
            </div>
          </form>

          {!resetMode && <GoogleSignInButton />}

          {!resetMode && (
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Don't have an account?{' '}
                <Link to="/register" className="font-bold text-blue-950 hover:text-amber-500 transition-colors">
                  Sign up
                </Link>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
