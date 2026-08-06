import React from 'react';
import { useState, useEffect } from 'react';
import { collection, getDocs, doc, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../../lib/firebase';
import { useAuth, UserProfile, Role } from '../../contexts/AuthContext';
import { Plus, Edit2, Trash2, Shield, UserCircle, X, Check, Save } from 'lucide-react';
import { createUserWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';

const ROLES: Role[] = ['admin', 'user'];

export default function AdminUsers() {
  const { userProfile, hasPermission } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('user');
  const [status, setStatus] = useState<'Active' | 'Disabled'>('Active');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (hasPermission('users')) {
      fetchUsers();
    }
  }, [hasPermission]);

  const fetchUsers = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'users'));
      const usersData: UserProfile[] = [];
      snapshot.forEach(doc => {
        usersData.push({ id: doc.id, ...doc.data() } as UserProfile);
      });
      setUsers(usersData);
    } catch (err) {
      console.error('Error fetching users:', err);

    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingUser(null);
    setName('');
    setEmail('');
    setPassword('');
    setRole('user');
    setStatus('Active');
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = (user: UserProfile) => {
    setEditingUser(user);
    setName(user.name);
    setEmail(user.email);
    setRole(user.role);
    setStatus(user.status);
    setPassword('');
    setError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    try {
      let userId = editingUser?.id;

      if (!editingUser) {
        // Create new user in Auth
        // Note: this will log out the current user in client SDK unless using admin SDK,
        // but for client side, we can just use a trick or warn the user.
        // Actually, to create users without logging out, Firebase Admin SDK is needed.
        // A workaround is to use a cloud function, or let the user sign up themselves,
        // or just warn the super admin. Since we are fully client side:
        // We will create the doc directly, they can sign up, or we create it.
        // Wait, createUserWithEmailAndPassword logs the admin out.
        // Let's just create the user doc and let them register? Or show error.
        setError('Client-side user creation logs you out. Use Admin SDK in real prod.');
        return;
      } else {
        // Update
        if (!userId) return;
        await setDoc(doc(db, 'users', userId), {
          name,
          email, // Should we allow email change? Not without auth change.
          role,
          status,
          updatedAt: serverTimestamp()
        }, { merge: true });
        
        setSuccess('User updated successfully.');
        setIsModalOpen(false);
        fetchUsers();
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred.');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      await deleteDoc(doc(db, 'users', id));
      fetchUsers();
    }
  };
  
  const handleResetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
      alert('Password reset email sent to ' + email);
    } catch (err: any) {

    }
  };

  if (!hasPermission('users')) {
    return (
      <div className="bg-red-50 p-6 text-center border border-red-200">
        <Shield className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-red-700">Access Denied</h2>
        <p className="text-red-600 mt-2">Only Admins can manage users.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-sm shadow-sm border border-gray-100">
        <h1 className="text-2xl font-black text-blue-950 uppercase tracking-tight">Users & Roles</h1>
        <button
          onClick={openAddModal}
          className="bg-amber-500 hover:bg-amber-400 text-blue-950 px-4 py-2 rounded-sm font-bold uppercase tracking-wider flex items-center transition-colors shadow-sm"
        >
          <Plus className="w-5 h-5 mr-2" />
          Add User
        </button>
      </div>

      <div className="bg-white rounded-sm shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">User</th>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Role</th>
                <th className="px-6 py-4 text-left text-xs font-black text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-right text-xs font-black text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map(user => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-gray-100 rounded-full flex items-center justify-center">
                        {user.photo ? (
                          <img src={user.photo} alt={user.name} className="h-10 w-10 rounded-full object-cover" loading="lazy" />
                        ) : (
                          <UserCircle className="h-6 w-6 text-gray-400" />
                        )}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-bold text-gray-900">{user.name}</div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 inline-flex text-xs leading-5 font-bold uppercase tracking-wider rounded-sm bg-blue-100 text-blue-800">
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-bold uppercase tracking-wider rounded-sm ${user.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button onClick={() => handleResetPassword(user.email)} className="text-blue-600 hover:text-blue-900 mx-2 text-xs uppercase tracking-wider font-bold">
                      Reset Pwd
                    </button>
                    <button onClick={() => openEditModal(user)} className="text-amber-500 hover:text-amber-700 mx-2">
                      <Edit2 className="w-5 h-5" />
                    </button>
                    {user.id !== userProfile?.id && (
                      <button onClick={() => handleDelete(user.id)} className="text-red-500 hover:text-red-700 mx-2">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-sm shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="text-lg font-black text-blue-950 uppercase tracking-tight">
                {editingUser ? 'Edit User' : 'Add User (Requires Backend)'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-500">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && <div className="bg-red-50 text-red-600 p-3 text-sm font-bold border border-red-200">{error}</div>}
              
              <div>
                <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full border-gray-300 rounded-sm shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm h-10 px-3 bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">Email</label>
                <input
                  type="email"
                  required
                  disabled={!!editingUser}
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full border-gray-300 rounded-sm shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm h-10 px-3 bg-gray-50 disabled:bg-gray-100"
                />
              </div>

              {!editingUser && (
                <div>
                  <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full border-gray-300 rounded-sm shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm h-10 px-3 bg-gray-50"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">Role</label>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value as Role)}
                  className="w-full border-gray-300 rounded-sm shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm h-10 px-3 bg-gray-50"
                >
                  {ROLES.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 uppercase tracking-wider mb-2">Status</label>
                <select
                  value={status}
                  onChange={e => setStatus(e.target.value as any)}
                  className="w-full border-gray-300 rounded-sm shadow-sm focus:ring-amber-500 focus:border-amber-500 sm:text-sm h-10 px-3 bg-gray-50"
                >
                  <option value="Active">Active</option>
                  <option value="Disabled">Disabled</option>
                </select>
              </div>

              <div className="pt-4 flex justify-end space-x-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 shadow-sm text-sm font-bold rounded-sm text-gray-700 bg-white hover:bg-gray-50 uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 border border-transparent shadow-sm text-sm font-bold rounded-sm text-blue-950 bg-amber-500 hover:bg-amber-400 uppercase tracking-wider flex items-center"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
