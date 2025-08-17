
'use client';

import { Certificate } from "@/components/certificate";
import { useAuth } from "@/hooks/use-auth";
import { useParams, useRouter } from "next/navigation";
import { chapters } from "@/lib/chapters";
import { Button } from "@/components/ui/button";
import { ArrowRight, Download, Award, Trophy } from "lucide-react";
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';
import { useGameState } from "@/hooks/use-game-state";
import { toPng } from 'html-to-image';
import { useRef, useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import Link from 'next/link';

export default function CertificatePage() {
    const { user } = useAuth();
    const params = useParams();
    const router = useRouter();
    const { chapterId } = params;
    const { width, height } = useWindowSize();
    const { isChapterPassed, areAllChaptersPassed, earnedCertificates } = useGameState();
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    const certificateRef = useRef<HTMLDivElement>(null);
    
    const isFinalCertificate = chapterId === 'final';
    const chapter = isFinalCertificate ? null : chapters.find(c => c.id === chapterId);
    
    const chapterIndex = isFinalCertificate ? -1 : chapters.findIndex(c => c.id === chapterId);
    const nextChapter = (chapterIndex !== -1 && chapterIndex < chapters.length - 1) ? chapters[chapterIndex + 1] : null;

    const canView = () => {
        if (!user || !isClient) return false;
        if (isFinalCertificate) return areAllChaptersPassed();
        if (chapter) return earnedCertificates.includes(chapter.id);
        return false;
    }

    if (!canView()) {
        return (
             <Card className="flex flex-col items-center justify-center p-12 text-center bg-card/80 backdrop-blur-sm max-w-lg mx-auto">
                <Award className="w-16 h-16 text-muted-foreground mb-4" />
                <h1 className="text-2xl font-bold">Sertifikat topilmadi</h1>
                <p className="text-muted-foreground">Siz bu yutuqqa hali erishmagansiz yoki imtihonni yakunlamadingiz.</p>
                <Button asChild className="mt-4">
                    <Link href='/dashboard' prefetch>Boshqaruv Paneliga Qaytish</Link>
                </Button>
            </Card>
        )
    }

    const handleDownload = () => {
        if (certificateRef.current === null) {
            return;
        }

        toPng(certificateRef.current, { cacheBust: true, pixelRatio: 2, backgroundColor: '#ffffff' })
            .then((dataUrl) => {
                const link = document.createElement('a');
                link.download = `sertifikat-${chapter?.id || 'final'}.png`;
                link.href = dataUrl;
                link.click();
            })
            .catch((err) => {
                console.error(err);
            });
    };

    return (
        <div className="w-full max-w-5xl mx-auto flex flex-col items-center">
            {isClient && <Confetti width={width} height={height} recycle={false} numberOfPieces={600} />}
            
            <div ref={certificateRef} className="w-full">
                 <Certificate 
                    studentName={`${user.firstName} ${user.lastName}`}
                    chapterTitle={chapter?.title}
                    isFinal={isFinalCertificate}
                    date={new Date()}
                />
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <Button size="lg" onClick={handleDownload}>
                    <Download className="mr-2 h-5 w-5" />
                    Yuklab olish
                </Button>
                {nextChapter ? (
                     <Button size="lg" variant="default" asChild>
                        <Link href={`/chapters/${nextChapter.id}`} prefetch>
                          Keyingi bo'limga o'tish
                          <ArrowRight className="ml-2 h-5 w-5" />
                        </Link>
                    </Button>
                ) : !isFinalCertificate ? (
                     <Button size="lg" variant="default" asChild>
                        <Link href='/dashboard' prefetch>
                            Bosh sahifaga qaytish
                            <ArrowRight className="ml-2 h-5 w-5" />
                        </Link>
                    </Button>
                ) : null}
                 {isFinalCertificate && (
                     <Button size="lg" variant="default" asChild>
                        <Link href='/achievements' prefetch>
                          Barcha yutuqlarimni ko'rish
                          <Trophy className="ml-2 h-5 w-5" />
                        </Link>
                    </Button>
                 )}
            </div>
        </div>
    )
}
