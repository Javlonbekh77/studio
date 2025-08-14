'use client';
import AppSidebar, { SidebarProvider } from '@/components/app-sidebar';

export default function LevelsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen">
        <AppSidebar />
        <main className="flex-1 h-full flex flex-col items-center justify-center bg-background p-4 sm:p-6 md:p-8">
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
