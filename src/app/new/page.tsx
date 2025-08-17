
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

function NewPageComponent() {
    const { isAdmin } = useAuth();
    const { currentLevelId } = useGameState();
    const searchParams = useSearchParams();
    const defaultTab = searchParams.get('tab') || 'dashboard';

    return (
        <div className="container mx-auto p-4 md:p-8">
            <Tabs defaultValue={defaultTab} className="w-full">
                <TabsList className="grid w-full grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
                    <TabsTrigger value="dashboard">Boshqaruv</TabsTrigger>
                    <TabsTrigger value="training">Mashg'ulot</TabsTrigger>
                    <TabsTrigger value="statistics">Statistika</TabsTrigger>
                    <TabsTrigger value="achievements">Yutuqlar</TabsTrigger>
                    <TabsTrigger value="profile">Profil</TabsTrigger>
                    {isAdmin && <TabsTrigger value="admin">Admin</TabsTrigger>}
                </TabsList>
                
                <TabsContent value="dashboard">
                    <Card className="mt-4">
                        <DashboardPage />
                    </Card>
                </TabsContent>
                <TabsContent value="training">
                     <Card className="mt-4 flex justify-center">
                        <LevelView levelId={currentLevelId} />
                    </Card>
                </TabsContent>
                <TabsContent value="statistics">
                     <Card className="mt-4">
                        <StatisticsPage />
                    </Card>
                </TabsContent>
                <TabsContent value="achievements">
                     <Card className="mt-4">
                        <AchievementsPage />
                    </Card>
                </TabsContent>
                <TabsContent value="profile">
                     <Card className="mt-4">
                        <ProfilePage />
                    </Card>
                </TabsContent>
                {isAdmin && (
                    <TabsContent value="admin">
                         <Card className="mt-4">
                            <AdminPage />
                        </Card>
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
