
'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { LayoutDashboard, Medal, BarChart4, User, LogOut, Feather, Menu, Shield, Trophy, BookCopy } from 'lucide-react';
import { ThemeSwitcher } from './theme-switcher';
import { useAuth } from '@/hooks/use-auth.tsx';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';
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
} from "@/components/ui/alert-dialog";


const mainNavLinks = [
    { href: 'dashboard', label: 'Boshqaruv', icon: LayoutDashboard },
    { href: 'chapters', label: "Bo'limlar", icon: BookCopy },
    { href: 'training', label: "Mashg'ulot", icon: Medal },
    { href: 'statistics', label: 'Statistika', icon: BarChart4 },
    { href: 'achievements', label: 'Yutuqlar', icon: Trophy },
    { href: 'profile', label: 'Profil', icon: User },
];

const adminNavLink = { href: 'admin', label: 'Admin Paneli', icon: Shield };

function DesktopSidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user, logout, isAdmin } = useAuth();
  const router = useRouter();
  
  const currentTab = searchParams.get('tab') || 'dashboard';

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  const getIsActive = (href: string) => {
    if (!pathname.startsWith('/new')) return false;
    return currentTab === href;
  }
  
  return (
    <aside className="hidden md:flex flex-col w-64 border-r bg-card/50 backdrop-blur-lg fixed top-0 left-0 h-full">
      <div className="p-4 border-b">
         <Link href={user ? "/new" : "/"} className="flex items-center gap-2 text-foreground hover:text-primary transition-colors">
            <Feather className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold font-cursive">HusniXat</h1>
        </Link>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {mainNavLinks.map(item => (
          <Button
            key={item.href}
            variant={getIsActive(item.href) ? 'secondary' : 'ghost'}
            className="w-full justify-start text-base py-6"
            asChild
          >
            <Link href={`/new?tab=${item.href}`}>
              <item.icon className="mr-3 h-5 w-5" />
              {item.label}
            </Link>
          </Button>
        ))}
        
        {isAdmin && (
             <Button
                variant={getIsActive(adminNavLink.href) ? 'secondary' : 'ghost'}
                className="w-full justify-start text-base py-6"
                asChild
            >
                <Link href={`/new?tab=${adminNavLink.href}`}>
                    <adminNavLink.icon className="mr-3 h-5 w-5" />
                    {adminNavLink.label}
                </Link>
            </Button>
        )}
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
    const searchParams = useSearchParams();
    const { isAdmin } = useAuth();
    
    const allMenuItems = isAdmin ? [...mainNavLinks, adminNavLink] : mainNavLinks;
    const currentTab = searchParams.get('tab') || 'dashboard';

    const getIsActive = (href: string) => {
        if (!pathname.startsWith('/new')) return false;
        return currentTab === href;
    }
    
    return (
         <div className="fixed bottom-0 left-0 z-50 w-full h-16 bg-card/80 border-t border-border backdrop-blur-lg md:hidden">
            <div className={cn("grid h-full max-w-lg mx-auto font-medium", `grid-cols-${allMenuItems.length}`)}>
                {allMenuItems.map(item => (
                    <Link 
                        key={item.label}
                        href={`/new?tab=${item.href}`}
                        className={cn(
                            "inline-flex flex-col items-center justify-center px-2 hover:bg-primary/20 group transition-colors",
                            getIsActive(item.href) ? "text-primary" : "text-muted-foreground"
                        )}
                    >
                        <item.icon className="w-6 h-6 mb-1"/>
                        <span className="text-xs">{item.label}</span>
                    </Link>
                ))}
            </div>
        </div>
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
