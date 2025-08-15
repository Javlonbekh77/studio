
'use client';
import { useAuth } from '@/hooks/use-auth';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useState, startTransition } from 'react';
import { Skeleton } from './ui/skeleton';

const FullPageLoader = () => (
    <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="w-full max-w-sm mx-auto space-y-4 p-4">
            <div className="flex items-center space-x-4">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="space-y-2">
                    <Skeleton className="h-4 w-[250px]" />
                    <Skeleton className="h-4 w-[200px]" />
                </div>
            </div>
             <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
        </div>
    </div>
);


export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isNavigating, setIsNavigating] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  const publicRoutes = ['/', '/login', '/signup'];
  const isPublicRoute = publicRoutes.includes(pathname);

  useEffect(() => {
    const handleStart = (url: string) => {
        if (url !== pathname) {
            startTransition(() => {
                setIsNavigating(true);
            });
        }
    };
    
    // In a real Next.js app, you'd use the router events.
    // Here we simulate it with monkey-patching push/replace for this environment.
    const originalPush = router.push;
    const originalReplace = router.replace;

    router.push = (href: string, options?: any) => {
        handleStart(href);
        originalPush(href, options);
    };
    
    router.replace = (href: string, options?: any) => {
        handleStart(href);
        originalReplace(href, options);
    };

    return () => {
      router.push = originalPush;
      router.replace = originalReplace;
    };
  }, [pathname, router]);

  useEffect(() => {
     setIsNavigating(false);
  }, [pathname]);

  useEffect(() => {
    if (!authLoading) {
      setIsInitialLoad(false);
      if (user && isPublicRoute && pathname !== '/') {
        router.push('/dashboard');
      } else if (!user && !isPublicRoute) {
        router.push('/login');
      }
    }
  }, [user, authLoading, router, pathname, isPublicRoute]);

  if (isInitialLoad || authLoading || isNavigating) {
     return <FullPageLoader />;
  }
  
  if (!user && !isPublicRoute) {
     return <FullPageLoader />;
  }

  if (user && isPublicRoute && pathname !== '/') {
      return <FullPageLoader />;
  }

  return <>{children}</>;
};
