
'use client';
import AppSidebar from '@/components/app-sidebar';
import { SidebarProvider } from '@/components/ui/sidebar';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import StatisticsLoading from '../statistics/loading';


export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
    const { user, loading, isAdmin } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading) {
            if(!user) {
                 router.push('/login');
            } else if (!isAdmin) {
                router.push('/dashboard');
            }
        }
    }, [user, loading, isAdmin, router]);

    if (loading || !user || !isAdmin) {
        return <StatisticsLoading />;
    }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen">
        <AppSidebar />
        <main className="flex-1 h-full pb-20 md:pb-0 md:ml-64">
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
