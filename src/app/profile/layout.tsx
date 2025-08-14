'use client';
import AppSidebar, { SidebarProvider } from '@/components/app-sidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen">
        <AppSidebar />
        <main className="flex-1 h-full">
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
