'use client';
import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Feather } from "lucide-react";
import Link from "next/link";
import { useRouter } from 'next/navigation';

export default function SignupPage() {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [phone, setPhone] = useState('');
    const [age, setAge] = useState('');
    const [password, setPassword] = useState('');
    const router = useRouter();

    const handleSignup = (e: React.FormEvent) => {
        e.preventDefault();
        if (!firstName || !lastName || !phone || !age || !password) {
            alert("Iltimos, barcha maydonlarni to'ldiring.");
            return;
        }
        // Simple redirect for now, without Firebase
        router.push('/dashboard');
    };

    return (
     <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-sm mx-auto shadow-xl">
         <CardHeader className="text-center space-y-4">
            <Link href="/" className="flex justify-center items-center gap-2 text-foreground hover:text-primary transition-colors">
                <Feather className="w-8 h-8 text-primary" />
                <h1 className="text-3xl font-bold">XusniXat</h1>
            </Link>
            <div className="space-y-1">
                <CardTitle className="text-2xl text-foreground/90">Hisob yaratish</CardTitle>
                <CardDescription>O'rganishni boshlash uchun ro'yxatdan o'ting</CardDescription>
            </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignup} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="first-name">Ism</Label>
                    <Input id="first-name" placeholder="Ali" required value={firstName} onChange={e => setFirstName(e.target.value)} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="last-name">Familiya</Label>
                    <Input id="last-name" placeholder="Valiyev" required value={lastName} onChange={e => setLastName(e.target.value)} />
                </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Telefon raqam</Label>
              <Input id="phone" type="tel" placeholder="+998 90 123 45 67" required value={phone} onChange={e => setPhone(e.target.value)} />
            </div>
             <div className="space-y-2">
              <Label htmlFor="age">Yosh</Label>
              <Input id="age" type="number" placeholder="7" required value={age} onChange={e => setAge(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Parol</Label>
              <Input id="password" type="password" required value={password} onChange={e => setPassword(e.target.value)} />
            </div>
            <Button type="submit" className="w-full">
              Ro'yxatdan o'tish
            </Button>
          </form>
           <div className="mt-4 text-center text-sm">
            Hisobingiz bormi?{" "}
            <Link href="/login" className="underline hover:text-primary">
              Kirish
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
