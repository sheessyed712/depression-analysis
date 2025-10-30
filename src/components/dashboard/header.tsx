'use client';

import { SidebarTrigger } from '@/components/ui/sidebar';
import { UserNav } from '@/components/dashboard/user-nav';
import { useIsMobile } from '@/hooks/use-mobile';
import { Bell, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export function Header() {
  const isMobile = useIsMobile();
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between gap-4 border-b border-slate-200/50 bg-white/80 backdrop-blur-md px-4 sm:px-6 dark:bg-slate-900/80 dark:border-slate-800/50">
      <div className="flex items-center gap-4 flex-1">
        {isMobile && (
          <SidebarTrigger className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200" />
        )}
        <div className="relative hidden md:block max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Search..." 
            className="pl-10 bg-slate-50 border-slate-200 focus-visible:ring-blue-500/20 dark:bg-slate-800 dark:border-slate-700" 
          />
        </div>
      </div>
      
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">
          <Bell className="h-5 w-5" />
        </Button>
        <div className="ml-auto">
          <UserNav />
        </div>
      </div>
    </header>
  );
}