
'use client';

import { useState, useEffect } from 'react';
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useGameState } from "@/hooks/use-game-state";
import { chapters } from "@/lib/chapters";
import { User, Edit, Loader2, LogOut } from "lucide-react";
import { useAuth } from '@/hooks/use-auth.tsx';
import { useToast } from '@/hooks/use-toast';
import { useIsMobile } from '@/hooks/use-mobile';
import { ThemeSwitcher } from '@/components/theme-switcher';
import { useRouter } from 'next/navigation';
import { Separator } from '@/components/ui/separator';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import ProfileLoading from './loading';

export default function ProfilePage() {
    const { unlockedChapters, totalScore } = useGameState();
    const { user, updateUser, loading: authLoading, logout } = useAuth();
    const { toast } = useToast();
    const isMobile = useIsMobile();
    const router = useRouter();

    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        phone: '',
        age: '',
    });

    useEffect(() => {
        if (user) {
            setFormData({
                firstName: user.firstName,
                lastName: user.lastName,
                phone: user.phone,
                age: user.age.toString(),
            });
        }
    }, [user]);

    // Show a loader if the user object is not available yet.
    // This handles the initial load before localStorage or Firestore provides the user.
    if (authLoading && !user) {
        return <ProfileLoading />;
    }

    if (!user) {
         // This can be a more user-friendly message or redirect.
        return <ProfileLoading />;
    }
    
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };
    
    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await updateUser({
                ...formData,
                age: parseInt(formData.age, 10),
            });
            toast({
                title: "Muvaffaqiyatli",
                description: "Ma'lumotlaringiz yangilandi.",
            });
            setIsEditing(false);
        } catch (error) {
             toast({
                variant: 'destructive',
                title: "Xatolik",
                description: "Ma'lumotlarni saqlashda xatolik yuz berdi.",
            });
        }
    };

    const handleLogout = async () => {
        await logout();
        router.push('/');
    };

    const progress = (unlockedChapters.length / chapters.length) * 100;
    const avatarFallback = (user.firstName?.[0] || '') + (user.lastName?.[0] || '');

    return (
        <div className="container mx-auto p-4 md:p-8">
            <header className="mb-8">
                <h1 className="text-3xl sm:text-3xl md:text-4xl font-bold text-foreground">Mening Profilim</h1>
                <p className="text-muted-foreground mt-2 text-lg">Shaxsiy ma'lumotlaringiz va yutuqlaringiz.</p>
            </header>

            <div className="grid gap-8 md:grid-cols-3">
                <div className="md:col-span-1">
                    <Card>
                        <CardHeader className="items-center text-center">
                            <Avatar className="w-32 h-32 border-4 border-primary text-4xl">
                                <AvatarFallback className="font-bold">
                                    {avatarFallback || <User className="w-16 h-16" />}
                                </AvatarFallback>
                            </Avatar>
                            <CardTitle className="text-2xl mt-4">{user.firstName} {user.lastName}</CardTitle>
                            <CardDescription>O'quvchi</CardDescription>
                        </CardHeader>
                        <CardContent className="text-center">
                             <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="font-medium">Umumiy Ball</span>
                                    <span className="text-primary font-bold">{Math.round(totalScore)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="font-medium">Bo'limlar</span>
                                    <span className="font-bold">{unlockedChapters.length} / {chapters.length}</span>
                                </div>
                                 <Progress value={progress} className="h-2 mt-2"/>
                             </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="md:col-span-2">
                     <Card>
                        <form onSubmit={handleSave}>
                            <CardHeader>
                                <div className="flex justify-between items-center">
                                    <CardTitle>Shaxsiy ma'lumotlar</CardTitle>
                                    <Button type="button" variant="ghost" size="icon" onClick={() => setIsEditing(!isEditing)}>
                                        <Edit className="w-5 h-5"/>
                                        <span className="sr-only">Tahrirlash</span>
                                    </Button>
                                </div>
                                <CardDescription>Hisobingiz ma'lumotlarini bu yerdan o'zgartirishingiz mumkin.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="firstName">Ism</Label>
                                            <Input id="firstName" value={formData.firstName} onChange={handleInputChange} disabled={!isEditing || authLoading} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="lastName">Familiya</Label>
                                            <Input id="lastName" value={formData.lastName} onChange={handleInputChange} disabled={!isEditing || authLoading} />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="phone">Telefon raqam</Label>
                                        <Input id="phone" type="tel" value={formData.phone} onChange={handleInputChange} disabled={!isEditing || authLoading} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="age">Yosh</Label>
                                        <Input id="age" type="number" value={formData.age} onChange={handleInputChange} disabled={!isEditing || authLoading} />
                                    </div>
                                    {isEditing && (
                                        <div className="flex justify-end mt-4 gap-2">
                                            <Button type="button" variant="outline" onClick={() => setIsEditing(false)} disabled={authLoading}>
                                                Bekor qilish
                                            </Button>
                                            <Button type="submit" disabled={authLoading}>
                                                {authLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                                Saqlash
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </form>
                    </Card>
                </div>
            </div>

            {isMobile && (
                <Card className="mt-8">
                    <CardHeader>
                        <CardTitle>Sozlamalar</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <ThemeSwitcher />
                         <Separator />
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="ghost" className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-500/10" disabled={authLoading}>
                                    <LogOut className="mr-2 h-5 w-5" />
                                    Profildan Chiqish
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>Rostan ham chiqmoqchimisiz?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    Bu amal sizni hisobingizdan chiqaradi va qayta kirishingiz kerak bo'ladi.
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Bekor qilish</AlertDialogCancel>
                                <AlertDialogAction onClick={handleLogout} className="bg-destructive hover:bg-destructive/90">
                                    Ha, chiqish
                                </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
