
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useGameState } from "@/hooks/use-game-state";
import { chapters, LEVEL_PASS_THRESHOLD, Task } from "@/lib/chapters";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Check, Star, TrendingUp, X } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

const AnimatedNumber = ({ value }: { value: number }) => {
    const [displayValue, setDisplayValue] = useState(0);

    useEffect(() => {
        let start = 0;
        const end = value;
        if (end === 0) {
            setDisplayValue(0);
            return;
        };

        const duration = 1500;
        const increment = end / (duration / 15);

        const timer = setInterval(() => {
            start += increment;
            if (start >= end) {
                clearInterval(timer);
                start = end;
            }
            setDisplayValue(Math.round(start));
        }, 15);

        return () => clearInterval(timer);
    }, [value]);

    return <>{displayValue}</>;
};

export default function StatisticsPage() {
    const { getChapterProgress, getBestScoreForTask, totalScore } = useGameState();

    const chapterPerformanceData = chapters.map(chapter => ({
        name: chapter.title.replace('Bo\'lim: ', ''),
        score: getChapterProgress(chapter.id),
        passed: getChapterProgress(chapter.id) >= 100,
    }));

    const allTasks: (Task & {levelId: string, chapterId: string})[] = chapters.flatMap(chapter => 
        chapter.levels.flatMap(level => 
            level.tasks.map(task => ({ ...task, levelId: level.id, chapterId: chapter.id }))
        )
    );

    const hardestTasks = allTasks
        .map(task => ({
            name: task.content,
            score: getBestScoreForTask(task.levelId, task.id),
        }))
        .filter(task => task.score > 0 && task.score < LEVEL_PASS_THRESHOLD)
        .sort((a, b) => a.score - b.score)
        .slice(0, 5);

    const bestTasks = allTasks
        .map(task => ({
            name: task.content,
            score: getBestScoreForTask(task.levelId, task.id),
        }))
        .filter(task => task.score >= 95)
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);
        
    const passedCount = chapterPerformanceData.filter(l => l.passed).length;
    const failedCount = chapters.length - passedCount;

    const passRateData = [
        { name: "Yakunlangan", value: passedCount, fill: 'hsl(var(--primary))' },
        { name: "Boshlanmagan/Tugallanmagan", value: failedCount, fill: 'hsl(var(--muted))' },
    ];


    return (
        <div className="container mx-auto p-4 md:p-8">
            <header className="mb-8">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground">Statistika</h1>
                <p className="text-muted-foreground mt-2 text-lg">Yutuqlaringiz tahlili va o'sish dinamikasi.</p>
            </header>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Star className="text-yellow-400" />
                             Umumiy Ball
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-4xl font-bold"><AnimatedNumber value={Math.round(totalScore)} /></p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Check className="text-green-500" />
                            Yakunlangan Bo'limlar
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-4xl font-bold"><AnimatedNumber value={passedCount} /> / {chapters.length}</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="text-blue-500" />
                            O'zlashtirish Foizi
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-4xl font-bold"><AnimatedNumber value={Math.round((passedCount / chapters.length) * 100)} />%</p>
                    </CardContent>
                </Card>
            </div>
            
            <div className="grid gap-6 lg:grid-cols-5 mb-8">
                <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle>Bo'limlar Bo'yicha O'zlashtirish</CardTitle>
                        <CardDescription>Har bir bo'lim uchun umumiy o'zlashtirish foizingiz.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={chapterPerformanceData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" fontSize={12} />
                                <YAxis unit="%" />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="score" name="O'zlashtirish" fill="hsl(var(--primary))" unit="%" />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Umumiy O'zlashtirish</CardTitle>
                         <CardDescription>Yakunlangan va boshlanmagan bo'limlar nisbati.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                           <PieChart>
                                <Pie
                                    data={passRateData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    outerRadius={100}
                                    dataKey="value"
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                >
                                    {passRateData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.fill} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                 <Card>
                    <CardHeader>
                        <CardTitle>Eng Yaxshi Natijalar (95% dan yuqori)</CardTitle>
                        <CardDescription>Siz mukammal bajargan vazifalar.</CardDescription>
                    </CardHeader>
                    <CardContent>
                       <ul className="space-y-2">
                           {bestTasks.length > 0 ? bestTasks.map((task, index) => (
                               <li key={index} className="flex justify-between items-center p-2 rounded-md bg-green-500/10">
                                   <span className="font-bold text-lg text-green-800">{task.name}</span>
                                   <span className="font-mono text-green-800">{Math.round(task.score)}%</span>
                               </li>
                           )) : <p className="text-muted-foreground">Hozircha mukammal bajarilgan vazifalar yo'q.</p>}
                       </ul>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Ko'proq Mashq Talab Etiladi</CardTitle>
                        <CardDescription>Qayta ishlash tavsiya etiladigan vazifalar.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ul className="space-y-2">
                           {hardestTasks.length > 0 ? hardestTasks.map((task, index) => (
                               <li key={index} className="flex justify-between items-center p-2 rounded-md bg-destructive/10">
                                   <span className="font-bold text-lg text-destructive">{task.name}</span>
                                   <span className="font-mono text-destructive">{Math.round(task.score)}%</span>
                               </li>
                           )) : <p className="text-muted-foreground">Barcha vazifalar a'lo darajada bajarilgan!</p>}
                       </ul>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
