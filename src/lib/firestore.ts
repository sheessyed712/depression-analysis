import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  collection,
  addDoc,
  query,
  getDocs,
  orderBy,
  limit,
  writeBatch,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { getSdks, setDocumentNonBlocking } from '@/firebase';
import type { UserProfile, AnalysisResult, Alert } from '@/lib/types';

// This is a hack to get the firestore instance on the server side.
// The SDKs are initialized on the client, but this file is also used by server components.
const { firestore: db } = getSdks(undefined as any);


export function createUserProfile(user: User, name: string): void {
  const userRef = doc(db, 'users', user.uid);
  const userProfileData: Omit<UserProfile, 'createdAt'> & { createdAt: any } = {
    uid: user.uid,
    email: user.email,
    name: name,
    photoURL: user.photoURL,
    consent: false,
    createdAt: serverTimestamp(),
  };
  // Use non-blocking write to allow optimistic UI updates and surface permission errors
  setDocumentNonBlocking(userRef, userProfileData, { merge: false });
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const userRef = doc(db, 'users', uid);
  const docSnap = await getDoc(userRef);
  if (docSnap.exists()) {
    const data = docSnap.data();
    return {
      ...data,
      createdAt: data.createdAt.toDate() // Convert Firestore Timestamp to Date
    } as UserProfile;
  }
  return null;
}

export async function updateUserConsent(uid: string): Promise<void> {
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, { consent: true });
}

export async function saveAnalysisResult(userId: string, result: Omit<AnalysisResult, 'id' | 'createdAt' | 'userId'>): Promise<string> {
  const analysisCollectionRef = collection(db, 'users', userId, 'analyses');
  const analysisData = {
    ...result,
    userId,
    createdAt: serverTimestamp(),
  };
  const docRef = await addDoc(analysisCollectionRef, analysisData);

  if (result.score > 80) {
    await flagHighRisk(userId, result.score);
  }

  return docRef.id;
}

export async function getAnalysisHistory(userId: string): Promise<AnalysisResult[]> {
  const analysisCollectionRef = collection(db, 'users', userId, 'analyses');
  const q = query(analysisCollectionRef, orderBy('createdAt', 'desc'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AnalysisResult));
}

export async function getLatestAnalysis(userId: string): Promise<AnalysisResult | null> {
    const analysisCollectionRef = collection(db, 'users', userId, 'analyses');
    const q = query(analysisCollectionRef, orderBy('createdAt', 'desc'), limit(1));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        return { id: doc.id, ...doc.data() } as AnalysisResult;
    }
    return null;
}

export async function flagHighRisk(userId: string, score: number): Promise<void> {
  const alertRef = doc(db, 'users', userId, 'alerts', 'latest');
  const alertData: Omit<Alert, 'id' | 'updatedAt' | 'userId'> & { updatedAt: any } = {
    latestScore: score,
    status: 'critical',
    updatedAt: serverTimestamp(),
  };
  await setDoc(alertRef, alertData, { merge: true });
}

export async function deleteUserData(userId: string): Promise<void> {
  const batch = writeBatch(db);

  // Delete user profile
  const userRef = doc(db, 'users', userId);
  batch.delete(userRef);

  // Delete analysis results
  const analysisCollectionRef = collection(db, 'users', userId, 'analyses');
  const analysisQuery = query(analysisCollectionRef);
  const analysisSnapshot = await getDocs(analysisQuery);
  analysisSnapshot.forEach(doc => {
    batch.delete(doc.ref);
  });
  
  // Delete alerts
  const alertRef = doc(db, 'users', userId, 'alerts', 'latest');
  batch.delete(alertRef);

  await batch.commit();
}
