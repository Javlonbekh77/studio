
'use client';

import { Certificate } from "@/components/certificate";
import { useGameState } from "@/hooks/use-game-state";
import { useAuth } from "@/hooks/use-auth";
import { chapters } from "@/lib/chapters";
import { Card } from "@/components/ui/card";
import { Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";


export default function AchievementsPage() {
    const { earnedCertificates } = useGameState();
    const { user } = useAuth();
    const router = useRouter();

    const certificatesToDisplay = chapters.filter(chapter => earnedCertificates.includes(chapter.id));

    if (!user) {
        return null; // or a loader
    }

    return (
        <div className="container mx-auto p-4 md:p-8">
            <header className="mb-8">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground">Mening Yutuqlarim</h1>
                <p className="text-muted-foreground mt-2 text-lg">Qo'lga kiritilgan barcha sertifikatlaringiz.</p>
            </header>

            {certificatesToDisplay.length > 0 ? (
                <div className="grid gap-8 grid-cols-1 lg:grid-cols-2">
                    {certificatesToDisplay.map(chapter => (
                         <div key={chapter.id}>
                            <Certificate 
                                studentName={`${user.firstName} ${user.lastName}`}
                                chapterTitle={chapter.title}
                                date={new Date()}
                            />
                         </div>
                    ))}
                </div>
            ) : (
                <Card className="flex flex-col items-center justify-center p-12 text-center">
                    <Trophy className="w-16 h-16 text-yellow-400 mb-4" />
                    <h2 className="text-2xl font-bold">Hozircha Sertifikatlar Yo'q</h2>
                    <p className="text-muted-foreground mt-2">Bo'limlarni yakunlab, o'z yutuqlaringizni qo'lga kiriting!</p>
                    <Button onClick={() => router.push('/dashboard')} className="mt-6">
                        Mashg'ulotlarga Qaytish
                    </Button>
                </Card>
            )}
        </div>
    );
}
