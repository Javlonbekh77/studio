
'use client';
import AppSidebar, { SidebarProvider } from '@/components/app-sidebar';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import ProfileLoading from './loading';
import { SidebarTrigger } from '@/components/ui/sidebar';

export default function ProfileLayout({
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
        return <ProfileLoading />;
    }
  return (
    <SidebarProvider>
      <div className="flex min-h-screen">
        <AppSidebar />
        <main className="flex-1 h-full">
            <div className="p-4 md:hidden">
                 <SidebarTrigger />
            </div>
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
