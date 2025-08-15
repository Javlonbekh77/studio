
'use client';

import { useAuth } from '@/hooks/use-auth';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';

const publicRoutes = ['/', '/login', '/signup'];

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [initialLoading, setInitialLoading] = useState(true);

  // This effect handles the initial authentication check and redirects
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


  const isPublicRoute = publicRoutes.includes(pathname);

  // Don't render children until the initial auth check is complete and redirection logic has been evaluated,
  // this prevents flashing of content. Let Next.js handle showing the correct loading.tsx file.
  if (initialLoading || (!user && !isPublicRoute)) {
    return null; 
  }

  return <>{children}</>;
};
