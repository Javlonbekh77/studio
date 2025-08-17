
'use client';

import DashboardPage from "../dashboard/page";
import StatisticsPage from "../statistics/page";
import AchievementsPage from "../achievements/page";
import ProfilePage from "../profile/page";
import AdminPage from "../admin/page";
import { useAuth } from "@/hooks/use-auth";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewPage() {
    const { isAdmin } = useAuth();

    return (
        <div className="container mx-auto p-4 md:p-8 space-y-8">
            <div>
                <h2 className="text-3xl font-bold mb-4">Boshqaruv Paneli</h2>
                <DashboardPage />
            </div>

            <Separator />

            <div>
                <h2 className="text-3xl font-bold mb-4">Statistika</h2>
                <StatisticsPage />
            </div>

            <Separator />

            <div>
                 <h2 className="text-3xl font-bold mb-4">Yutuqlar</h2>
                <AchievementsPage />
            </div>

            <Separator />

            <div>
                 <h2 className="text-3xl font-bold mb-4">Profil</h2>
                <ProfilePage />
            </div>

            {isAdmin && (
                <>
                    <Separator />
                    <div>
                         <h2 className="text-3xl font-bold mb-4">Admin Paneli</h2>
                        <AdminPage />
                    </div>
                </>
            )}
        </div>
    );
}
