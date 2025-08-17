
'use client';
import AppSidebar from '@/components/app-sidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <main className="flex-1 h-full pb-20 md:pb-0 md:ml-64 bg-background/30 backdrop-blur-md">
        {children}
      </main>
    </div>
  );
}
