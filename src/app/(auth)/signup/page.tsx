'use client';
import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Feather } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useRouter } from 'next/navigation';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';


export default function SignupPage() {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [phone, setPhone] = useState('');
    const [age, setAge] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();
    const { toast } = useToast();


    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!firstName || !lastName || !phone || !age || !password) {
            toast({
                title: "Xatolik",
                description: "Iltimos, barcha maydonlarni to'ldiring.",
                variant: "destructive",
            });
            return;
        }
        setIsLoading(true);

        // We'll use the phone number to create a unique email address
        const email = `${phone.replace(/\s+/g, '')}@xusnixat.com`;

        try {
            // Create user in Firebase Auth
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // Create user document in Firestore
            await setDoc(doc(db, "users", user.uid), {
                uid: user.uid,
                firstName,
                lastName,
                phone,
                age: parseInt(age),
                email,
                createdAt: new Date(),
            });

            toast({
                title: "Muvaffaqiyatli!",
                description: "Hisobingiz yaratildi. Xush kelibsiz!",
            });
            
            router.push('/dashboard');

        } catch (error: any) {
            let errorMessage = "Ro'yxatdan o'tishda xatolik yuz berdi.";
            if (error.code === 'auth/email-already-in-use') {
                errorMessage = "Bu telefon raqami allaqachon ro'yxatdan o'tgan.";
            } else if (error.code === 'auth/weak-password') {
                errorMessage = "Parol juda oddiy. Iltimos, kamida 6 ta belgidan iborat parol tanlang.";
            }
            
            toast({
                title: "Xatolik",
                description: errorMessage,
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
     <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex items-center justify-center min-h-screen bg-background p-4"
    >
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
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Ro\'yxatdan o\'tilmoqda...' : 'Ro\'yxatdan o\'tish'}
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
    </motion.div>
  );
}
