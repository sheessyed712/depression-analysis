'use client';

import { AnalysisForm } from '@/components/dashboard/analysis-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function AnalysisPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">New Analysis</h1>
      
      <Alert variant="default" className="bg-primary/10 border-primary/20">
        <AlertCircle className="h-4 w-4 text-primary" />
        <AlertTitle className="font-semibold text-primary">Important Disclaimer</AlertTitle>
        <AlertDescription className="text-primary/80">
          This tool is for informational purposes only and does not provide a medical diagnosis. If you are in crisis, please seek immediate help from a professional.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Submit Content for Analysis</CardTitle>
          <CardDescription>
            Choose a content type and provide your content. The AI will analyze it and provide a private report.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AnalysisForm />
        </CardContent>
      </Card>
    </div>
  );
}
