import React from 'react';
import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { doc, setDoc } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { updatePassword } from 'firebase/auth';
import { UserCircle, Save, KeyRound } from 'lucide-react';

export default function AdminProfile() {
  const { userProfile, currentUser } = useAuth();
  
  const [name, setName] = useState(userProfile?.name || '');
  const [photo, setPhoto] = useState(userProfile?.photo || '');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [adminId, setAdminId] = useState(userProfile?.email?.replace('admin_', '')?.replace('@rsfl.com', '') || '');
  
  const handleUpdateAdminId = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    
    if (!currentUser || userProfile?.role !== 'admin') return;
    
    try {
      const newEmail = `admin_${adminId}@rsfl.com`;
      const { updateEmail } = require('firebase/auth');
      await updateEmail(currentUser, newEmail);
      
      await setDoc(doc(db, 'users', userProfile.id), {
        email: newEmail
      }, { merge: true });
      
      setMessage('Admin ID updated successfully!');
    } catch (err: any) {
      setError(err.message || 'Failed to update Admin ID. You may need to re-login.');
    }
  };

  
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    
    if (!userProfile?.id) return;
    
    try {
      await setDoc(doc(db, 'users', userProfile.id), {
        name,
        photo
      }, { merge: true });
      setMessage('Profile updated successfully! Refresh to see changes.');
    } catch (err: any) {
      setError(err.message || 'Failed to update profile.');
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    
    if (!currentUser) return;
    
    try {
      await updatePassword(currentUser, newPassword);
      setMessage('Password updated successfully!');
      setNewPassword('');
    } catch (err: any) {
      setError(err.message || 'Failed to update password. You may need to re-login.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-sm shadow-sm border border-gray-100 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-blue-950 uppercase tracking-tight">My Profile</h1>
          <p className="text-gray-500 font-bold uppercase tracking-widest text-sm mt-1">{userProfile?.role}</p>
        </div>
        <div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center border-2 border-amber-500 overflow-hidden">
          {userProfile?.photo ? (
            <img src={userProfile.photo} alt={userProfile.name} className="h-full w-full object-cover" loading="lazy" />
          ) : (
            <UserCircle className="h-10 w-10 text-blue-950" />
          )}
        </div>
      </div>

      {message && (
        <div className="bg-green-50 border-l-4 border-green-500 p-4">
          <p className="text-green-700 font-bold">{message}</p>
        </div>
      )}
      
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4">
          <p className="text-red-700 font-bold">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-sm shadow-sm border border-gray-100">
          <h2 className="text-lg font-black text-blue-950 uppercase tracking-tight mb-4 flex items-center">
            <UserCircle className="w-5 h-5 mr-2 text-amber-500" />
            Edit Profile
          </h2>
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">Name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full border-gray-300 rounded-sm shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm h-10 px-3 bg-gray-50"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">Email</label>
              <input
                type="email"
                disabled
                value={userProfile?.email || ''}
                className="w-full border-gray-300 rounded-sm shadow-sm sm:text-sm h-10 px-3 bg-gray-100 text-gray-500"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">Photo URL</label>
              <input
                type="url"
                value={photo}
                onChange={e => setPhoto(e.target.value)}
                className="w-full border-gray-300 rounded-sm shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm h-10 px-3 bg-gray-50"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-blue-950 hover:bg-blue-900 text-white px-4 py-2 rounded-sm font-bold uppercase tracking-wider flex items-center justify-center transition-colors"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Profile
            </button>
          </form>
        </div>

        <div className="bg-white p-6 rounded-sm shadow-sm border border-gray-100 h-fit">
          <h2 className="text-lg font-black text-blue-950 uppercase tracking-tight mb-4 flex items-center">
            <KeyRound className="w-5 h-5 mr-2 text-amber-500" />
            Change Password
          </h2>
          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                className="w-full border-gray-300 rounded-sm shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm h-10 px-3 bg-gray-50"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-amber-500 hover:bg-amber-400 text-blue-950 px-4 py-2 rounded-sm font-bold uppercase tracking-wider flex items-center justify-center transition-colors"
            >
              <Save className="w-4 h-4 mr-2" />
              Update Password
            </button>
          </form>
        </div>
      </div>

        {userProfile?.role === 'admin' && (
          <div className="bg-white p-6 rounded-sm shadow-sm border border-gray-100 h-fit md:col-span-2">
            <h2 className="text-lg font-black text-blue-950 uppercase tracking-tight mb-4 flex items-center">
              <KeyRound className="w-5 h-5 mr-2 text-amber-500" />
              Change Admin ID
            </h2>
            <form onSubmit={handleUpdateAdminId} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">New Admin ID</label>
                <input
                  type="text"
                  required
                  value={adminId}
                  onChange={e => setAdminId(e.target.value)}
                  className="w-full border-gray-300 rounded-sm shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm h-10 px-3 bg-gray-50"
                  placeholder="e.g. 5279"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-blue-950 hover:bg-blue-900 text-white px-4 py-2 rounded-sm font-bold uppercase tracking-wider flex items-center justify-center transition-colors"
              >
                <Save className="w-4 h-4 mr-2" />
                Update Admin ID
              </button>
            </form>
          </div>
        )}

    </div>
  );
}
