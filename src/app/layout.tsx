import type { Metadata } from 'next';
import { Inter, Dancing_Script } from 'next/font/google';
import { Toaster } from "@/components/ui/toaster";
import { SidebarProvider } from '@/components/ui/sidebar';
import AppSidebar from '@/components/app-sidebar';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const dancingScript = Dancing_Script({
  subsets: ['latin'],
  variable: '--font-cursive',
  weight: '400',
});


export const metadata: Metadata = {
  title: 'XusniXat',
  description: 'Practice your calligraphy with AI-powered feedback.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`light ${inter.variable} ${dancingScript.variable}`}>
      <body>
        <SidebarProvider>
          <AppSidebar />
          <main className="flex-1">
             {children}
          </main>
        </SidebarProvider>
        <Toaster />
      </body>
    </html>
  );
}
