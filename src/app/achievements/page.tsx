
'use client';

import { Certificate } from "@/components/certificate";
import { useGameState } from "@/hooks/use-game-state";
import { useAuth } from "@/hooks/use-auth";
import { chapters } from "@/lib/chapters";
import { Card } from "@/components/ui/card";
import { Trophy, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useRef, createRef } from "react";
import { toPng } from 'html-to-image';
import Link from 'next/link';


export default function AchievementsPage() {
    const { earnedCertificates } = useGameState();
    const { user } = useAuth();
    const router = useRouter();

    const certificatesToDisplay = chapters.filter(chapter => earnedCertificates.includes(chapter.id));
    const certificateRefs = useRef<React.RefObject<HTMLDivElement>[]>([]);
    certificateRefs.current = certificatesToDisplay.map((_, i) => certificateRefs.current[i] ?? createRef<HTMLDivElement>());


    if (!user) {
        return null; // or a loader
    }
    
    const handleDownload = (chapterId: string, index: number) => {
        const certificateRef = certificateRefs.current[index];
        if (certificateRef.current === null) {
            return;
        }

        toPng(certificateRef.current, { cacheBust: true, pixelRatio: 2, backgroundColor: '#ffffff' })
            .then((dataUrl) => {
                const link = document.createElement('a');
                link.download = `sertifikat-${chapterId}.png`;
                link.href = dataUrl;
                link.click();
            })
            .catch((err) => {
                console.error(err);
            });
    };

    return (
        <div className="container mx-auto p-4 md:p-8">
            <header className="mb-8">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground">Mening Yutuqlarim</h1>
                <p className="text-muted-foreground mt-2 text-lg">Qo'lga kiritilgan barcha sertifikatlaringiz.</p>
            </header>

            {certificatesToDisplay.length > 0 ? (
                <div className="grid gap-8 grid-cols-1 lg:grid-cols-2">
                    {certificatesToDisplay.map((chapter, index) => (
                         <div key={chapter.id} className="space-y-4">
                            <div ref={certificateRefs.current[index]}>
                                <Certificate 
                                    studentName={`${user.firstName} ${user.lastName}`}
                                    chapterTitle={chapter.title}
                                    date={new Date()}
                                />
                            </div>
                             <Button onClick={() => handleDownload(chapter.id, index)} className="w-full">
                                <Download className="mr-2 h-4 w-4" />
                                Yuklab Olish
                            </Button>
                         </div>
                    ))}
                </div>
            ) : (
                <Card className="flex flex-col items-center justify-center p-12 text-center bg-card/80 backdrop-blur-sm">
                    <Trophy className="w-16 h-16 text-yellow-400 mb-4" />
                    <h2 className="text-2xl font-bold">Hozircha Sertifikatlar Yo'q</h2>
                    <p className="text-muted-foreground mt-2">Bo'limlarni yakunlab, o'z yutuqlaringizni qo'lga kiriting!</p>
                    <Button asChild className="mt-6">
                        <Link href='/new?tab=dashboard' prefetch>Mashg'ulotlarga Qaytish</Link>
                    </Button>
                </Card>
            )}
        </div>
    );
}
