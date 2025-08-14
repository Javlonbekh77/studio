'use client';

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useGameState } from "@/hooks/use-game-state";
import { levels } from "@/lib/levels";
import { Camera, User, Edit } from "lucide-react";

export default function ProfilePage() {
    const { totalScore, unlockedLevels } = useGameState();
    const progress = (unlockedLevels.length / levels.length) * 100;

    return (
        <div className="container mx-auto p-4 md:p-8">
            <header className="mb-8">
                <h1 className="text-4xl font-bold text-primary-foreground/90">Mening Profilim</h1>
                <p className="text-muted-foreground mt-2 text-lg">Shaxsiy ma'lumotlaringiz va yutuqlaringiz.</p>
            </header>

            <div className="grid gap-8 md:grid-cols-3">
                <div className="md:col-span-1">
                    <Card>
                        <CardHeader className="items-center text-center">
                            <div className="relative mb-4">
                                <Avatar className="w-32 h-32 border-4 border-primary">
                                    <AvatarImage src="https://placehold.co/128x128.png" alt="Foydalanuvchi" />
                                    <AvatarFallback>
                                        <User className="w-16 h-16" />
                                    </AvatarFallback>
                                </Avatar>
                                <Button size="icon" className="absolute bottom-1 right-1 rounded-full h-8 w-8">
                                    <Camera className="h-4 w-4"/>
                                    <span className="sr-only">Rasmni o'zgartirish</span>
                                </Button>
                            </div>
                            <CardTitle className="text-2xl">Ali Valiyev</CardTitle>
                            <CardDescription>O'quvchi</CardDescription>
                        </CardHeader>
                        <CardContent className="text-center">
                             <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="font-medium">Umumiy Ball</span>
                                    <span className="text-primary font-bold">{Math.round(totalScore)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="font-medium">Bosqich</span>
                                    <span className="font-bold">{unlockedLevels.length} / {levels.length}</span>
                                </div>
                                 <Progress value={progress} className="h-2 mt-2"/>
                             </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="md:col-span-2">
                     <Card>
                        <CardHeader>
                            <div className="flex justify-between items-center">
                                <CardTitle>Shaxsiy ma'lumotlar</CardTitle>
                                <Button variant="ghost" size="icon">
                                    <Edit className="w-5 h-5"/>
                                    <span className="sr-only">Tahrirlash</span>
                                </Button>
                            </div>
                            <CardDescription>Hisobingiz ma'lumotlarini bu yerdan o'zgartirishingiz mumkin.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="first-name">Ism</Label>
                                        <Input id="first-name" defaultValue="Ali" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="last-name">Familiya</Label>
                                        <Input id="last-name" defaultValue="Valiyev" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Telefon raqam</Label>
                                    <Input id="phone" type="tel" defaultValue="+998 90 123 45 67" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="age">Yosh</Label>
                                    <Input id="age" type="number" defaultValue="7" />
                                </div>
                                <div className="flex justify-end mt-4">
                                    <Button type="submit">Saqlash</Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
