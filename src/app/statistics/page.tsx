
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useGameState } from "@/hooks/use-game-state";
import { chapters, LEVEL_PASS_THRESHOLD } from "@/lib/chapters";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Star, TrendingUp, AlertTriangle } from "lucide-react";
import { useEffect, useState, useMemo } from "react";
import { Badge } from "@/components/ui/badge";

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

    const chapterPerformanceData = useMemo(() => chapters.map(chapter => ({
        name: chapter.title.replace('Bo\'lim: ', ''),
        score: Math.round(getChapterProgress(chapter.id)),
    })), [getChapterProgress]);

    const letterPerformanceData = useMemo(() => {
        const allLetterTasks = chapters.flatMap(chapter =>
            chapter.levels.flatMap(level =>
                level.tasks
                    .filter(task => task.type === 'letter')
                    .map(task => ({
                        ...task,
                        levelId: level.id,
                        score: getBestScoreForTask(level.id, task.id)
                    }))
            )
        );
        
        const letterScores: Record<string, { totalScore: number; count: number }> = {};
        
        allLetterTasks.forEach(task => {
            const letter = task.content.toLowerCase().replace(/ʻ/g, "'");
            if (!letterScores[letter]) {
                letterScores[letter] = { totalScore: 0, count: 0 };
            }
            // Only count tasks that have been attempted
            if (task.score > 0) {
                letterScores[letter].totalScore += task.score;
                letterScores[letter].count++;
            }
        });

        return Object.entries(letterScores)
            .map(([letter, data]) => ({
                name: letter.length > 1 ? letter : letter.toUpperCase(),
                score: data.count > 0 ? Math.round(data.totalScore / data.count) : 0
            }))
            .filter(item => item.score > 0)
            .sort((a, b) => a.name.localeCompare(b.name));
    }, [getBestScoreForTask]);

    const bestLetters = useMemo(() => 
        [...letterPerformanceData]
            .filter(l => l.score >= LEVEL_PASS_THRESHOLD)
            .sort((a, b) => b.score - a.score)
            .slice(0, 5),
        [letterPerformanceData]
    );

    const hardestLetters = useMemo(() => 
        [...letterPerformanceData]
            .filter(l => l.score < LEVEL_PASS_THRESHOLD)
            .sort((a, b) => a.score - b.score)
            .slice(0, 5),
        [letterPerformanceData]
    );
        
    const passedChaptersCount = chapterPerformanceData.filter(c => c.score >= 100).length;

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
                            <TrendingUp className="text-blue-500" />
                            O'zlashtirish Foizi
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-4xl font-bold"><AnimatedNumber value={Math.round((passedChaptersCount / chapters.length) * 100)} />%</p>
                        <p className="text-sm text-muted-foreground">{passedChaptersCount} / {chapters.length} bo'lim yakunlandi</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                             <AlertTriangle className="text-orange-500" />
                            Mashaqqatli Harflar
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                         <p className="text-4xl font-bold"><AnimatedNumber value={hardestLetters.length} /></p>
                         <p className="text-sm text-muted-foreground">O'tish balidan past harflar soni</p>
                    </CardContent>
                </Card>
            </div>
            
            <Card className="mb-8">
                <CardHeader>
                    <CardTitle>Bo'limlar Bo'yicha O'zlashtirish</CardTitle>
                    <CardDescription>Har bir bo'lim uchun umumiy o'zlashtirish foizingiz.</CardDescription>
                </CardHeader>
                <CardContent>
                     <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={chapterPerformanceData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" fontSize={12} />
                            <YAxis unit="%" domain={[0, 100]} />
                            <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} />
                            <Legend />
                            <Bar dataKey="score" name="O'zlashtirish" fill="hsl(var(--primary))" unit="%" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

            <Card className="mb-8">
                 <CardHeader>
                    <CardTitle>Harflar bo'yicha Natijalar Tahlili</CardTitle>
                    <CardDescription>Har bir harf uchun o'rtacha ballaringiz.</CardDescription>
                </CardHeader>
                <CardContent>
                    {letterPerformanceData.length > 0 ? (
                        <div className="flex flex-wrap gap-4">
                            {letterPerformanceData.map((letter, index) => (
                                <div key={index} className="flex flex-col items-center gap-2 p-4 rounded-lg border w-28">
                                    <span className="font-bold text-4xl font-mono">{letter.name}</span>
                                    <Badge variant={letter.score >= LEVEL_PASS_THRESHOLD ? "default" : "destructive"}>
                                        {letter.score}%
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-muted-foreground text-center py-8">Harflar bo'yicha statistika mavjud emas. Mashqlarni bajaring!</p>
                    )}
                </CardContent>
            </Card>

            <div className="grid gap-6 md:grid-cols-2">
                 <Card>
                    <CardHeader>
                        <CardTitle>Eng Yaxshi O'zlashtirilgan Harflar</CardTitle>
                        <CardDescription>Siz mukammal bajargan harflar.</CardDescription>
                    </CardHeader>
                    <CardContent>
                       <ul className="space-y-2">
                           {bestLetters.length > 0 ? bestLetters.map((task, index) => (
                               <li key={index} className="flex justify-between items-center p-3 rounded-md bg-green-500/10">
                                   <span className="font-bold text-2xl text-green-800">{task.name}</span>
                                   <span className="font-mono text-green-800 text-lg">{task.score}%</span>
                               </li>
                           )) : <p className="text-muted-foreground">Hozircha a'lo darajada o'zlashtirilgan harflar yo'q.</p>}
                       </ul>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Ko'proq Mashq Talab Etiladi</CardTitle>
                        <CardDescription>Qayta ishlash tavsiya etiladigan harflar.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ul className="space-y-2">
                           {hardestLetters.length > 0 ? hardestLetters.map((task, index) => (
                               <li key={index} className="flex justify-between items-center p-3 rounded-md bg-destructive/10">
                                   <span className="font-bold text-2xl text-destructive">{task.name}</span>
                                   <span className="font-mono text-destructive text-lg">{task.score}%</span>
                               </li>
                           )) : <p className="text-muted-foreground">Barcha harflar a'lo darajada o'zlashtirilgan!</p>}
                       </ul>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
