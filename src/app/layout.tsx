
import type { Metadata } from 'next';
import { Inter, Dancing_Script } from 'next/font/google';
import { Toaster } from "@/components/ui/toaster";
import './globals.css';
import { ThemeProvider } from '@/components/theme-provider';
import { AuthProvider } from '@/hooks/use-auth.tsx';
import { AppProvider } from '@/components/app-provider';
import { SkyBackground } from '@/components/sky-background';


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
      <body className="dark:dark-sky-background">
         <div className="dark:block hidden">
            <div className="stars"></div>
            <div className="stars2"></div>
            <div className="stars3"></div>
            <div className="shooting-star"></div>
            <div className="shooting-star"></div>
            <div className="shooting-star"></div>
            <div className="shooting-star"></div>
            <div className="shooting-star"></div>
        </div>
        <AuthProvider>
          <AppProvider>
            <ThemeProvider
              attribute="class"
              defaultTheme="light"
              enableSystem
              disableTransitionOnChange
            >
              <SkyBackground />
              {children}
            </ThemeProvider>
          </AppProvider>
        </AuthProvider>
        <Toaster />
      </body>
    </html>
  );
}

    