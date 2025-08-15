
'use client';

import { useState } from 'react';
import { UserList } from '@/components/user-list';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import DashboardPage from '../dashboard/page';
import { AdminStats } from '@/components/admin-stats';

export default function AdminPage() {
    return (
        <div className="container mx-auto p-4 md:p-8">
            <header className="mb-8">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground">Admin Paneli</h1>
                <p className="text-muted-foreground mt-2 text-lg">Platforma boshqaruvi va statistikasi</p>
            </header>

            <Tabs defaultValue="stats" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="stats">Statistika</TabsTrigger>
                    <TabsTrigger value="users">Foydalanuvchilar</TabsTrigger>
                </TabsList>
                <TabsContent value="stats">
                    <AdminStats />
                </TabsContent>
                <TabsContent value="users">
                    <UserList />
                </TabsContent>
            </Tabs>
        </div>
    );
}
