'use client';

import { useState, useEffect } from 'react';
import { useUser, useFirestore } from '@/firebase';
import { getAnalysisHistory } from '@/lib/firestore';
import type { AnalysisResult } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendsChart } from '@/components/dashboard/trends-chart';
import { HistoryList } from '@/components/dashboard/history-list';

export default function HistoryPage() {
  const { user } = useUser();
  const db = useFirestore();
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchHistory() {
      if (!user) return;
      try {
        const results = await getAnalysisHistory(db, user.uid);
        setHistory(results);
      } catch (error) {
        console.error('Error fetching analysis history:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchHistory();
  }, [user, db]);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Analysis History</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Your Mental Health Trends</CardTitle>
          <CardDescription>A timeline of your analysis scores over time.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-72 w-full" />
          ) : (
            <TrendsChart data={history} />
          )}
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Detailed History</CardTitle>
          <CardDescription>A log of all your past analyses.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
             <div className="space-y-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : (
            <HistoryList data={history} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
