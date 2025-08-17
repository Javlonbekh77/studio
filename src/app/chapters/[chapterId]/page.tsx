
'use client';

import { useParams, useRouter } from 'next/navigation';
import { chapters, Level, LEVEL_PASS_THRESHOLD } from '@/lib/chapters';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, CheckCircle, Lock, BookCopy, Star, Loader2 } from 'lucide-react';
import { useGameState } from '@/hooks/use-game-state';
import { useAuth } from '@/hooks/use-auth';
import { useState } from 'react';
import Link from 'next/link';

export default function ChapterDetailPage() {
    const router = useRouter();
    const params = useParams();
    const { chapterId } = params as { chapterId: string };
    const { isLevelPassed, isChapterUnlocked, isChapterPassed } = useGameState();
    const { isAdmin } = useAuth();
    const [loadingLevelId, setLoadingLevelId] = useState<string | null>(null);

    const chapter = chapters.find(c => c.id === chapterId);
    
    let lastPassedLevelIndex = -1;
    if (chapter) {
        lastPassedLevelIndex = chapter.levels.findLastIndex(level => isLevelPassed(level.id));
    }
    
    if (!chapter || !isChapterUnlocked(chapter.id)) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen text-center p-4">
                <h1 className="text-2xl font-bold">Bo'lim topilmadi yoki hali ochilmagan</h1>
                <p className="text-muted-foreground">Siz qidirayotgan bo'lim mavjud emas yoki siz unga hali yetib kelmadingiz.</p>
                <Button asChild className="mt-4">
                    <Link href='/new?tab=dashboard' prefetch>Boshqaruv Paneliga Qaytish</Link>
                </Button>
            </div>
        );
    }

    const handleLevelSelect = (level: Level) => {
        const levelIndex = chapter.levels.findIndex(l => l.id === level.id);
        const isUnlocked = isAdmin || levelIndex <= lastPassedLevelIndex + 1;
        if (isUnlocked) {
            setLoadingLevelId(level.id);
            router.push(`/levels/${level.id}`);
        }
    };
    
    return (
        <div className="container mx-auto p-4 md:p-8">
            <header className="mb-8">
                <div className="flex justify-between items-center mb-4">
                     <Button variant="ghost" asChild className="-ml-4">
                        <Link href='/new?tab=dashboard' prefetch>
                           <ArrowLeft className="mr-2 h-4 w-4" />
                            Barcha Bo'limlarga Qaytish
                        </Link>
                    </Button>
                    {isChapterPassed(chapter.id) && (
                        <Button asChild>
                            <Link href={`/achievements`} prefetch>
                                Yutuqlarimni ko'rish
                            </Link>
                        </Button>
                    )}
                </div>

                <div className="flex items-center gap-4">
                    <div className="bg-primary/10 text-primary p-4 rounded-full">
                        <BookCopy className="w-8 h-8" />
                    </div>
                    <div>
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground">
                            {chapter.title}
                        </h1>
                        <p className="text-muted-foreground mt-2 text-lg">{chapter.description}</p>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {chapter.levels.map((level, index) => {
                    const passed = isLevelPassed(level.id);
                    const isUnlocked = isAdmin || index <= lastPassedLevelIndex + 1;
                    const isExam = level.id.includes('word');
                    const isLoading = loadingLevelId === level.id;

                    return (
                        <Card 
                            key={level.id}
                            onClick={() => handleLevelSelect(level)}
                            className={`transition-all hover:shadow-lg relative overflow-hidden group ${isUnlocked ? 'cursor-pointer hover:border-primary hover:-translate-y-1' : 'bg-muted/50 cursor-not-allowed'}`}
                        >
                            {isLoading && (
                                <div className="absolute inset-0 bg-background/80 flex items-center justify-center z-20 rounded-lg">
                                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                                </div>
                            )}
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div className="space-y-1">
                                        <CardTitle className={`text-xl ${isExam ? 'text-primary' : ''}`}>
                                            {isExam && <Star className="inline-block w-5 h-5 mr-2 mb-1" />}
                                            {level.title}
                                        </CardTitle>
                                        <CardDescription>{level.tasks.map(t => t.content).join(', ')}</CardDescription>
                                    </div>
                                    <div className="flex-shrink-0">
                                        {passed ? (
                                            <CheckCircle className="text-green-500" />
                                        ) : !isUnlocked ? (
                                            <Lock className="text-muted-foreground" />
                                        ) : null}
                                    </div>
                                </div>
                            </CardHeader>
                            {isUnlocked && !passed && (
                                <div className="absolute bottom-2 right-2 text-xs font-bold text-blue-500 bg-blue-500/10 px-2 py-1 rounded-full">
                                    Boshlash
                                </div>
                            )}
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}
