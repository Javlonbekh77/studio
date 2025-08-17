
'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import DashboardPage from "../dashboard/page";
import StatisticsPage from "../statistics/page";
import AchievementsPage from "../achievements/page";
import ProfilePage from "../profile/page";
import AdminPage from "../admin/page";
import { useAuth } from "@/hooks/use-auth";
import { LevelView } from "@/components/level-view";
import { useGameState } from '@/hooks/use-game-state';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import ChaptersPage from '../chapters/page';

function NewPageComponent() {
    const { isAdmin } = useAuth();
    const { currentLevelId } = useGameState();
    const searchParams = useSearchParams();
    const defaultTab = searchParams.get('tab') || 'dashboard';

    return (
        <div className="container mx-auto p-4 md:p-8">
            <Tabs defaultValue={defaultTab} value={defaultTab} className="w-full">
                <TabsList className="hidden">
                    <TabsTrigger value="dashboard">Boshqaruv</TabsTrigger>
                    <TabsTrigger value="chapters">Bo'limlar</TabsTrigger>
                    <TabsTrigger value="training">Mashg'ulot</TabsTrigger>
                    <TabsTrigger value="statistics">Statistika</TabsTrigger>
                    <TabsTrigger value="achievements">Yutuqlar</TabsTrigger>
                    <TabsTrigger value="profile">Profil</TabsTrigger>
                    {isAdmin && <TabsTrigger value="admin">Admin</TabsTrigger>}
                </TabsList>

                <TabsContent value="dashboard">
                    <DashboardPage />
                </TabsContent>
                <TabsContent value="chapters">
                    <ChaptersPage />
                </TabsContent>
                <TabsContent value="training">
                     <LevelView levelId={currentLevelId} />
                </TabsContent>
                <TabsContent value="statistics">
                    <StatisticsPage />
                </TabsContent>
                <TabsContent value="achievements">
                    <AchievementsPage />
                </TabsContent>
                <TabsContent value="profile">
                    <ProfilePage />
                </TabsContent>
                {isAdmin && (
                    <TabsContent value="admin">
                        <AdminPage />
                    </TabsContent>
                )}
            </Tabs>
        </div>
    );
}


export default function NewPage() {
    return (
        <Suspense fallback={<div>Yuklanmoqda...</div>}>
            <NewPageComponent />
        </Suspense>
    )
}
