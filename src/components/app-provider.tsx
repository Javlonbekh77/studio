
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
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  const publicRoutes = ['/', '/login', '/signup'];
  const isPublicRoute = publicRoutes.includes(pathname);

  useEffect(() => {
    // Only run this logic after the initial auth state has been determined.
    if (!loading) {
      setIsInitialLoad(false);
      // If user is logged in but on a public route (and not the root), redirect to dashboard.
      if (user && isPublicRoute && pathname !== '/') {
        router.push('/dashboard');
      }
      // If user is not logged in and tries to access a protected route, redirect to login.
      else if (!user && !isPublicRoute) {
        router.push('/login');
      }
    }
  }, [user, loading, router, pathname, isPublicRoute]);

  // Show a loader during the initial auth check.
  if (isInitialLoad || loading) {
     return <FullPageLoader />;
  }
  
  // If we are redirecting, show a loader to avoid flashing content.
  if (!user && !isPublicRoute) {
     return <FullPageLoader />;
  }

  if (user && isPublicRoute && pathname !== '/') {
      return <FullPageLoader />;
  }

  return <>{children}</>;
};
