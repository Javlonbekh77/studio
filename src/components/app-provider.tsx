
'use client';
import { useAuth } from '@/hooks/use-auth';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect } from 'react';
import { Skeleton } from './ui/skeleton';

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const publicRoutes = ['/', '/login', '/signup'];
  const isPublicRoute = publicRoutes.includes(pathname);

  useEffect(() => {
    if (loading) {
      return; // Wait until authentication check is complete
    }

    if (!user && !isPublicRoute) {
      // If user is not logged in and tries to access a protected route, redirect to login
      router.push('/login');
    } else if (user && (pathname === '/login' || pathname === '/signup' || pathname === '/')) {
      // If user is logged in and on a public page (like login/signup/home), redirect to dashboard
      router.push('/dashboard');
    }
  }, [user, loading, router, pathname, isPublicRoute]);

  // While checking auth, show a global loader or nothing, to prevent layout shifts
  // On public routes, show content immediately.
  // On protected routes, wait for auth check.
  if (loading && !isPublicRoute) {
     return (
       <div className="flex min-h-screen items-center justify-center bg-background">
            <div className="w-full max-w-sm mx-auto space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
            </div>
       </div>
     )
  }

  // If trying to access protected route while loading or not logged in, we show nothing (or loader)
  // because the redirect will happen.
   if (!user && !isPublicRoute) {
    return null; // Or a loader
  }


  return <>{children}</>;
};
