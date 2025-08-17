
import type { Metadata } from 'next';
import { Inter, Dancing_Script } from 'next/font/google';
import { Toaster } from "@/components/ui/toaster";
import './globals.css';
import { ThemeProvider } from '@/components/theme-provider';
import { AuthProvider } from '@/hooks/use-auth.tsx';
import { AppProvider } from '@/components/app-provider';
import { BackgroundShapes } from '@/components/ui/background-shapes';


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
  title: 'HusniXat',
  description: "Bolalar uchun interaktiv xattotlik platformasi",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="uz" className={`${inter.variable} ${dancingScript.variable}`} suppressHydrationWarning>
      <body className="background-gradient">
        <BackgroundShapes />
        <AuthProvider>
          <AppProvider>
            <ThemeProvider
              attribute="class"
              defaultTheme="light"
              enableSystem
              disableTransitionOnChange
            >
              {children}
            </ThemeProvider>
          </AppProvider>
        </AuthProvider>
        <Toaster />
      </body>
    </html>
  );
}
