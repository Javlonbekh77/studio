
'use client';

import { useState } from 'react';
import { UserList } from '@/components/user-list';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import DashboardPage from '../dashboard/page';
import { AdminStats } from '@/components/admin-stats';
import { chapters } from '@/lib/chapters';
import { Certificate } from '@/components/certificate';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

export default function AdminPage() {
    return (
        <div className="container mx-auto p-4 md:p-8">
            <header className="mb-8">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground">Admin Paneli</h1>
                <p className="text-muted-foreground mt-2 text-lg">Platforma boshqaruvi va statistikasi</p>
            </header>

            <Tabs defaultValue="stats" className="w-full">
                <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3">
                    <TabsTrigger value="stats">Statistika</TabsTrigger>
                    <TabsTrigger value="users">Foydalanuvchilar</TabsTrigger>
                    <TabsTrigger value="certificates" className="hidden sm:inline-flex">Sertifikatlar</TabsTrigger>
                </TabsList>
                <TabsContent value="stats">
                    <AdminStats />
                </TabsContent>
                <TabsContent value="users">
                    <UserList />
                </TabsContent>
                 <TabsContent value="certificates">
                    <Card>
                        <CardHeader>
                            <CardTitle>Namunaviy Sertifikatlar</CardTitle>
                            <CardDescription>Har bir bo'lim uchun sertifikat namunalari.</CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-8 grid-cols-1 lg:grid-cols-2">
                             {chapters.map(chapter => (
                                <div key={chapter.id}>
                                    <Certificate 
                                        studentName="Namuna Foydalanuvchi"
                                        chapterTitle={chapter.title}
                                        date={new Date()}
                                    />
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
