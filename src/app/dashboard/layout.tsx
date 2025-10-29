'use client';

import { useEffect, useState, createContext, useContext } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useAuth } from '@/firebase';
import { getUserProfile } from '@/lib/firestore';
import type { UserProfile } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarFooter } from '@/components/ui/sidebar';
import { SidebarNav } from '@/components/dashboard/sidebar-nav';
import { Logo } from '@/components/logo';
import { Header } from '@/components/dashboard/header';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';

interface DashboardContextType {
  userProfile: UserProfile | null;
  profileLoading: boolean;
}

const DashboardContext = createContext<DashboardContextType | null>(null);

export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within a DashboardLayout');
  }
  return context;
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace('/login');
    }
  }, [user, isUserLoading, router]);
  
  useEffect(() => {
    async function fetchProfile() {
      if (user) {
        setProfileLoading(true);
        try {
            const profile = await getUserProfile(db, user.uid);
            setUserProfile(profile);
        } catch (error) {
            console.error("Failed to fetch user profile", error);
        } finally {
            setProfileLoading(false);
        }
      }
    }
    
    if (user) {
      fetchProfile();
    }
  }, [user, db]);

  useEffect(() => {
    if (!profileLoading && userProfile && !userProfile.consent) {
      router.replace('/consent');
    }
  }, [userProfile, profileLoading, router]);

  const handleLogout = async () => {
    if (auth) {
      await auth.signOut();
    }
    router.push('/login');
  };
  
  const isLoading = isUserLoading || profileLoading;

  if (isLoading || !userProfile || (userProfile && !userProfile.consent)) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <DashboardContext.Provider value={{ userProfile, profileLoading }}>
      <SidebarProvider>
          <Sidebar>
              <SidebarHeader>
                  <Link href="/dashboard" className="flex items-center gap-2 px-2">
                    <Logo className="h-8 w-8 text-primary" />
                    <span className="text-lg font-bold">Mindful Insights</span>
                  </Link>
              </SidebarHeader>
              <SidebarContent>
                  <SidebarNav />
              </SidebarContent>
              <SidebarFooter>
                  <Button variant="ghost" className="w-full justify-start gap-2" onClick={handleLogout}>
                      <LogOut className="h-4 w-4" />
                      <span>Log Out</span>
                  </Button>
              </SidebarFooter>
          </Sidebar>
          <div className="flex flex-col w-full">
              <Header />
              <main className="flex-1 p-4 sm:p-6 lg:p-8">
                  {children}
              </main>
          </div>
      </SidebarProvider>
    </DashboardContext.Provider>
  );
}
