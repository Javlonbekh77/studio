
'use client';

import { useAuth } from '@/hooks/use-auth';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect } from 'react';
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

  useEffect(() => {
    if (authLoading) {
      return;
    }
    
    const isPublic = publicRoutes.includes(pathname);
    
    if (user && isPublic && pathname !== '/') {
      router.push('/new');
    } 
    else if (!user && !isPublic) {
      router.push('/login');
    } else if (user && pathname === '/dashboard') { // Redirect from old dashboard
      router.push('/new');
    }

  }, [authLoading, user, pathname, router]);

  const isPublicRoute = publicRoutes.includes(pathname);
  
  // Show a full-page loader only during the initial auth check on private routes.
  // This prevents flashing the login page before redirecting to the dashboard.
  if (authLoading && !user && !isPublicRoute) {
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
        <motion.div key={pathname}>
            {children}
            <motion.div
                className="fixed top-0 left-0 w-full h-1 bg-primary z-[200]"
                initial={{ x: "-100%" }}
                animate={{ x: "0%" }}
                exit={{ x: "100%"}}
                transition={{ duration: 0.5, ease: 'easeInOut' }}
            />
        </motion.div>
    </AnimatePresence>
  );
};
