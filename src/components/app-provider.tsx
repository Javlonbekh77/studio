
'use client';
import { useAuth } from '@/hooks/use-auth';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { Skeleton } from './ui/skeleton';

const FullPageLoader = () => (
    <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="w-full max-w-sm mx-auto space-y-4 p-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
        </div>
    </div>
);


export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isNavigating, setIsNavigating] = useState(false);

  const publicRoutes = ['/', '/login', '/signup'];
  const isPublicRoute = publicRoutes.includes(pathname);

  useEffect(() => {
    if (loading) {
      return; 
    }

    const targetPath = (user && isPublicRoute) ? '/dashboard' : (!user && !isPublicRoute) ? '/login' : null;

    if (targetPath && pathname !== targetPath) {
        setIsNavigating(true);
        router.push(targetPath);
        // A small timeout to allow the route change to begin before we stop showing the loader
        setTimeout(() => setIsNavigating(false), 500);
    }
  }, [user, loading, router, pathname, isPublicRoute]);

  if (loading || isNavigating) {
     return <FullPageLoader />;
  }
  
  // This case handles when the user is not logged in and trying to access a protected route
  // The useEffect above will trigger a redirect, so we show a loader in the meantime.
  if (!user && !isPublicRoute) {
     return <FullPageLoader />;
  }

  // This case handles when a logged-in user is on a public route.
  // The useEffect will redirect.
   if (user && isPublicRoute) {
      return <FullPageLoader />;
   }

  return <>{children}</>;
};
