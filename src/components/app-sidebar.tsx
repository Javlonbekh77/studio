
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
import { useAuth } from '@/hooks/use-auth.tsx';


export default function AppSidebar() {
  const pathname = usePathname();
  const { currentLevelId } = useGameState();
  const router = useRouter();
  const { logout } = useAuth();
  const { setOpenMobile, state } = useSidebar();

  const handleLinkClick = (href: string) => {
    router.push(href);
    setOpenMobile(false);
  }

  const menuItems = [
      { href: '/dashboard', label: 'Boshqaruv Paneli', icon: LayoutDashboard },
      { href: `/levels/${currentLevelId}`, label: "Mashg'ulot", icon: Medal },
      { href: '/statistics', label: 'Statistika', icon: BarChart4 },
      { href: '/profile', label: 'Profil', icon: User },
  ];

  const handleLogout = async () => {
    await logout();
    router.push('/login');
    setOpenMobile(false);
  }

  return (
    <Sidebar>
        <SidebarHeader>
            <div className="flex items-center gap-2 p-2">
                <PencilRuler className="w-8 h-8 text-primary" />
                <h1 className="text-2xl font-bold group-data-[state=collapsed]/sidebar:hidden">HusniXat</h1>
            </div>
            <div className="md:hidden">
                {/* This trigger is only for mobile */}
                <SidebarTrigger />
            </div>
        </SidebarHeader>
        <SidebarContent>
            <SidebarMenu>
                {menuItems.map(item => (
                    <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton
                            onClick={() => handleLinkClick(item.href)}
                            isActive={pathname === item.href}
                            tooltip={{ children: item.label, side: 'right', align: 'center' }}
                        >
                            <item.icon />
                            <span>{item.label}</span>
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
                tooltip={{ children: "Sozlamalar", side: 'right', align: 'center' }}
                >
                    <Settings />
                    <span>Sozlamalar</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <SidebarMenuButton
                    onClick={handleLogout}
                    tooltip={{ children: "Chiqish", side: 'right', align: 'center' }}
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


export { SidebarProvider, SidebarTrigger };
