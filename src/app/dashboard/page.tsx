
'use client';

import { CheckCircle2, Lock, Star, BookOpen, ArrowRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useGameState } from "@/hooks/use-game-state";
import { chapters, Level, Task } from "@/lib/chapters";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge";

const getChapterLetters = (levels: Level[]): string[] => {
    const letterTasks = levels.flatMap(level => level.tasks.filter(task => task.type === 'letter'));
    const uniqueLetters = [...new Set(letterTasks.map(task => task.content.toLowerCase()))];
    return uniqueLetters.sort();
};

const getChapterExamWords = (levels: Level[]): string[] => {
    const examLevel = levels.find(level => level.title.toLowerCase() === 'imtihon');
    return examLevel ? examLevel.tasks.map(task => task.content) : [];
};


export default function DashboardPage() {
    const { totalScore, isChapterUnlocked, getChapterProgress, goToChapter } = useGameState();
    const router = useRouter();
    const { user } = useAuth();

    const handleChapterSelect = (chapterId: string) => {
        if (isChapterUnlocked(chapterId)) {
            goToChapter(chapterId);
            const chapter = chapters.find(c => c.id === chapterId);
            if (chapter && chapter.levels.length > 0) {
                router.push(`/levels/${chapter.levels[0].id}`);
            }
        }
    }

    const passedChaptersCount = chapters.filter(chapter => getChapterProgress(chapter.id) === 100).length;
    const lastUnlockedChapter = chapters.slice().reverse().find(chapter => isChapterUnlocked(chapter.id));
    
    let nextChapterToComplete = chapters.find(c => getChapterProgress(c.id) < 100);
    if(nextChapterToComplete && !isChapterUnlocked(nextChapterToComplete.id)) {
        nextChapterToComplete = chapters.find(c => c.id === lastUnlockedChapter?.id);
    }


    return (
        <div className="container mx-auto p-4 md:p-8 flex-1">
            <header className="mb-8">
                <div className="flex items-center gap-4">
                    <div>
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground">
                            Xush kelibsiz, {user?.firstName}!
                        </h1>
                        <p className="text-muted-foreground mt-2 text-md sm:text-lg">O'rganishda davom eting va yangi bo'limlarni oching!</p>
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
                            O'tilgan Bo'limlar
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-4xl font-bold">{passedChaptersCount} / {chapters.length}</p>
                         <Progress value={(passedChaptersCount / chapters.length) * 100} className="mt-2 h-2" />
                    </CardContent>
                </Card>
                 <Card className="md:col-span-2 lg:col-span-1 bg-primary text-primary-foreground">
                    <CardHeader>
                        <CardTitle>Keyingi Qadam</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {nextChapterToComplete ? (
                            <>
                                <p className="text-primary-foreground/80">Keyingi vazifa: "{nextChapterToComplete.title}"ni yakunlang.</p>
                                <Button onClick={() => handleChapterSelect(nextChapterToComplete!.id)} variant="secondary" className="mt-4 w-full">
                                    Bo'limga o'tish
                                </Button>
                            </>
                        ) : (
                             <p className="text-primary-foreground/80">Tabriklaymiz! Siz barcha bo'limlarni yakunladingiz!</p>
                        )}
                        
                    </CardContent>
                </Card>
            </div>
            
            <div>
                <h2 className="text-3xl sm:text-4xl font-bold mb-6">Barcha Bo'limlar</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {chapters.map(chapter => {
                        const unlocked = isChapterUnlocked(chapter.id);
                        const progress = getChapterProgress(chapter.id);
                        const passed = progress === 100;
                        const chapterLetters = getChapterLetters(chapter.levels);
                        const examWords = getChapterExamWords(chapter.levels);

                        return (
                            <Dialog key={chapter.id}>
                                <DialogTrigger asChild>
                                    <Card 
                                        className={`transition-all hover:shadow-lg relative overflow-hidden group ${unlocked ? 'cursor-pointer hover:border-primary hover:-translate-y-1' : 'bg-muted/50 cursor-not-allowed'}`}
                                    >
                                        <CardHeader className="relative z-10">
                                            <div className="flex justify-between items-start">
                                                <div className="space-y-1">
                                                    <CardTitle className="text-xl">{chapter.title}</CardTitle>
                                                    <CardDescription>{chapter.description}</CardDescription>
                                                </div>
                                                {passed ? (
                                                    <CheckCircle2 className="text-green-500 flex-shrink-0" />
                                                ) : !unlocked ? (
                                                    <Lock className="text-muted-foreground flex-shrink-0" />
                                                ) : <BookOpen className="text-blue-500 flex-shrink-0" />}
                                            </div>
                                            <div className="pt-4">
                                                 <div className="flex justify-between items-center mb-1">
                                                    <span className="text-sm font-medium text-muted-foreground">
                                                        {unlocked ? `${passed ? "Yakunlandi" : "Davom etmoqda"}` : 'Qulfda'}
                                                    </span>
                                                    <span className="text-sm font-bold text-primary">{Math.round(progress)}%</span>
                                                </div>
                                                <Progress value={unlocked ? progress : 0} className="h-2" />
                                            </div>
                                        </CardHeader>
                                    </Card>
                                </DialogTrigger>
                                {unlocked && (
                                     <DialogContent className="sm:max-w-[425px]">
                                        <DialogHeader>
                                          <DialogTitle className="text-2xl">{chapter.title}: {chapter.description}</DialogTitle>
                                          <DialogDescription>
                                            Bu bo'limda quyidagi harflar va so'zlarni o'rganasiz.
                                          </DialogDescription>
                                        </DialogHeader>
                                        <div className="grid gap-4 py-4">
                                          <div>
                                            <h4 className="font-semibold mb-2">O'rganiladigan Harflar:</h4>
                                            <div className="flex flex-wrap gap-2">
                                                {chapterLetters.map(letter => (
                                                    <Badge key={letter} variant="secondary" className="text-lg font-bold p-2 px-3">{letter.toUpperCase()}{letter}</Badge>
                                                ))}
                                            </div>
                                          </div>
                                           <div>
                                            <h4 className="font-semibold mb-2">Imtihon So'zlari:</h4>
                                             <div className="flex flex-wrap gap-2">
                                                {examWords.map(word => (
                                                    <Badge key={word} variant="outline" className="text-md font-medium">{word}</Badge>
                                                ))}
                                            </div>
                                          </div>
                                        </div>
                                        <DialogFooter>
                                          <Button onClick={() => handleChapterSelect(chapter.id)} className="w-full">
                                            Mashg'ulotni Boshlash <ArrowRight className="ml-2 h-4 w-4" />
                                          </Button>
                                        </DialogFooter>
                                      </DialogContent>
                                )}
                            </Dialog>
                        )
                    })}
                </div>
            </div>
        </div>
    );
}
