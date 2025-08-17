
'use client';

import { useAuth } from '@/hooks/use-auth';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useState, startTransition } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';


const FullPageLoader = () => (
    <motion.div 
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/20 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
    </motion.div>
);


const publicRoutes = ['/', '/login', '/signup'];

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // This effect handles redirects based on auth state.
  useEffect(() => {
    // We don't want to redirect while auth is still loading.
    if (authLoading) {
      return;
    }
    
    const isPublic = publicRoutes.includes(pathname);
    
    // If user is logged in, and tries to access a public route (like login), redirect to dashboard.
    // Exception for the homepage '/'.
    if (user && isPublic && pathname !== '/') {
      router.push('/dashboard');
    } 
    // If user is not logged in, and tries to access a private route, redirect to login.
    else if (!user && !isPublic) {
      router.push('/login');
    }
  }, [authLoading, user, pathname, router]);

  const isPublicRoute = publicRoutes.includes(pathname);
  
  // Show a full-page loader only during the initial auth check on private routes.
  // This prevents flashing the login page before redirecting to dashboard.
  if (authLoading && !isPublicRoute) {
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
    );
  }

  // Render children immediately for public routes or once auth is done for private routes.
  // The login/signup forms can handle their own loading state via `useAuth`.
  return (
    <AnimatePresence mode="wait">
        <motion.div key={pathname}>
            <AnimatePresence>
                {authLoading && <FullPageLoader />}
            </AnimatePresence>
            
            <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
            >
                {children}
            </motion.div>
        </motion.div>
    </AnimatePresence>
  );
};
