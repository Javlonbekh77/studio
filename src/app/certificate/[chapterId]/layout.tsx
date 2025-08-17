
'use client';
import AppSidebar from '@/components/app-sidebar';

export default function CertificateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
      <div className="flex min-h-screen">
        <AppSidebar />
        <main className="flex-1 h-full flex flex-col items-center justify-center bg-background p-4 sm:p-6 md:p-8 pb-20 md:pb-8 md:ml-64">
          {children}
        </main>
      </div>
  );
}
