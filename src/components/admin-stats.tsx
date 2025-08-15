
'use client';

import { useState, useEffect, useMemo } from 'react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from '@/components/ui/skeleton';
import { Users, FileText, BarChart, Trophy, Smile } from "lucide-react";
import { UserData } from '@/hooks/use-auth';
import { Bar, BarChart as RechartsBarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"
import { chapters, LEVEL_PASS_THRESHOLD } from '@/lib/chapters';


interface UserWithState extends UserData {
    id: string;
    gameState?: any;
}

const getChapterProgressFromState = (chapterId: string, state: any): number => {
    if (!state?.taskScores) return 0;

    const chapter = chapters.find(c => c.id === chapterId);
    if (!chapter) return 0;
    
    const allTasks = chapter.levels.flatMap(l => l.tasks.map(t => ({...t, levelId: l.id})));
    if (allTasks.length === 0) return 100;

    const passedTasksCount = allTasks.filter(task => {
        const score = state.taskScores[`${task.levelId}-${task.id}`] || 0;
        return score >= LEVEL_PASS_THRESHOLD;
    }).length;

    return (passedTasksCount / allTasks.length) * 100;
}

export function AdminStats() {
    const [users, setUsers] = useState<UserWithState[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const q = query(collection(db, "users"));
        
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const usersData: UserWithState[] = [];
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                if (data.phone !== '771033686') { // Filter out admin
                    const rawState = localStorage.getItem(`xusnixat-game-storage-${data.uid}`);
                    let gameState;
                    if(rawState) {
                        try {
                           gameState = JSON.parse(rawState)?.state;
                        } catch (e) {
                           console.error("Could not parse game state for user", data.uid);
                        }
                    }
                    usersData.push({ id: doc.id, ...data, gameState } as UserWithState);
                }
            });
            setUsers(usersData);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching users: ", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const stats = useMemo(() => {
        if (users.length === 0) {
            return {
                totalUsers: 0,
                avgAge: 0,
                totalCerts: 0,
                chapterProgressData: [],
            };
        }

        const totalUsers = users.length;
        const avgAge = users.reduce((acc, user) => acc + (user.age || 0), 0) / totalUsers;
        const totalCerts = users.reduce((acc, user) => acc + (user.gameState?.earnedCertificates?.length || 0), 0);
        
        const chapterProgressData = chapters.map(chapter => {
            let totalProgressSum = 0;
            let usersWithState = 0;
            users.forEach(user => {
                if (user.gameState) {
                    totalProgressSum += getChapterProgressFromState(chapter.id, user.gameState);
                    usersWithState++;
                }
            });
            const averageProgress = usersWithState > 0 ? totalProgressSum / usersWithState : 0;
            return {
                name: chapter.title.replace("Bo'lim", "").trim(),
                "O'rtacha o'zlashtirish": Math.round(averageProgress)
            }
        });


        return {
            totalUsers,
            avgAge: Math.round(avgAge),
            totalCerts,
            chapterProgressData
        };
    }, [users]);


    if (loading) {
        return (
             <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
                <Skeleton className="h-80 md:col-span-2 lg:col-span-3" />
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Jami Foydalanuvchilar</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalUsers}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">O'rtacha Yosh</CardTitle>
                        <Smile className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.avgAge}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Jami Sertifikatlar</CardTitle>
                        <Trophy className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.totalCerts}</div>
                    </CardContent>
                </Card>
            </div>
            <Card>
                 <CardHeader>
                    <CardTitle>Bo'limlar bo'yicha umumiy o'zlashtirish</CardTitle>
                 </CardHeader>
                 <CardContent>
                    <ResponsiveContainer width="100%" height={350}>
                        <RechartsBarChart data={stats.chapterProgressData}>
                            <XAxis
                                dataKey="name"
                                stroke="#888888"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                stroke="#888888"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                                unit="%"
                                domain={[0, 100]}
                            />
                            <Tooltip />
                            <Bar dataKey="O'rtacha o'zlashtirish" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                        </RechartsBarChart>
                    </ResponsiveContainer>
                 </CardContent>
            </Card>
        </div>
    );
}
