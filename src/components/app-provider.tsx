
'use client';

import { useAuth } from '@/hooks/use-auth';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useState, startTransition } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';


const FullPageLoader = () => (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/20 backdrop-blur-sm">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
    </div>
);


const publicRoutes = ['/', '/login', '/signup'];

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isNavigating, setIsNavigating] = useState(false);

  // This effect handles the initial authentication check and redirects
  useEffect(() => {
    if (!authLoading) {
      const isPublic = publicRoutes.includes(pathname);
      
      if (user && isPublic && pathname !== '/') {
        router.push('/dashboard');
      } else if (!user && !isPublic) {
        router.push('/login');
      }
    }
  }, [authLoading, user, pathname, router]);

  useEffect(() => {
    const handleStart = () => startTransition(() => setIsNavigating(true));
    const handleStop = () => setIsNavigating(false);

    // We can't use next/navigation's events because they're not available in App Router yet.
    // Instead, we patch the history.pushState method to intercept navigation.
    const originalPushState = history.pushState;
    history.pushState = function (...args) {
      const url = args[2];
      if (url !== window.location.pathname) {
        handleStart();
      }
      originalPushState.apply(this, args);
    };

    const handlePopState = () => {
        handleStart();
    };

    window.addEventListener('popstate', handlePopState);
    
    // Initial stop
    handleStop();

    return () => {
        history.pushState = originalPushState;
        window.removeEventListener('popstate', handlePopState);
        handleStop();
    };
  }, [pathname]);

  // This second effect is to ensure the loader is turned off after the new page content has been rendered.
  useEffect(() => {
    setIsNavigating(false);
  }, [pathname]);


  const isPublicRoute = publicRoutes.includes(pathname);

  if (authLoading || (!user && !isPublicRoute)) {
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
        <motion.div key={pathname}>
            <AnimatePresence>
                {isNavigating && <FullPageLoader />}
            </AnimatePresence>
            
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
            >
                {children}
            </motion.div>
        </motion.div>
    </AnimatePresence>
  );
};
