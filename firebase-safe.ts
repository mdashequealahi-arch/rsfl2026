import { onSnapshot as originalOnSnapshot, FirestoreError } from 'firebase/firestore';

export function onSnapshotSafe(
  reference: any,
  observer: (snapshot: any) => void,
  errorObserver?: (error: FirestoreError) => void
) {
  return originalOnSnapshot(reference, observer, (error: FirestoreError) => {
    if (error.code === 'permission-denied' || (error.message && error.message.includes('permissions'))) {
      console.warn("Firestore snapshot warning: Missing or insufficient permissions. Please update your Firestore Security Rules in the Firebase Console.");
    } else {
      console.warn("Firestore snapshot issue:", error.message || error);
    }
    if (errorObserver) {
      errorObserver(error);
    }
  });
}
