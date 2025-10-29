
'use client';

import { useState, useEffect } from 'react';
import { useUser, useAuth, useFirestore } from '@/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { deleteUserData } from '@/lib/firestore';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useDashboard } from '../layout';
import type { UserProfile } from '@/lib/types';

export default function SettingsPage() {
  const { user } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  
  // Safely get dashboard context
  let dashboardContext;
  try {
    dashboardContext = useDashboard();
  } catch (error) {
    dashboardContext = { userProfile: null, profileLoading: true };
  }
  
  const { userProfile, profileLoading } = dashboardContext;

  const handleDeleteData = async () => {
    if (!user || !auth) return;
    setLoading(true);
    try {
      await deleteUserData(db, user.uid);
      await auth.signOut();
      toast({
        title: 'Data Deleted',
        description: 'Your account and all associated data have been successfully deleted.',
      });
      router.push('/');
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error Deleting Data',
        description: 'Could not delete your data. Please try again.',
      });
      setLoading(false);
    }
  };

  if (profileLoading) {
      return (
          <div className="space-y-6">
              <h1 className="text-3xl font-bold">Settings</h1>
              <Card>
                  <CardHeader>
                      <CardTitle>Profile Information</CardTitle>
                      <CardDescription>Your personal account details.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                      <div className="space-y-2">
                          <Label htmlFor="name">Name</Label>
                          <Input id="name" readOnly />
                      </div>
                      <div className="space-y-2">
                          <Label htmlFor="email">Email</Label>
                          <Input id="email" readOnly />
                      </div>
                  </CardContent>
              </Card>
          </div>
      )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Settings</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
          <CardDescription>Your personal account details.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" value={userProfile?.name || ''} readOnly />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={userProfile?.email || ''} readOnly />
          </div>
        </CardContent>
      </Card>

      <Card className="border-destructive">
        <CardHeader>
          <CardTitle>Danger Zone</CardTitle>
          <CardDescription>
            This action is irreversible. Please be certain before proceeding.
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">Delete My Account and Data</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete your account, all your analysis history, and associated data. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteData} disabled={loading} className="bg-destructive hover:bg-destructive/90">
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Yes, delete my data
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardFooter>
      </Card>
    </div>
  );
}

