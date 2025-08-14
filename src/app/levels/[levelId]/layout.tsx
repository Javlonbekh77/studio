
'use client';
import AppSidebar, { SidebarProvider } from '@/components/app-sidebar';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import LevelLoading from './loading';
import { SidebarTrigger } from '@/components/ui/sidebar';

export default function LevelsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        }
    }, [user, loading, router]);

    if (loading || !user) {
        return <LevelLoading />;
    }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen">
        <AppSidebar />
        <main className="flex-1 h-full flex flex-col items-center justify-center bg-background p-4 sm:p-6 md:p-8">
          <div className="absolute top-4 left-4">
            <SidebarTrigger className="md:hidden" />
          </div>
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
