
'use client';
import AppSidebar from '@/components/app-sidebar';
import { SidebarProvider } from '@/components/ui/sidebar';
import DashboardLoading from './loading';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  // AppProvider already handles redirects, but this is a secondary check.
  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  // AppProvider shows a full-page loader, so this can be simplified.
  if (loading || !user) {
    return <DashboardLoading />;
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
