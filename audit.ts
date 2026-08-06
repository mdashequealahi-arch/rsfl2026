import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import { UserProfile } from '../contexts/AuthContext';

export async function logAction(user: UserProfile | null, action: string) {
  if (!user) return;
  try {
    await addDoc(collection(db, 'auditLogs'), {
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action,
      timestamp: serverTimestamp()
    });
  } catch (error) {
    console.error('Failed to write audit log:', error);
  }
}
