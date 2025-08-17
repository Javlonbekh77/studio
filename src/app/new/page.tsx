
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
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl">Boshqaruv Paneli</CardTitle>
                </CardHeader>
                <CardContent>
                    <DashboardPage />
                </CardContent>
            </Card>

            <Separator />

            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl">Statistika</CardTitle>
                </CardHeader>
                <CardContent>
                    <StatisticsPage />
                </CardContent>
            </Card>

            <Separator />

            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl">Yutuqlar</CardTitle>
                </CardHeader>
                <CardContent>
                    <AchievementsPage />
                </CardContent>
            </Card>

            <Separator />

            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl">Profil</CardTitle>
                </CardHeader>
                <CardContent>
                    <ProfilePage />
                </CardContent>
            </Card>

            {isAdmin && (
                <>
                    <Separator />
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-2xl">Admin Paneli</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <AdminPage />
                        </CardContent>
                    </Card>
                </>
            )}
        </div>
    );
}
