'use server';

import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { getSdks } from '@/firebase';
import { revalidatePath } from 'next/cache';

const { firestore: db } = getSdks(undefined as any);

export async function requestClinicianReview({ userId, analysisId }: { userId: string; analysisId: string }) {
  const reviewRef = doc(db, 'reviews', `${userId}_${analysisId}`);
  await setDoc(reviewRef, {
    userId,
    analysisId,
    status: 'pending',
    requestedAt: serverTimestamp(),
  });
  revalidatePath('/dashboard');
}
