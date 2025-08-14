
'use client';

import { CheckCircle2, Lock, Star, UserPlus } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useGameState } from "@/hooks/use-game-state";
import { levels, LEVEL_PASS_THRESHOLD } from "@/lib/levels";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";

export default function DashboardPage() {
    const { totalScore, isLevelUnlocked, getBestScoreForLevel, goToLevel } = useGameState();
    const router = useRouter();

    const handleLevelSelect = (levelId: string) => {
        if(isLevelUnlocked(levelId)){
            goToLevel(levelId);
            router.push(`/levels/${levelId}`);
        }
    }

    const passedLevels = levels.filter(level => getBestScoreForLevel(level.id) >= LEVEL_PASS_THRESHOLD).length;
    const nextUnpassedLevel = levels.find(level => getBestScoreForLevel(level.id) < LEVEL_PASS_THRESHOLD);


    return (
        <div className="container mx-auto p-4 md:p-8 flex-1">
            <header className="mb-8">
                <div className="flex items-center gap-4">
                    <SidebarTrigger className="md:hidden"/>
                    <div>
                        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground">Boshqaruv Paneli</h1>
                        <p className="text-muted-foreground mt-2 text-md sm:text-lg">Yutuqlaringizni kuzatib boring va yangi bosqichlarni oching!</p>
                    </div>
                </div>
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
                        <p className="text-4xl font-bold">{Math.round(totalScore)}</p>
                        <CardDescription>Barcha mashg'ulotlardan to'plangan ballar</CardDescription>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <CheckCircle2 className="text-green-500" />
                            O'tilgan Bosqichlar
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-4xl font-bold">{passedLevels} / {levels.length}</p>
                         <Progress value={(passedLevels / levels.length) * 100} className="mt-2" />
                    </CardContent>
                </Card>
                 <Card className="md:col-span-2 lg:col-span-1">
                    <CardHeader>
                        <CardTitle>Keyingi Bosqich</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {nextUnpassedLevel ? (
                            <>
                                <p>Keyingi vazifa: "{nextUnpassedLevel.title}" bosqichini yakunlang.</p>
                                <Button onClick={() => router.push(`/levels/${nextUnpassedLevel.id}`)} className="mt-4 w-full">
                                    Mashg'ulotga o'tish
                                </Button>
                            </>
                        ) : (
                             <p>Tabriklaymiz! Siz barcha bosqichlarni yakunladingiz!</p>
                        )}
                        
                    </CardContent>
                </Card>
            </div>
            
            <div>
                <h2 className="text-2xl sm:text-3xl font-bold mb-4">Barcha Bosqichlar</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {levels.map(level => {
                        const unlocked = isLevelUnlocked(level.id);
                        const bestScore = getBestScoreForLevel(level.id);
                        const passed = bestScore >= LEVEL_PASS_THRESHOLD;

                        return (
                            <Card 
                                key={level.id}
                                onClick={() => handleLevelSelect(level.id)}
                                className={`transition-all hover:shadow-lg ${unlocked ? 'cursor-pointer hover:border-primary' : 'bg-muted/50 cursor-not-allowed'}`}
                            >
                                <CardHeader>
                                    <div className="flex justify-between items-start">
                                        <CardTitle className="text-xl">{level.title}</CardTitle>
                                        {passed ? (
                                            <CheckCircle2 className="text-green-500" />
                                        ) : !unlocked ? (
                                            <Lock className="text-muted-foreground" />
                                        ) : null}
                                    </div>
                                    <CardDescription>
                                        {unlocked ? `Eng yaxshi: ${Math.round(bestScore)}%` : `Qulfda`}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <Progress value={unlocked ? bestScore : 0} className="h-2" />
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            </div>
        </div>
    );
}
