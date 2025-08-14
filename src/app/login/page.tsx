'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Feather, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from 'next/navigation';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs } from "firebase/firestore";

export default function LoginPage() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || !password) {
        setError("Iltimos, barcha maydonlarni to'ldiring.");
        return;
    }
    setIsLoading(true);
    setError('');

    try {
        const usersRef = collection(db, "users");
        const q = query(usersRef, where("phone", "==", phone), where("password", "==", password));
        
        const querySnapshot = await getDocs(q);
        
        if (querySnapshot.empty) {
            setError("Telefon raqam yoki parol xato.");
            setIsLoading(false);
        } else {
            // Assuming phone number is unique, so we just take the first result
            // In a real app, you'd handle session/token management here
            router.push('/dashboard');
        }
    } catch (err) {
        console.error("Error during login: ", err);
        setError("Kirishda xatolik yuz berdi. Iltimos, qayta urinib ko'ring.");
        setIsLoading(false);
    }
  }

  return (
      <Card className="w-full max-w-sm mx-auto shadow-xl">
        <CardHeader className="text-center space-y-4">
            <Link href="/" className="flex justify-center items-center gap-2 text-foreground hover:text-primary transition-colors">
                <Feather className="w-8 h-8 text-primary" />
                <h1 className="text-3xl font-bold">XusniXat</h1>
            </Link>
            <div className="space-y-1">
                <CardTitle className="text-2xl text-foreground/90">Hisobingizga kiring</CardTitle>
                <CardDescription>Davom etish uchun ma'lumotlarni kiriting</CardDescription>
            </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            {error && <p className="text-destructive text-sm text-center">{error}</p>}
            <div className="space-y-2">
              <Label htmlFor="phone">Telefon raqam</Label>
              <Input 
                id="phone" 
                type="tel" 
                placeholder="+998 90 123 45 67" 
                required 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Parol</Label>
              <Input 
                id="password" 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <Button type="submit" className="w-full mt-6" disabled={isLoading}>
              {isLoading ? <Loader2 className="animate-spin" /> : "Kirish"}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            Hisobingiz yo'qmi?{" "}
            <Link href="/signup" className="underline hover:text-primary">
              Ro'yxatdan o'tish
            </Link>
          </div>
        </CardContent>
      </Card>
  );
}
