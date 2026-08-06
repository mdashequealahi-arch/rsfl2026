import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { auth, db } from '../lib/firebase';
import { 
  onAuthStateChanged, 
  User as FirebaseUser,
  signOut as firebaseSignOut
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

export type Role = 'admin' | 'user';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  phone?: string;
  photo?: string;
  role: Role;
  status: 'Active' | 'Disabled';
  createdAt: string;
  updatedAt: string;
}

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  loading: boolean;
  logout: () => Promise<void>;
  hasPermission: (permission: string) => boolean;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => {
    const cached = localStorage.getItem('rsfl_user_profile');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        let role: Role = 'user';
        const rawRole = (parsed.role || '').toLowerCase();
        if (rawRole === 'admin' || rawRole === 'super admin' || rawRole === 'super_admin' || rawRole === 'administrator') {
          role = 'admin';
        }
        return { ...parsed, role };
      } catch (e) {
        return null;
      }
    }
    return null;
  });
  
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      console.warn("Auth check timed out. Forcing load completion.");
      setLoading(false);
    }, 5000);

    let unsubscribe = () => {};
    try {
      unsubscribe = onAuthStateChanged(auth, async (user) => {
        setCurrentUser(user);
        
        console.log("Firebase Auth user:", user);
        
        if (user) {
          try {
            // Fetch user profile from Firestore with timeout
            const userDocRef = doc(db, 'users', user.uid);
            
            // Promise.race to prevent getDoc from hanging indefinitely if offline
            const userDoc: any = await Promise.race([
              getDoc(userDocRef),
              new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 4000))
            ]);
            
            console.log("Firestore user document exists:", userDoc?.exists?.());
            
            if (userDoc && userDoc.exists && userDoc.exists()) {
              const data = userDoc.data();
              console.log("Firestore user document data:", data);
              
              // Map legacy roles if needed
              let role: Role = 'user';
              const rawRole = (data.role || '').toLowerCase();
              if (rawRole === 'admin' || rawRole === 'super admin' || rawRole === 'super_admin' || rawRole === 'administrator') {
                role = 'admin';
              }
              
              const profile: UserProfile = {
                ...data,
                role
              } as UserProfile;
              
              console.log("Final loaded role:", profile.role);
              
              if (profile.status === 'Disabled') {
                await firebaseSignOut(auth);
                setCurrentUser(null);
                setUserProfile(null);
                localStorage.removeItem('rsfl_user_profile');
              } else {
                setUserProfile(profile);
                localStorage.setItem('rsfl_user_profile', JSON.stringify(profile));
              }
            } else {
              console.log("No profile found, creating one for user:", user.uid);
              // Create default profile for new user
              const newProfile: UserProfile = {
                id: user.uid,
                email: user.email || '',
                name: user.displayName || 'New User',
                photo: user.photoURL || undefined,
                role: 'user',
                status: 'Active',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
              };
              
              try {
                const { setDoc } = await import('firebase/firestore');
                await setDoc(userDocRef, newProfile);
                setUserProfile(newProfile);
                localStorage.setItem('rsfl_user_profile', JSON.stringify(newProfile));
                console.log("Created new profile successfully");
                console.log("Final loaded role:", newProfile.role);
              } catch (e) {
                console.error("Failed to create profile:", e);
                setUserProfile(newProfile); // Still set it in context so app doesn't crash
              }
            }
          } catch (error: any) {
            if (error.message === 'timeout') {
              console.warn("User profile fetch timed out. Using cached profile if available.");
            } else if (error.message && error.message.includes('client is offline')) {
              console.warn('Database connection failed. Firestore is not enabled or offline.');
            } else if (error.code === 'permission-denied' || (error.message && error.message.includes('permissions'))) {
              console.warn('User profile warning: Missing or insufficient permissions. Please update Firestore security rules.');
            } else {
              console.warn("Issue fetching user profile:", error);
            }
            // Fallback to a basic profile on error to prevent white screen
            const fallbackProfile: UserProfile = {
              id: user.uid,
              email: user.email || '',
              name: user.displayName || 'User',
              photo: user.photoURL || undefined,
              role: 'user',
              status: 'Active',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            };
            setUserProfile(fallbackProfile);
          }
        } else {
          setUserProfile(null);
          localStorage.removeItem('rsfl_user_profile');
        }
        
        clearTimeout(timeoutId);
        setLoading(false);
      }, (error) => {
        clearTimeout(timeoutId);
        console.warn("Auth state change error:", error);
        setLoading(false);
      });
    } catch (err) {
      clearTimeout(timeoutId);
      console.warn("Error initializing auth listener:", err);
      setLoading(false);
    }

    return () => {
      clearTimeout(timeoutId);
      unsubscribe();
    };
  }, []);

  const logout = () => {
    return firebaseSignOut(auth);
  };

  const hasPermission = useCallback((permission: string) => {
    if (!userProfile) return false;
    
    // Admins have all permissions
    if (userProfile.role === 'admin') return true;

    // Normal users don't have admin permissions
    return false;
  }, [userProfile]);

  const value = {
    currentUser,
    userProfile,
    loading,
    logout,
    hasPermission
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
