'use client';

import { useState, useEffect } from 'react';
import { useUser, useFirestore } from '@/firebase';
import { getLatestAnalysis, getUserProfile } from '@/lib/firestore';
import type { AnalysisResult } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScoreGauge } from '@/components/dashboard/score-gauge';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { ArrowRight, FileQuestion } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { requestClinicianReview } from '@/app/actions';
import { Loader2 } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useUser();
  const db = useFirestore();
  const [latestAnalysis, setLatestAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewLoading, setReviewLoading] = useState(false);
  const { toast } = useToast();
  const [userName, setUserName] = useState('');

  useEffect(() => {
    async function fetchData() {
      if (!user) return;
      try {
        setLoading(true);
        const profile = await getUserProfile(db, user.uid);
        setUserName(profile?.name?.split(' ')[0] || 'User');
        const result = await getLatestAnalysis(db, user.uid);
        setLatestAnalysis(result);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [user, db]);

  const handleRequestReview = async () => {
    if (!user || !latestAnalysis) return;
    setReviewLoading(true);
    try {
      await requestClinicianReview({ userId: user.uid, analysisId: latestAnalysis.id });
      toast({
        title: 'Review Requested',
        description: 'A clinician will review your analysis soon.',
      });
    } catch (error) {
       toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to request a review. Please try again.',
      });
    } finally {
      setReviewLoading(false);
    }
  };

  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return 'Good Morning';
    if (hours < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-1/4" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <CardHeader>
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-4 w-3/4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="mx-auto h-48 w-48 rounded-full" />
            </CardContent>
          </Card>
          <Card className="lg:col-span-2">
            <CardHeader>
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-4 w-3/4" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-5/6" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{getGreeting()}, {userName}!</h1>
      
      {latestAnalysis ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Your Latest Score</CardTitle>
              <CardDescription>Based on your most recent analysis.</CardDescription>
            </CardHeader>
            <CardContent>
              <ScoreGauge score={latestAnalysis.score} />
            </CardContent>
          </Card>
          
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>AI Insights</CardTitle>
              <CardDescription>
                <span className="font-semibold">Category: {latestAnalysis.category}</span>
                <span className="mx-2 text-muted">|</span>
                <span>Confidence: {(latestAnalysis.confidence * 100).toFixed(0)}%</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold">Explanation</h3>
                <p className="text-muted-foreground">{latestAnalysis.explanation}</p>
              </div>
              <div>
                <h3 className="font-semibold">Recommendation</h3>
                <p className="text-muted-foreground">{latestAnalysis.recommendation}</p>
              </div>
            </CardContent>
            <CardFooter className="gap-2">
                <Button onClick={handleRequestReview} disabled={reviewLoading}>
                  {reviewLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Request Clinician Review
                </Button>
                <Button variant="secondary" asChild>
                  <Link href="/dashboard/history">View History</Link>
                </Button>
            </CardFooter>
          </Card>
        </div>
      ) : (
        <Card className="text-center">
            <CardHeader>
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-secondary">
                    <FileQuestion className="h-6 w-6 text-secondary-foreground" />
                </div>
            </CardHeader>
          <CardContent>
            <CardTitle>No analysis yet</CardTitle>
            <CardDescription className="mt-2">
              Start by analyzing your first piece of content to see your insights here.
            </CardDescription>
          </CardContent>
          <CardFooter className="justify-center">
            <Button asChild>
              <Link href="/dashboard/analysis">
                Start New Analysis <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
