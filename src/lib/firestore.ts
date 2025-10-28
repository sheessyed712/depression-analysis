import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  orderBy,
  limit,
  writeBatch,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db } from '@/lib/firebase';
import type { UserProfile, AnalysisResult, Alert } from '@/lib/types';

export async function createUserProfile(user: User, name: string): Promise<void> {
  const userRef = doc(db, 'users', user.uid);
  const userProfileData: Omit<UserProfile, 'createdAt'> & { createdAt: any } = {
    uid: user.uid,
    email: user.email,
    name: name,
    photoURL: user.photoURL,
    consent: false,
    createdAt: serverTimestamp(),
  };
  await setDoc(userRef, userProfileData);
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const userRef = doc(db, 'users', uid);
  const docSnap = await getDoc(userRef);
  if (docSnap.exists()) {
    return docSnap.data() as UserProfile;
  }
  return null;
}

export async function updateUserConsent(uid: string): Promise<void> {
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, { consent: true });
}

export async function saveAnalysisResult(userId: string, result: Omit<AnalysisResult, 'id' | 'createdAt' | 'userId'>): Promise<string> {
  const analysisCollectionRef = collection(db, 'analysis', userId, 'results');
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
  const analysisCollectionRef = collection(db, 'analysis', userId, 'results');
  const q = query(analysisCollectionRef, orderBy('createdAt', 'desc'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AnalysisResult));
}

export async function getLatestAnalysis(userId: string): Promise<AnalysisResult | null> {
    const analysisCollectionRef = collection(db, 'analysis', userId, 'results');
    const q = query(analysisCollectionRef, orderBy('createdAt', 'desc'), limit(1));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        return { id: doc.id, ...doc.data() } as AnalysisResult;
    }
    return null;
}

export async function flagHighRisk(userId: string, score: number): Promise<void> {
  const alertRef = doc(db, 'alerts', userId);
  const alertData: Omit<Alert, 'updatedAt'> & { updatedAt: any } = {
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
  const analysisCollectionRef = collection(db, 'analysis', userId, 'results');
  const analysisQuery = query(analysisCollectionRef);
  const analysisSnapshot = await getDocs(analysisQuery);
  analysisSnapshot.forEach(doc => {
    batch.delete(doc.ref);
  });
  
  // Delete alerts
  const alertRef = doc(db, 'alerts', userId);
  batch.delete(alertRef);

  await batch.commit();
}
