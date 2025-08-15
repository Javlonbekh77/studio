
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
    setIsNavigating(true);
    const timer = setTimeout(() => setIsNavigating(false), 500); // Failsafe timeout
    return () => clearTimeout(timer);
  }, [pathname]);
  
  useEffect(()=> {
    setIsNavigating(false);
  },[pathname, children])


  const isPublicRoute = publicRoutes.includes(pathname);
  const shouldShowLoader = initialLoading || isNavigating || (!user && !isPublicRoute);

  return (
    <>
      {shouldShowLoader && <FullPageLoader />}
      {children}
    </>
  );
};
