
'use client';
import { useAuth } from '@/hooks/use-auth';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useState, startTransition, useLayoutEffect } from 'react';
import { Feather, Loader2 } from 'lucide-react';


const publicRoutes = ['/', '/login', '/signup'];

const FullPageLoader = () => {
    return (
         <div className="flex min-h-screen items-center justify-center bg-background">
             <div className="flex flex-col justify-center items-center text-foreground transition-colors space-y-4">
                <div className="relative">
                    <Feather className="w-16 h-16 text-primary" />
                    <Loader2 className="w-20 h-20 text-primary/50 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-spin" />
                </div>
                <h1 className="text-5xl font-bold font-cursive">HusniXat</h1>
                <p className='text-lg text-muted-foreground animate-pulse'>Yuklanmoqda...</p>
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

    return () => {
      router.push = originalPush;
      router.replace = originalReplace;
    };
  }, [pathname, router]);

  useEffect(() => {
     setIsNavigating(false);

    if (!authLoading) {
      setIsInitialLoad(false);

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
  
  if (!user && !isPublicRoute) {
     return <FullPageLoader />;
  }

  if (user && isPublicRoute && pathname !== '/') {
      return <FullPageLoader />;
  }

  return <>{children}</>;
};
