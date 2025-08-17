
'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { LayoutDashboard, Medal, BarChart4, User, LogOut, Feather, Menu, Shield, Trophy, Loader2, Layers, ChevronDown } from 'lucide-react';
import { useGameState } from '@/hooks/use-game-state';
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
} from "@/components/ui/alert-dialog"
import { useState, useEffect } from 'react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';


const topLevelItems = [
    { href: '/dashboard', label: 'Boshqaruv', icon: LayoutDashboard },
    { href: `/levels/`, label: "Mashg'ulot", icon: Medal },
    { href: '/statistics', label: 'Statistika', icon: BarChart4 },
    { href: '/achievements', label: 'Yutuqlar', icon: Trophy },
    { href: '/profile', label: 'Profil', icon: User },
];

const newPageSubItems = [
    { href: '/new?tab=dashboard', label: 'Boshqaruv' },
    { href: '/new?tab=training', label: "Mashg'ulot" },
    { href: '/new?tab=statistics', label: 'Statistika' },
    { href: '/new?tab=achievements', label: 'Yutuqlar' },
    { href: '/new?tab=profile', label: 'Profil' },
]

function DesktopSidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { currentLevelId } = useGameState();
  const { user, logout, isAdmin } = useAuth();
  const router = useRouter();
  const [loadingAdmin, setLoadingAdmin] = useState(false);
  const [isNewPageMenuOpen, setIsNewPageMenuOpen] = useState(pathname.startsWith('/new'));


  useEffect(() => {
    if (pathname === '/admin' && loadingAdmin) {
      setLoadingAdmin(false);
    }
  }, [pathname, loadingAdmin]);
  
   useEffect(() => {
    setIsNewPageMenuOpen(pathname.startsWith('/new'));
  }, [pathname]);

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  const getHref = (href: string) => {
    if (href.startsWith('/levels/')) {
      return `/levels/${currentLevelId || 'level-1-task-1'}`;
    }
    return href;
  };
  
  return (
    <aside className="hidden md:flex flex-col w-64 border-r bg-card/50 backdrop-blur-lg fixed top-0 left-0 h-full">
      <div className="p-4 border-b">
         <Link href={user ? "/dashboard" : "/"} className="flex items-center gap-2 text-foreground hover:text-primary transition-colors">
            <Feather className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold font-cursive">HusniXat</h1>
        </Link>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {topLevelItems.map(item => (
          <Button
            key={item.href + item.label}
            variant={pathname.startsWith(item.href) && !['/profile', '/new', '/dashboard', '/admin'].includes(item.href) || (pathname === item.href) ? 'secondary' : 'ghost'}
            className="w-full justify-start text-base py-6"
            asChild
          >
            <Link href={getHref(item.href)}>
              <item.icon className="mr-3 h-5 w-5" />
              {item.label}
            </Link>
          </Button>
        ))}

        <Collapsible open={isNewPageMenuOpen} onOpenChange={setIsNewPageMenuOpen} className="space-y-2">
            <CollapsibleTrigger asChild>
                <Button
                    variant={pathname.startsWith('/new') ? 'secondary' : 'ghost'}
                    className="w-full justify-start text-base py-6"
                    onClick={(e) => {
                        if (!pathname.startsWith('/new')) {
                           e.preventDefault();
                           router.push('/new');
                        } else {
                           setIsNewPageMenuOpen(prev => !prev);
                        }
                    }}
                >
                    <Layers className="mr-3 h-5 w-5" />
                    Yangi Sahifa
                    <ChevronDown className={cn("ml-auto h-5 w-5 transition-transform", isNewPageMenuOpen && "rotate-180")} />
                </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-2 pl-4 border-l-2 border-primary/20 ml-6">
                {newPageSubItems.map(item => (
                     <Button
                        key={item.href}
                        variant={pathname.startsWith(item.href) || (pathname === '/new' && item.href.endsWith(searchParams.get('tab') || 'dashboard')) ? 'secondary' : 'ghost'}
                        className="w-full justify-start text-base"
                        asChild
                    >
                        <Link href={item.href}>
                             {item.label}
                        </Link>
                    </Button>
                ))}
                 {isAdmin && (
                     <Button
                        key={'/new?tab=admin'}
                        variant={pathname === '/new' && searchParams.get('tab') === 'admin' ? 'secondary' : 'ghost'}
                        className="w-full justify-start text-base"
                        asChild
                    >
                        <Link href={'/new?tab=admin'}>
                             Admin Paneli
                        </Link>
                    </Button>
                )}
            </CollapsibleContent>
        </Collapsible>
        

        {isAdmin && (
             <Button
                variant={pathname.startsWith('/admin') ? 'secondary' : 'ghost'}
                className="w-full justify-start text-base py-6"
                asChild
                onClick={() => setLoadingAdmin(true)}
                disabled={loadingAdmin}
            >
                <Link href={'/admin'}>
                {loadingAdmin ? (
                    <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                ) : (
                    <Shield className="mr-3 h-5 w-5" />
                )}
                {loadingAdmin ? 'Yuklanmoqda...' : 'Admin Paneli'}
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
    const { currentLevelId } = useGameState();
    const { isAdmin } = useAuth();
    
    const menuItems = [
        ...topLevelItems,
        { href: '/new', label: 'Yangi', icon: Layers },
        { href: '/admin', label: 'Admin', icon: Shield, admin: true },
    ]
    const filteredMenuItems = menuItems.filter(item => !(item as any).admin || isAdmin);
    const gridColsClass = `grid-cols-${filteredMenuItems.length}`;


     const getHref = (href: string) => {
        if (href.startsWith('/levels/')) {
            return `/levels/${currentLevelId || 'level-1-task-1'}`;
        }
        return href;
    };
    
    return (
         <div className="fixed bottom-0 left-0 z-50 w-full h-16 bg-card/80 border-t border-border backdrop-blur-lg md:hidden">
            <div className={cn("grid h-full max-w-lg mx-auto font-medium", gridColsClass)}>
                {filteredMenuItems.map(item => (
                    <Link 
                        key={item.label}
                        href={getHref(item.href)} 
                        className={cn(
                            "inline-flex flex-col items-center justify-center px-2 hover:bg-primary/20 group transition-colors",
                            (pathname.startsWith(item.href) && !['/profile', '/new', '/dashboard', '/admin'].includes(item.href) ) || (pathname === item.href)
                            ? "text-primary" 
                            : "text-muted-foreground"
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
