
'use client';
import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Feather, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth.tsx';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';
import { TypedAnimation } from '@/components/typed-animation';

export default function SignupPage() {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [phone, setPhone] = useState('');
    const [age, setAge] = useState('');
    const [password, setPassword] = useState('');
    const { signup, loading, error, clearError } = useAuth();
    const router = useRouter();
    const { toast } = useToast();

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (value.startsWith('+998 ')) {
            setPhone(value);
        } else if (value === '+998' || value.length < 4) {
            setPhone('+998 ');
        } else {
            setPhone('+998 ' + value.replace(/\+998\s*/, ''));
        }
    };

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        clearError();
        if (!firstName || !lastName || !phone || !age || !password) {
            // This should ideally be handled by form validation library
            return;
        }

        const success = await signup({
            firstName,
            lastName,
            phone,
            age: parseInt(age),
            password,
        });

        if (success) {
            toast({
                title: "Muvaffaqiyat!",
                description: "Hisobingiz yaratildi. Xush kelibsiz!",
            });
            router.push('/new?tab=dashboard');
        }
    };

    return (
      <Card className="w-full max-w-sm mx-auto shadow-xl bg-card/80 backdrop-blur-sm">
         <CardHeader className="text-center space-y-4">
            <Link href="/" className="flex flex-col justify-center items-center text-foreground hover:text-primary transition-colors" prefetch>
                <Feather className="w-8 h-8 text-primary" />
                 <TypedAnimation text="HusniXat" />
            </Link>
            <div className="space-y-1">
                <CardTitle className="text-2xl text-foreground/90">Hisob yaratish</CardTitle>
                <CardDescription>O'rganishni boshlash uchun ro'yxatdan o'ting</CardDescription>
            </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignup} className="space-y-4">
            {error && <p className="text-destructive text-sm text-center">{error}</p>}
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="first-name">Ism</Label>
                    <Input id="first-name" placeholder="Ali" required value={firstName} onChange={e => setFirstName(e.target.value)} disabled={loading} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="last-name">Familiya</Label>
                    <Input id="last-name" placeholder="Valiyev" required value={lastName} onChange={e => setLastName(e.target.value)} disabled={loading} />
                </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Telefon raqam</Label>
              <Input id="phone" type="tel" placeholder="90 123 45 67" required value={phone} 
                onFocus={() => { if (!phone) setPhone('+998 '); }}
                onChange={handlePhoneChange} 
                disabled={loading} />
            </div>
             <div className="space-y-2">
              <Label htmlFor="age">Yosh</Label>
              <Input id="age" type="number" placeholder="7" required value={age} onChange={e => setAge(e.target.value)} disabled={loading} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Parol</Label>
              <Input id="password" type="password" required value={password} onChange={e => setPassword(e.target.value)} disabled={loading} />
            </div>
             <motion.div
              whileTap={{ scale: 0.95 }}
            >
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="animate-spin" /> : "Ro'yxatdan o'tish"}
              </Button>
            </motion.div>
          </form>
           <div className="mt-4 text-center text-sm">
            Hisobingiz bormi?{" "}
            <Link href="/login" className="underline hover:text-primary" prefetch>
              Kirish
            </Link>
          </div>
        </CardContent>
      </Card>
  );
}
