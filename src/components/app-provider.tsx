
'use client';

import { useAuth } from '@/hooks/use-auth';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useState, useLayoutEffect } from 'react';
import { Loader2 } from 'lucide-react';

const publicRoutes = ['/', '/login', '/signup'];

function FullPageLoader() {
    return (
        <div className="fixed inset-0 bg-background/80 z-50 flex flex-col items-center justify-center backdrop-blur-sm">
            <div className="flex items-center gap-4 text-primary">
                <Loader2 className="h-8 w-8 animate-spin" />
                <span className="text-xl font-semibold">Yuklanmoqda...</span>
            </div>
        </div>
    );
}

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isNavigating, setIsNavigating] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // This effect handles the initial authentication check
  useEffect(() => {
    if (!authLoading) {
      setInitialLoading(false);
      const isPublic = publicRoutes.includes(pathname);
      if (user && isPublic && pathname !== '/') {
        router.push('/dashboard');
      } else if (!user && !isPublic) {
        router.push('/login');
      }
    }
  }, [authLoading, user, pathname, router]);

  // This effect tracks navigation changes to show the loader
   useLayoutEffect(() => {
    let timer: NodeJS.Timeout;
    const handleStart = () => {
        setIsNavigating(true);
    };
    const handleComplete = () => {
        // Delay hiding the loader slightly to avoid flickering
        timer = setTimeout(() => setIsNavigating(false), 200); 
    };

    // This is a simplified way to track navigation. For a more robust solution,
    // you might need to wrap next/link and router.push.
    const originalPush = router.push;
    (router as any).push = (...args: Parameters<typeof originalPush>) => {
        handleStart();
        return originalPush(...args);
    };
    
    // Listen to popstate for back/forward browser button navigation
    window.addEventListener('popstate', handleStart);

    handleComplete(); // Call once to set initial state

    return () => {
        (router as any).push = originalPush;
        window.removeEventListener('popstate', handleStart);
        clearTimeout(timer);
    };
  }, [pathname, router]);

  // Hide loader when the children re-render (which means navigation is complete)
  useEffect(() => {
      setIsNavigating(false);
  }, [children]);


  const isPublicRoute = publicRoutes.includes(pathname);
  // Show loader if we are in the initial auth check phase, or if a navigation is in progress.
  const shouldShowLoader = initialLoading || isNavigating || (!user && !isPublicRoute);

  return (
    <>
      {shouldShowLoader && <FullPageLoader />}
      {children}
    </>
  );
};
