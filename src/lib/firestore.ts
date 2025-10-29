
'use client';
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
  Firestore,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { setDocumentNonBlocking } from '@/firebase';
import type { UserProfile, AnalysisResult, Alert } from '@/lib/types';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';


export function createUserProfile(db: Firestore, user: User, name: string): void {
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

export async function getUserProfile(db: Firestore, uid: string): Promise<UserProfile | null> {
  const userRef = doc(db, 'users', uid);
  const docSnap = await getDoc(userRef);
  if (docSnap.exists()) {
    const data = docSnap.data();
    // Firestore Timestamps need to be converted to JS Date objects for serialization
    const createdAt = data.createdAt instanceof Timestamp ? data.createdAt : Timestamp.now();

    return {
      ...data,
      createdAt,
    } as UserProfile;
  }
  return null;
}

export async function updateUserConsent(db: Firestore, uid: string): Promise<void> {
  const userRef = doc(db, 'users', uid);
  await updateDoc(userRef, { consent: true });
}

export function updateUserProfile(db: Firestore, uid: string, data: { name: string }): void {
  const userRef = doc(db, 'users', uid);
  
  // Non-blocking update. We catch permission errors and emit them globally.
  updateDoc(userRef, data)
    .catch((error) => {
      const permissionError = new FirestorePermissionError({
          path: userRef.path,
          operation: 'update',
          requestResourceData: data,
      });
      errorEmitter.emit('permission-error', permissionError);
      // Do not re-throw the original error to allow the custom one to be displayed.
    });
}

export async function saveAnalysisResult(db: Firestore, userId: string, result: Omit<AnalysisResult, 'id' | 'createdAt' | 'userId'>): Promise<string> {
  const analysisCollectionRef = collection(db, 'users', userId, 'analyses');
  const analysisData = {
    ...result,
    userId,
    createdAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(analysisCollectionRef, analysisData);

    if (result.score > 80) {
      await flagHighRisk(db, userId, result.score);
    }
    
    return docRef.id;
  } catch (error) {
    const permissionError = new FirestorePermissionError({
      path: analysisCollectionRef.path,
      operation: 'create',
      requestResourceData: analysisData,
    });
    errorEmitter.emit('permission-error', permissionError);
    // We are re-throwing the original error so the UI can handle the loading state
    throw error;
  }
}

export async function getAnalysisHistory(db: Firestore, userId: string): Promise<AnalysisResult[]> {
  const analysisCollectionRef = collection(db, 'users', userId, 'analyses');
  const q = query(analysisCollectionRef, orderBy('createdAt', 'desc'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return { 
          id: doc.id, 
          ...data,
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt : Timestamp.now()
      } as AnalysisResult
    });
}

export async function getLatestAnalysis(db: Firestore, userId: string): Promise<AnalysisResult | null> {
    const analysisCollectionRef = collection(db, 'users', userId, 'analyses');
    const q = query(analysisCollectionRef, orderBy('createdAt', 'desc'), limit(1));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        const data = doc.data();
        return { 
            id: doc.id, 
            ...data,
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt : Timestamp.now()
        } as AnalysisResult;
    }
    return null;
}

export async function flagHighRisk(db: Firestore, userId: string, score: number): Promise<void> {
  const alertRef = doc(db, 'users', userId, 'alerts', 'latest');
  const alertData: Omit<Alert, 'id' | 'updatedAt' | 'userId'> & { updatedAt: any } = {
    latestScore: score,
    status: 'critical',
    updatedAt: serverTimestamp(),
  };
  await setDoc(alertRef, alertData, { merge: true }).catch((error) => {
    const permissionError = new FirestorePermissionError({
      path: alertRef.path,
      operation: 'update',
      requestResourceData: alertData,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw error;
  });
}

export async function deleteUserData(db: Firestore, userId: string): Promise<void> {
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
