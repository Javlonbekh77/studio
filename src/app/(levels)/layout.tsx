'use client';
import AppSidebar from '@/components/app-sidebar';

export default function LevelsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
       <AppSidebar />
       <main className="flex-1 pl-0 md:pl-12 lg:pl-0">
          {children}
       </main>
    </div>
  );
}
