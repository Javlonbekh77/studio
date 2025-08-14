
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, PencilRuler, Medal, User, BarChart4, LogOut, Settings } from 'lucide-react';
import { SidebarProvider as RootSidebarProvider, useSidebar } from '@/components/ui/sidebar';
import { useGameState } from '@/hooks/use-game-state';
import { ThemeSwitcher } from './theme-switcher';
import { useAuth } from '@/hooks/use-auth.tsx';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';

export const SidebarProvider = RootSidebarProvider;

const menuItems = [
    { href: '/dashboard', label: 'Boshqaruv', icon: LayoutDashboard },
    { href: `/levels/level-1`, label: "Mashg'ulot", icon: Medal },
    { href: '/statistics', label: 'Statistika', icon: BarChart4 },
    { href: '/profile', label: 'Profil', icon: User },
];


function DesktopSidebar() {
  const pathname = usePathname();
  const { currentLevelId } = useGameState();
  const { logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const getHref = (href: string) => {
    if (href.startsWith('/levels/')) {
      return `/levels/${currentLevelId}`;
    }
    return href;
  };
  
  return (
    <aside className="hidden md:flex flex-col w-64 border-r bg-background fixed top-0 left-0 h-full">
      <div className="p-4 border-b">
         <Link href="/" className="flex items-center gap-2 text-foreground hover:text-primary transition-colors">
            <PencilRuler className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold">HusniXat</h1>
        </Link>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map(item => (
          <Button
            key={item.href}
            variant={pathname === getHref(item.href) ? 'secondary' : 'ghost'}
            className="w-full justify-start"
            asChild
          >
            <Link href={getHref(item.href)}>
              <item.icon className="mr-2 h-5 w-5" />
              {item.label}
            </Link>
          </Button>
        ))}
      </nav>
      <div className="p-4 border-t space-y-2">
         <ThemeSwitcher />
         <Button variant="ghost" className="w-full justify-start">
          <Settings className="mr-2 h-5 w-5" />
          Sozlamalar
        </Button>
        <Button variant="ghost" className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-500/10" onClick={handleLogout}>
          <LogOut className="mr-2 h-5 w-5" />
          Chiqish
        </Button>
      </div>
    </aside>
  );
}

function MobileBottomNav() {
    const pathname = usePathname();
    const { currentLevelId } = useGameState();

     const getHref = (href: string) => {
        if (href.startsWith('/levels/')) {
            return `/levels/${currentLevelId}`;
        }
        return href;
    };

    return (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-background border-t shadow-t-lg z-50">
            <div className="flex justify-around items-center h-16">
                 {menuItems.map(item => {
                    const isActive = pathname === getHref(item.href);
                    return (
                        <Link key={item.href} href={getHref(item.href)} className={cn(
                            "flex flex-col items-center justify-center gap-1 w-full h-full text-muted-foreground transition-colors",
                            isActive ? "text-primary" : "hover:text-primary/80"
                        )}>
                            <item.icon className="h-6 w-6"/>
                            <span className="text-xs font-medium">{item.label}</span>
                        </Link>
                    )
                 })}
            </div>
        </nav>
    );
}

export default function AppSidebar() {
  const isMobile = useIsMobile();

  return (
    <>
      <div className="hidden md:block w-64 flex-shrink-0">
        <DesktopSidebar />
      </div>
      {isMobile && <MobileBottomNav />}
    </>
  );
}

// Keep SidebarTrigger for any potential future use if design changes back.
export { SidebarTrigger } from '@/components/ui/sidebar';
