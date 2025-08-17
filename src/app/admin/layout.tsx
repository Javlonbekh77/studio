
'use client';
import AppSidebar from '@/components/app-sidebar';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import AdminLoading from './loading';


export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
    const { user, loading, isAdmin } = useAuth();
    const router = useRouter();

    useEffect(() => {
        // Redirect only when loading is finished and user is determined to not be an admin.
        if (!loading && !isAdmin) {
             router.replace('/dashboard');
        }
    }, [loading, isAdmin, router]);

    // Show a loading skeleton or null while verifying, but still render the shell.
    const renderContent = () => {
        if (loading) {
            return <AdminLoading />;
        }
        if (!isAdmin) {
            // Render loading while redirecting to avoid flashing the content.
            return <AdminLoading />;
        }
        return children;
    };

    return (
      <div className="flex min-h-screen">
        <AppSidebar />
        <main className="flex-1 h-full pb-20 md:pb-0 md:ml-64">
          {renderContent()}
        </main>
      </div>
  );
}
