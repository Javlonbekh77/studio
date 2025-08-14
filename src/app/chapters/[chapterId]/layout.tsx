
'use client';
import AppSidebar from '@/components/app-sidebar';
import { SidebarProvider } from '@/components/ui/sidebar';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import LevelLoading from '@/app/levels/[levelId]/loading';

export default function ChapterLayout({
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
        <main className="flex-1 h-full flex flex-col items-center justify-center bg-background p-4 sm:p-6 md:p-8 pb-20 md:pb-8 md:ml-64">
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}

