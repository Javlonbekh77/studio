
'use client';

import DashboardPage from "../dashboard/page";
import StatisticsPage from "../statistics/page";
import AchievementsPage from "../achievements/page";
import ProfilePage from "../profile/page";
import AdminPage from "../admin/page";
import { useAuth } from "@/hooks/use-auth";
import { Separator } from "@/components/ui/separator";
import { useGameState } from "@/hooks/use-game-state";
import { LevelView } from "@/components/level-view";

export default function NewPage() {
    const { isAdmin } = useAuth();
    const { currentLevelId } = useGameState();

    return (
        <div className="container mx-auto p-4 md:p-8 space-y-8">
            <div id="dashboard">
                <h2 className="text-3xl font-bold mb-4 pt-16 -mt-16">Boshqaruv va Mashg'ulotlar</h2>
                <DashboardPage />
            </div>

            <Separator />
            
            <div id="training">
                 <h2 className="text-3xl font-bold mb-4 pt-16 -mt-16">Mashg'ulot</h2>
                 <div className="flex justify-center">
                    <LevelView levelId={currentLevelId} />
                 </div>
            </div>

            <Separator />

            <div id="statistics">
                <h2 className="text-3xl font-bold mb-4 pt-16 -mt-16">Statistika</h2>
                <StatisticsPage />
            </div>

            <Separator />

            <div id="achievements">
                 <h2 className="text-3xl font-bold mb-4 pt-16 -mt-16">Yutuqlar</h2>
                <AchievementsPage />
            </div>

            <Separator />

            <div id="profile">
                 <h2 className="text-3xl font-bold mb-4 pt-16 -mt-16">Profil</h2>
                <ProfilePage />
            </div>

            {isAdmin && (
                <>
                    <Separator />
                    <div id="admin">
                         <h2 className="text-3xl font-bold mb-4 pt-16 -mt-16">Admin Paneli</h2>
                        <AdminPage />
                    </div>
                </>
            )}
        </div>
    );
}
