
'use client';
import { useAuth } from '@/hooks/use-auth';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useState, startTransition, useLayoutEffect } from 'react';
import { Skeleton } from './ui/skeleton';
import { useIsMobile } from '@/hooks/use-mobile';
import { Feather } from 'lucide-react';
import { cn } from '@/lib/utils';
import DashboardLoading from '@/app/dashboard/loading';
import LevelLoading from '@/app/levels/[levelId]/loading';
import ProfileLoading from '@/app/profile/loading';
import StatisticsLoading from '@/app/statistics/loading';
import AdminLoading from '@/app/admin/loading';
import AchievementsLoading from '@/app/achievements/loading';

const publicRoutes = ['/', '/login', '/signup'];

const getLoadingComponent = (path: string) => {
    if (path.startsWith('/dashboard')) return <DashboardLoading />;
    if (path.startsWith('/levels')) return <LevelLoading />;
    if (path.startsWith('/chapters')) return <LevelLoading />; // Reuse level loading
    if (path.startsWith('/profile')) return <ProfileLoading />;
    if (path.startsWith('/statistics')) return <StatisticsLoading />;
    if (path.startsWith('/achievements')) return <AchievementsLoading />;
    if (path.startsWith('/admin')) return <AdminLoading />;
    if (path.startsWith('/certificate')) return <AchievementsLoading />; // Reuse achievements loading

    // Fallback simple loader
    return (
        <div className="flex min-h-screen items-center justify-center bg-background">
             <div className="flex flex-col justify-center items-center text-foreground transition-colors animate-pulse">
                <Feather className="w-12 h-12 text-primary" />
                <h1 className="text-5xl font-bold font-cursive mt-2">HusniXat</h1>
            </div>
        </div>
    );
};


export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isNavigating, setIsNavigating] = useState(false);
  
  // This state helps prevent a flicker on initial load.
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  const isPublicRoute = publicRoutes.includes(pathname);
  
  // This effect runs on the client-side *before* the browser paints the screen.
  // It's used to immediately capture navigation start events.
  useLayoutEffect(() => {
    const originalPush = router.push;
    const originalReplace = router.replace;
    
    // Monkey-patching Next.js router to detect navigation start
    router.push = (href: string, options?: any) => {
      if (href !== pathname) {
        startTransition(() => {
            setIsNavigating(true);
        });
      }
      originalPush(href, options);
    };
    
    router.replace = (href: string, options?: any) => {
        if (href !== pathname) {
           startTransition(() => {
                setIsNavigating(true);
            });
        }
      originalReplace(href, options);
    };

    // Cleanup the patch when the component unmounts
    return () => {
      router.push = originalPush;
      router.replace = originalReplace;
    };
  }, [pathname, router]);

  // This effect runs after the component has mounted and handles navigation end and auth state changes.
  useEffect(() => {
     // Navigation is complete, so we turn off the loading indicator.
     setIsNavigating(false);

    // After the initial auth check is done, update the initial load state.
    if (!authLoading) {
      setIsInitialLoad(false);

      // Redirect logged-in users from public pages (except landing) to the dashboard.
      if (user && isPublicRoute && pathname !== '/') {
        router.push('/dashboard');
      } 
      // Redirect logged-out users from protected pages to the login page.
      else if (!user && !isPublicRoute) {
        router.push('/login');
      }
    }
  }, [pathname, authLoading, user, isPublicRoute, router]);

  // Determine if we should show a loader.
  // We show it on initial load, during auth checks, or during navigation.
  const shouldShowLoader = isInitialLoad || authLoading || isNavigating;
  
  if (shouldShowLoader) {
     return getLoadingComponent(pathname);
  }
  
  // These are additional guards to prevent rendering the wrong page during a redirect flicker.
  if (!user && !isPublicRoute) {
     return getLoadingComponent(pathname);
  }

  if (user && isPublicRoute && pathname !== '/') {
      return getLoadingComponent(pathname);
  }

  // If no loader is needed, render the actual page content.
  return <>{children}</>;
};

