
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
  const [isNavigating, setIsNavigating] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // This effect handles the initial authentication check and redirects
  useEffect(() => {
    if (!authLoading) {
      setIsInitialLoad(false);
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
    const handleStop = () => startTransition(() => setIsNavigating(false));

    // We can't use next/navigation's events because they're not available in App Router yet.
    // Instead, we patch the history.pushState method to intercept navigation.
    // This is a common workaround.
    const originalPushState = history.pushState;
    history.pushState = function (...args) {
      const url = args[2];
      // Start navigation only if the URL is different.
      if (url !== window.location.pathname + window.location.search) {
        handleStart();
      }
      originalPushState.apply(this, args);
      // Manually trigger a popstate event to be caught by listeners if needed,
      // though for our case, just setting state is enough.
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
    };
  }, []);

  // This second effect is to ensure the loader is turned off after the new page content has been rendered.
  // We use pathname as the dependency.
  useEffect(() => {
    setIsNavigating(false);
  }, [pathname]);


  const isPublicRoute = publicRoutes.includes(pathname);
  const showLoader = authLoading || isNavigating;

  // The very first load when checking auth
  if (isInitialLoad || (!user && !isPublicRoute && !authLoading)) {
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
                {showLoader && <FullPageLoader />}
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
