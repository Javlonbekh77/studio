
'use client';
import { useAuth } from '@/hooks/use-auth';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useState, startTransition, useLayoutEffect } from 'react';
import { Loader2 } from 'lucide-react';


const publicRoutes = ['/', '/login', '/signup'];

const FullPageLoader = () => {
    return (
         <div className="flex min-h-screen items-center justify-center bg-background">
             <div className="flex flex-col justify-center items-center text-foreground transition-colors space-y-4">
                <Loader2 className="w-16 h-16 text-primary animate-spin" />
                <p className='text-lg text-muted-foreground'>Yuklanmoqda...</p>
            </div>
        </div>
    )
}


export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isNavigating, setIsNavigating] = useState(false);
  
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  const isPublicRoute = publicRoutes.includes(pathname);
  
  useLayoutEffect(() => {
    const originalPush = router.push;
    const originalReplace = router.replace;
    
    // Monkey-patch the router to detect navigation starts
    router.push = (href: string, options?: any) => {
      if (href !== pathname) {
        startTransition(() => {
            setIsNavigating(true);
        });
      }
      originalPush(href, options);
    };
    
    router.replace = (href: string, options?: any) => {
        if (href !== pathname) {
           startTransition(() => {
                setIsNavigating(true);
            });
        }
      originalReplace(href, options);
    };

    // Revert the patch on component unmount
    return () => {
      router.push = originalPush;
      router.replace = originalReplace;
    };
  }, [pathname, router]);

  useEffect(() => {
    // This effect runs when a new page is loaded. We turn off the navigating state.
    setIsNavigating(false);

    if (!authLoading) {
      setIsInitialLoad(false);

      // Route protection logic
      if (user && isPublicRoute && pathname !== '/') {
        router.push('/dashboard');
      } 
      else if (!user && !isPublicRoute) {
        router.push('/login');
      }
    }
  }, [pathname, authLoading, user, isPublicRoute, router]);

  const shouldShowLoader = isInitialLoad || authLoading || isNavigating;
  
  if (shouldShowLoader) {
     return <FullPageLoader />;
  }
  
  // These are additional checks to prevent content flash while redirecting
  if (!user && !isPublicRoute) {
     return <FullPageLoader />;
  }

  if (user && isPublicRoute && pathname !== '/') {
      return <FullPageLoader />;
  }

  return <>{children}</>;
};
