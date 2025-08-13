'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, PencilRuler, Medal } from 'lucide-react';

import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { useGameState } from '@/hooks/use-game-state';


export default function AppSidebar() {
  const pathname = usePathname();
  const { currentLevelId } = useGameState();
  const levelPath = `/levels/${currentLevelId}`;

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2 p-2">
            <PencilRuler className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold">XusniXat</h1>
        </div>
        <SidebarTrigger />
      </SidebarHeader>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            asChild
            isActive={pathname === '/dashboard'}
            tooltip={{ children: 'Boshqaruv Paneli' }}
          >
            <Link href="/dashboard">
              <LayoutDashboard />
              <span>Boshqaruv Paneli</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
           <SidebarMenuButton
            asChild
            isActive={pathname === levelPath}
            tooltip={{ children: 'Mashg\'ulot' }}
          >
            <Link href={levelPath}>
              <Medal />
              <span>Mashg'ulot</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </Sidebar>
  );
}
