
'use client';
import { useAuth } from '@/hooks/use-auth';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useState, Suspense } from 'react';
import DashboardLoading from '@/app/dashboard/loading';


const publicRoutes = ['/', '/login', '/signup'];

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  
  const isPublicRoute = publicRoutes.includes(pathname);
  
  useEffect(() => {
    if (!authLoading) {
      if (user && isPublicRoute && pathname !== '/') {
        router.push('/dashboard');
      } 
      else if (!user && !isPublicRoute) {
        router.push('/login');
      }
    }
  }, [pathname, authLoading, user, isPublicRoute, router]);
  
  // Show a generic loader during initial auth check or while redirecting
  if (authLoading || (!user && !isPublicRoute) || (user && isPublicRoute && pathname !== '/')) {
     return <DashboardLoading />; // Or a more generic full-page loader
  }

  return <>{children}</>;
};
