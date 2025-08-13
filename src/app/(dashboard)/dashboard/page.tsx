'use client';

import { CheckCircle2, Lock, Star, UserPlus } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useGameState } from "@/hooks/use-game-state";
import { levels, LEVEL_PASS_THRESHOLD } from "@/lib/levels";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/firebase";
import { collection, addDoc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { UserList } from "@/components/user-list";

export default function DashboardPage() {
    const { totalScore, isLevelUnlocked, getBestScoreForLevel, goToLevel } = useGameState();
    const router = useRouter();
    const { toast } = useToast();

    const handleLevelSelect = (levelId: string) => {
        if(isLevelUnlocked(levelId)){
            goToLevel(levelId);
            router.push(`/levels/${levelId}`);
        }
    }

    const handleAddRandomUser = async () => {
        try {
            const firstNames = ["Ali", "Vali", "Salim", "Karim", "Nodir", "Zarina", "Madina", "Lola", "Anora"];
            const lastNames = ["Valiyev", "Aliyev", "Salimov", "Karimov", "Nodirov", "Zokirova", "Karimova", "Lolaeva"];
            
            const randomFirstName = firstNames[Math.floor(Math.random() * firstNames.length)];
            const randomLastName = lastNames[Math.floor(Math.random() * lastNames.length)];
            const randomAge = Math.floor(Math.random() * 10) + 5; // Age between 5 and 14
            const randomPhone = `+998 9${Math.floor(Math.random() * 10)} ${Math.floor(Math.random() * 1000).toString().padStart(3, '0')} ${Math.floor(Math.random() * 100).toString().padStart(2, '0')} ${Math.floor(Math.random() * 100).toString().padStart(2, '0')}`;
            const randomUid = `test_${Math.random().toString(36).substring(2, 15)}`;

            await addDoc(collection(db, "users"), {
                uid: randomUid,
                firstName: randomFirstName,
                lastName: randomLastName,
                phone: randomPhone,
                age: randomAge,
                email: `${randomPhone.replace(/\s+/g, '')}@xusnixat.com`,
                createdAt: new Date(),
            });

            toast({
                title: "Muvaffaqiyatli!",
                description: `${randomFirstName} ${randomLastName} ismli test foydalanuvchi qo'shildi.`,
            });
        } catch (e) {
            console.error("Error adding document: ", e);
             toast({
                title: "Xatolik",
                description: "Test foydalanuvchi qo'shishda xatolik yuz berdi.",
                variant: "destructive",
            });
        }
    };

    const passedLevels = levels.filter(level => getBestScoreForLevel(level.id) >= LEVEL_PASS_THRESHOLD).length;
    const nextUnpassedLevel = levels.find(level => getBestScoreForLevel(level.id) < LEVEL_PASS_THRESHOLD);


    return (
        <div className="container mx-auto p-4 md:p-8 flex-1">
            <header className="mb-8 flex justify-between items-center">
                <div>
                    <h1 className="text-4xl font-bold text-primary-foreground/90">Boshqaruv Paneli</h1>
                    <p className="text-muted-foreground mt-2 text-lg">Yutuqlaringizni kuzatib boring va yangi bosqichlarni oching!</p>
                </div>
                 <Button onClick={handleAddRandomUser} variant="outline">
                    <UserPlus className="mr-2 h-4 w-4" />
                    Test Foydalanuvchi Qo'shish
                </Button>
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
            
            <div className="mb-8">
                 <h2 className="text-3xl font-bold mb-4">Ro'yxatdan o'tgan foydalanuvchilar</h2>
                 <UserList />
            </div>

            <div>
                <h2 className="text-3xl font-bold mb-4">Barcha Bosqichlar</h2>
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
