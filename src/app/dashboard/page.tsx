
'use client';

import { CheckCircle2, Lock, Star } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useGameState } from "@/hooks/use-game-state";
import { levels, LEVEL_PASS_THRESHOLD } from "@/lib/levels";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

const StatCard = ({ title, value, description }: { title: string, value: string | number, description?: string }) => (
    <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
                {title}
            </CardTitle>
        </CardHeader>
        <CardContent>
            <p className="text-4xl font-bold">{value}</p>
            {description && <CardDescription>{description}</CardDescription>}
        </CardContent>
    </Card>
);

export default function DashboardPage() {
    const { totalScore, isLevelUnlocked, getBestScoreForLevel, goToLevel } = useGameState();
    const router = useRouter();
    const { user } = useAuth();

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
                    <div>
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground">
                            Xush kelibsiz, {user?.firstName}!
                        </h1>
                        <p className="text-muted-foreground mt-2 text-md sm:text-lg">Yutuqlaringizni kuzatib boring va yangi bosqichlarni oching!</p>
                    </div>
                </div>
            </header>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                           <Star className="text-yellow-400"/>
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
                         <Progress value={(passedLevels / levels.length) * 100} className="mt-2 h-2" />
                    </CardContent>
                </Card>
                 <Card className="md:col-span-2 lg:col-span-1 bg-primary text-primary-foreground">
                    <CardHeader>
                        <CardTitle>Keyingi Bosqich</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {nextUnpassedLevel ? (
                            <>
                                <p className="text-primary-foreground/80">Keyingi vazifa: "{nextUnpassedLevel.title}" bosqichini yakunlang.</p>
                                <Button onClick={() => router.push(`/levels/${nextUnpassedLevel.id}`)} variant="secondary" className="mt-4 w-full">
                                    Mashg'ulotga o'tish
                                </Button>
                            </>
                        ) : (
                             <p className="text-primary-foreground/80">Tabriklaymiz! Siz barcha bosqichlarni yakunladingiz!</p>
                        )}
                        
                    </CardContent>
                </Card>
            </div>
            
            <div>
                <h2 className="text-3xl sm:text-4xl font-bold mb-6">Barcha Bosqichlar</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {levels.map(level => {
                        const unlocked = isLevelUnlocked(level.id);
                        const bestScore = getBestScoreForLevel(level.id);
                        const passed = bestScore >= LEVEL_PASS_THRESHOLD;

                        return (
                            <Card 
                                key={level.id}
                                onClick={() => handleLevelSelect(level.id)}
                                className={`transition-all hover:shadow-lg relative overflow-hidden group ${unlocked ? 'cursor-pointer hover:border-primary hover:-translate-y-1' : 'bg-muted/50 cursor-not-allowed'}`}
                            >
                                <div 
                                    className="absolute inset-0 bg-contain bg-center bg-no-repeat opacity-[0.02] group-hover:opacity-[0.04] transition-opacity duration-300"
                                    style={{ 
                                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='200' height='200' viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cstyle%3E.cursive %7B font-family: 'Dancing Script', cursive; font-size: 150px; fill: hsl(var(--foreground)); %7D%3C/style%3E%3Ctext x='50%25' y='50%25' dy='0.35em' text-anchor='middle' class='cursive'%3E${level.tasks[0].content}%3C/text%3E%3C/svg%3E")`
                                    }}
                                />
                                <CardHeader className="relative z-10">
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
                                <CardContent className="relative z-10">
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

    