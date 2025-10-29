import type { Timestamp } from 'firebase/firestore';

export interface UserProfile {
  uid: string;
  email: string | null;
  name: string | null;
  photoURL?: string | null;
  consent: boolean;
  createdAt: Timestamp;
}

export interface AnalysisResult {
  id: string;
  userId: string;
  score: number;
  category: 'None' | 'Mild' | 'Moderate' | 'Severe' | string;
  confidence: number;
  explanation: string;
  recommendation: string;
  createdAt: Timestamp;
  contentType: 'text' | 'audio' | 'image' | 'video';
  content: string; // The original text or a reference to the stored file
}

export interface Alert {
  latestScore: number;
  status: 'safe' | 'review' | 'critical';
  updatedAt: Timestamp;
}
