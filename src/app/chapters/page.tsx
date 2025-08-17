
'use client';

import { CheckCircle2, Lock, BookOpen, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useGameState } from "@/hooks/use-game-state";
import { chapters } from "@/lib/chapters";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useMemo, useState } from "react";
import { Progress } from "@/components/ui/progress";

export default function ChaptersPage() {
    const { isChapterUnlocked, isChapterPassed, getChapterProgress } = useGameState();
    const router = useRouter();
    const { isAdmin } = useAuth();
    const [loadingChapterId, setLoadingChapterId] = useState<string | null>(null);

    const chapterData = useMemo(() => chapters.map(chapter => ({
        ...chapter,
        unlocked: isChapterUnlocked(chapter.id),
        passed: isChapterPassed(chapter.id),
        progress: Math.round(getChapterProgress(chapter.id)),
    })), [isChapterUnlocked, isChapterPassed, getChapterProgress]);

    const handleChapterSelect = (chapterId: string) => {
        if (isChapterUnlocked(chapterId)) {
            setLoadingChapterId(chapterId);
            router.push(`/chapters/${chapterId}`);
        }
    }

    return (
        <div>
            <h2 className="text-3xl sm:text-4xl font-bold mb-6">Barcha Bo'limlar</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {chapterData.map(chapter => (
                    <Card 
                        key={chapter.id}
                        onClick={() => handleChapterSelect(chapter.id)}
                        className={`transition-all hover:shadow-lg relative overflow-hidden group bg-card/80 backdrop-blur-sm ${chapter.unlocked ? 'cursor-pointer hover:border-primary hover:-translate-y-1' : 'bg-muted/50 cursor-not-allowed'}`}
                    >
                        <CardHeader className="relative z-10">
                             {loadingChapterId === chapter.id && (
                                <div className="absolute inset-0 bg-background/80 flex items-center justify-center z-20 rounded-lg">
                                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                                </div>
                            )}
                            <div className="flex justify-between items-start">
                                <div className="space-y-1">
                                    <CardTitle className="text-xl">{chapter.title}</CardTitle>
                                    <CardDescription>{chapter.description}</CardDescription>
                                </div>
                                {chapter.passed && !isAdmin ? (
                                    <CheckCircle2 className="text-green-500 flex-shrink-0" />
                                ) : !chapter.unlocked ? (
                                    <Lock className="text-muted-foreground flex-shrink-0" />
                                ) : <BookOpen className="text-blue-500 flex-shrink-0" />}
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="flex justify-between items-center mb-1">
                                <span className="text-sm font-medium text-muted-foreground">
                                    {chapter.unlocked ? (chapter.passed ? "Yakunlandi" : `Davom etmoqda... ${chapter.progress}%`) : 'Qulfda'}
                                </span>
                            </div>
                            <Progress value={chapter.passed ? 100 : chapter.progress} className="h-2" />
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}
