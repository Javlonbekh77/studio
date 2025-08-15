
'use client';
import AppSidebar from '@/components/app-sidebar';
import { SidebarProvider } from '@/components/ui/sidebar';
import AchievementsLoading from './loading';


export default function AchievementsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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

