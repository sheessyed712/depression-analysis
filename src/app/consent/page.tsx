'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { updateUserConsent } from '@/lib/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { Logo } from '@/components/logo';

export default function ConsentPage() {
  const { user, userProfile, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.replace('/login');
      } else if (userProfile?.consent) {
        router.replace('/dashboard');
      }
    }
  }, [user, userProfile, authLoading, router]);

  const handleConsent = async () => {
    if (!user) return;
    setLoading(true);
    try {
      await updateUserConsent(user.uid);
      router.push('/dashboard');
    } catch (error) {
      console.error('Failed to update consent:', error);
      setLoading(false);
    }
  };

  if (authLoading || !user || userProfile?.consent) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="items-center text-center">
          <Logo className="mb-4 h-12 w-12 text-primary" />
          <CardTitle className="text-2xl">One Last Step</CardTitle>
          <CardDescription>
            Please review and agree to our data analysis terms.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <p>
            Mindful Insights uses the Google Gemini API to analyze the content you provide (text, images, audio, or video) to generate insights about your potential mental state.
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong>Data Usage:</strong> Your content is sent to the Gemini API for analysis. The results are stored securely in your private account.
            </li>
            <li>
              <strong>Privacy:</strong> Your data is not shared with third parties. You can delete your data at any time from the settings page.
            </li>
            <li>
              <strong>Disclaimer:</strong> This is not a medical diagnosis. The analysis is for informational purposes only. Please consult a qualified healthcare professional for any medical concerns.
            </li>
          </ul>
          <p>
            By clicking &quot;I Agree,&quot; you consent to your content being processed as described.
          </p>
        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={handleConsent} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            I Agree and Continue
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
