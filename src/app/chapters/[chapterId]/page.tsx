
'use client';

import { useParams, useRouter } from 'next/navigation';
import { chapters, Level } from '@/lib/chapters';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, ArrowRight, BookCopy, Pilcrow, SpellCheck } from 'lucide-react';
import { useGameState } from '@/hooks/use-game-state';

const getChapterLetters = (levels: Level[]): string[] => {
    const letterTasks = levels.flatMap(level => level.tasks.filter(task => task.type === 'letter'));
    const uniqueLetters = [...new Set(letterTasks.map(task => task.content.toLowerCase().replace(/ʻ/g, "'")))];
    return uniqueLetters.sort();
};

const getChapterExamWords = (levels: Level[]): string[] => {
    const examLevel = levels.find(level => level.title.toLowerCase() === 'imtihon');
    return examLevel ? examLevel.tasks.map(task => task.content) : [];
};

export default function ChapterDetailPage() {
    const router = useRouter();
    const params = useParams();
    const { chapterId } = params;
    const { goToChapter } = useGameState();

    const chapter = chapters.find(c => c.id === chapterId);

    if (!chapter) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen text-center">
                <h1 className="text-2xl font-bold">Bo'lim topilmadi</h1>
                <p className="text-muted-foreground">Siz qidirayotgan bo'lim mavjud emas.</p>
                <Button onClick={() => router.push('/dashboard')} className="mt-4">
                    Boshqaruv Paneliga Qaytish
                </Button>
            </div>
        );
    }
    
    const chapterLetters = getChapterLetters(chapter.levels);
    const examWords = getChapterExamWords(chapter.levels);

    const handleStartTraining = () => {
        goToChapter(chapter.id);
        const firstLevelId = chapter.levels[0]?.id;
        if (firstLevelId) {
            router.push(`/levels/${firstLevelId}`);
        } else {
            // Fallback if chapter has no levels
            router.push('/dashboard');
        }
    };

    return (
        <div className="container mx-auto p-4 md:p-8">
            <header className="mb-8">
                <Button variant="ghost" onClick={() => router.push('/dashboard')} className="mb-4">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Boshqaruv Paneliga Qaytish
                </Button>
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

            <div className="grid gap-8 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Pilcrow />
                            O'rganiladigan Harflar
                        </CardTitle>
                        <CardDescription>
                            Bu bo'limda quyidagi harflarning yozilishini o'zlashtirasiz.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-3">
                            {chapterLetters.map(letter => (
                                <Badge key={letter} variant="secondary" className="text-2xl font-bold p-3 px-4 shadow-sm">
                                    {letter.toUpperCase()}{letter}
                                </Badge>
                            ))}
                        </div>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                           <SpellCheck />
                           Imtihon So'zlari
                        </CardTitle>
                        <CardDescription>
                           Bo'lim yakunida bilimlaringiz shu so'zlar orqali tekshiriladi.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                         <div className="flex flex-wrap gap-2">
                            {examWords.map(word => (
                                <Badge key={word} variant="outline" className="text-lg font-medium px-3 py-1">
                                    {word}
                                </Badge>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
            
            <div className="mt-12 text-center">
                 <Button size="lg" onClick={handleStartTraining} className="shadow-lg hover:shadow-primary/50 transition-shadow">
                    Mashg'ulotni Boshlash <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
            </div>

        </div>
    );
}
