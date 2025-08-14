'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, PencilRuler, Medal, User, BarChart4, LogOut, Settings } from 'lucide-react';

import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
  SidebarContent,
  SidebarFooter,
  SidebarSeparator,
  useSidebar,
  SidebarProvider
} from '@/components/ui/sidebar';
import { useGameState } from '@/hooks/use-game-state';
import { ThemeSwitcher } from './theme-switcher';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';


export default function AppSidebar() {
  const pathname = usePathname();
  const { currentLevelId } = useGameState();
  const router = useRouter();
  const { toast } = useToast();

  const menuItems = [
      { href: '/dashboard', label: 'Boshqaruv Paneli', icon: LayoutDashboard },
      { href: `/levels/${currentLevelId}`, label: "Mashg'ulot", icon: Medal },
      { href: '/statistics', label: 'Statistika', icon: BarChart4 },
      { href: '/profile', label: 'Profil', icon: User },
  ];

  const handleLogout = async () => {
    try {
        await signOut(auth);
        toast({ title: "Muvaffaqiyatli", description: "Tizimdan chiqdingiz." });
        router.push('/');
    } catch (error) {
        toast({ title: "Xatolik", description: "Tizimdan chiqishda xatolik yuz berdi.", variant: 'destructive' });
    }
  }

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2 p-2">
            <PencilRuler className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold">XusniXat</h1>
        </div>
        <SidebarTrigger />
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
            {menuItems.map(item => (
                 <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                        asChild
                        isActive={pathname === item.href}
                        tooltip={{ children: item.label }}
                    >
                        <Link href={item.href}>
                        <item.icon />
                        <span>{item.label}</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            ))}
        </SidebarMenu>
      </SidebarContent>
       <SidebarFooter>
        <SidebarSeparator />
        <SidebarMenu>
          <SidebarMenuItem>
             <SidebarMenuButton
              tooltip={{ children: "Sozlamalar" }}
             >
                <Settings />
                <span>Sozlamalar</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
             <SidebarMenuButton
                onClick={handleLogout}
                tooltip={{ children: "Chiqish" }}
             >
                <LogOut />
                <span>Chiqish</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
           <SidebarMenuItem>
                <ThemeSwitcher />
            </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}


export { SidebarProvider };
