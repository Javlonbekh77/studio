
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Medal, BarChart4, User, Settings, LogOut, Feather, Menu } from 'lucide-react';
import { useGameState } from '@/hooks/use-game-state';
import { ThemeSwitcher } from './theme-switcher';
import { useAuth } from '@/hooks/use-auth.tsx';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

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
    router.push('/');
  };

  const getHref = (href: string) => {
    if (href.startsWith('/levels/')) {
      return `/levels/${currentLevelId || 'level-1'}`;
    }
    return href;
  };
  
  return (
    <aside className="hidden md:flex flex-col w-64 border-r bg-background fixed top-0 left-0 h-full">
      <div className="p-4 border-b">
         <Link href="/dashboard" className="flex items-center gap-2 text-foreground hover:text-primary transition-colors">
            <Feather className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold font-cursive">HusniXat</h1>
        </Link>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map(item => (
          <Button
            key={item.href}
            variant={pathname.startsWith(item.href) && item.href !== '/' ? 'secondary' : 'ghost'}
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
         <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button variant="ghost" className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-500/10">
                    <LogOut className="mr-2 h-5 w-5" />
                    Chiqish
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                <AlertDialogTitle>Rostan ham chiqmoqchimisiz?</AlertDialogTitle>
                <AlertDialogDescription>
                    Bu amal sizni hisobingizdan chiqaradi va qayta kirishingiz kerak bo'ladi.
                </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                <AlertDialogCancel>Bekor qilish</AlertDialogCancel>
                <AlertDialogAction onClick={handleLogout} className="bg-destructive hover:bg-destructive/90">
                    Ha, chiqish
                </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
      </div>
    </aside>
  );
}

function MobileNav() {
    const pathname = usePathname();
    const { currentLevelId } = useGameState();

     const getHref = (href: string) => {
        if (href.startsWith('/levels/')) {
            return `/levels/${currentLevelId || 'level-1'}`;
        }
        return href;
    };

    return (
        <header className="md:hidden sticky top-0 z-40 w-full border-b bg-background">
            <div className="container flex h-16 items-center justify-between">
                <Link href="/dashboard" className="flex items-center gap-2 text-foreground hover:text-primary transition-colors">
                    <Feather className="w-7 h-7 text-primary" />
                    <span className="text-2xl font-bold font-cursive">HusniXat</span>
                </Link>
                <Sheet>
                    <SheetTrigger asChild>
                        <Button variant="outline" size="icon">
                            <Menu className="h-6 w-6" />
                            <span className="sr-only">Menyuni ochish</span>
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left">
                        <nav className="grid gap-6 text-lg font-medium mt-8">
                        {menuItems.map(item => (
                          <Link 
                            key={item.href} 
                            href={getHref(item.href)} 
                            className={cn(
                                "flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground",
                                pathname.startsWith(item.href) && item.href !== '/' && "text-foreground"
                            )}
                          >
                            <item.icon className="h-5 w-5" />
                            {item.label}
                          </Link>
                        ))}
                        </nav>
                    </SheetContent>
                </Sheet>
            </div>
        </header>
    );
}

export default function AppSidebar() {
  const isMobile = useIsMobile();
  const { user } = useAuth();
  
  if (!user) {
    return null;
  }

  return isMobile ? <MobileNav /> : <DesktopSidebar />;
}
