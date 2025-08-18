

'use client';

import { CheckCircle2, Lock, Star, BookOpen, ArrowRight, Award, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useGameState } from "@/hooks/use-game-state";
import { chapters } from "@/lib/chapters";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import Link from "next/link";
import { FallingAnimation } from "@/components/falling-animation";
import { useMemo, useState } from "react";

export default function DashboardPage() {
    const { totalScore, isChapterUnlocked, isChapterPassed, areAllChaptersPassed, getChapterProgress } = useGameState();
    const router = useRouter();
    const { user, isAdmin } = useAuth();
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

    const passedChaptersCount = chapterData.filter(chapter => chapter.passed).length;
    const allPassed = areAllChaptersPassed();
    
    let nextChapterToComplete = chapterData.find(c => !c.passed);
    
    if(nextChapterToComplete && !isChapterUnlocked(nextChapterToComplete.id)) {
        const lastUnlockedChapter = chapterData.slice().reverse().find(chapter => chapter.unlocked);
        nextChapterToComplete = chapterData.find(c => c.id === lastUnlockedChapter?.id);
    }

    const handleNextChapterClick = () => {
        if (nextChapterToComplete) {
            setLoadingChapterId(nextChapterToComplete.id);
            router.push(`/chapters/${nextChapterToComplete.id}`);
        }
    }

    return (
        <div className="container mx-auto p-4 md:p-8 flex-1">
            <header className="mb-8">
                <div className="flex items-center gap-4">
                    <div>
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground">
                             <FallingAnimation as="div" text={`Xush kelibsiz, ${user?.firstName}!`} />
                        </h1>
                        <p className="text-muted-foreground mt-2 text-md sm:text-lg">O'rganishda davom eting va yangi bo'limlarni oching!</p>
                    </div>
                </div>
            </header>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
                <Card className="bg-card/80 backdrop-blur-sm">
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
                <Card className="bg-card/80 backdrop-blur-sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <CheckCircle2 className="text-green-500" />
                            O'tilgan Bo'limlar
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-4xl font-bold">{passedChaptersCount} / {chapters.length}</p>
                         <Progress value={(passedChaptersCount / chapters.length) * 100} className="mt-2 h-2" />
                    </CardContent>
                </Card>
                 <Card className="md:col-span-2 lg:col-span-1 bg-primary text-primary-foreground relative">
                     {loadingChapterId && nextChapterToComplete && loadingChapterId === nextChapterToComplete.id && (
                        <div className="absolute inset-0 bg-primary/80 flex items-center justify-center z-20 rounded-lg">
                            <Loader2 className="w-8 h-8 animate-spin text-primary-foreground" />
                        </div>
                    )}
                    <CardHeader>
                        <CardTitle>{allPassed ? "Tabriklaymiz!" : "Keyingi Qadam"}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {allPassed ? (
                             <>
                                <p className="text-primary-foreground/80">Siz barcha bo'limlarni muvaffaqiyatli yakunladingiz!</p>
                                <Button asChild variant="secondary" className="mt-4 w-full">
                                    <Link href='/certificate/final'>
                                        Yakuniy Sertifikatni Ko'rish <Award className="ml-2 h-4 w-4" />
                                    </Link>
                                </Button>
                            </>
                        ) : nextChapterToComplete ? (
                            <>
                                <p className="text-primary-foreground/80">Keyingi vazifa: "{nextChapterToComplete.title}"ni yakunlang.</p>
                                <Button onClick={handleNextChapterClick} variant="secondary" className="mt-4 w-full">
                                    Bo'limga o'tish <ArrowRight className="ml-2 h-4 w-4" />
                                </Button>
                            </>
                        ) : (
                             <p className="text-primary-foreground/80">Barcha bo'limlar yakunlandi! Tez orada yangilari qo'shiladi.</p>
                        )}
                        
                    </CardContent>
                </Card>
            </div>
            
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
        </div>
    );
}
