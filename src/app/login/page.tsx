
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

export default function LoginPage() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const { login, loading, error, clearError } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    const success = await login(phone, password);
    if (success) {
        toast({
            title: "Muvaffaqiyat!",
            description: "Hisobingizga xush kelibsiz!",
        });
        router.push('/dashboard');
    }
  }

  return (
      <Card className="w-full max-w-sm mx-auto shadow-xl">
        <CardHeader className="text-center space-y-4">
            <Link href="/" className="flex flex-col justify-center items-center text-foreground hover:text-primary transition-colors" prefetch>
                <Feather className="w-8 h-8 text-primary" />
                <h1 className="text-4xl font-bold font-cursive mt-2">
                  <TypedAnimation />
                </h1>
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
                disabled={loading}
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
                disabled={loading}
              />
            </div>
            <motion.div
              whileTap={{ scale: 0.95 }}
            >
              <Button type="submit" className="w-full mt-6" disabled={loading}>
                {loading ? <Loader2 className="animate-spin" /> : "Kirish"}
              </Button>
            </motion.div>
          </form>
          <div className="mt-4 text-center text-sm">
            Hisobingiz yo'qmi?{" "}
            <Link href="/signup" className="underline hover:text-primary" prefetch>
              Ro'yxatdan o'tish
            </Link>
          </div>
        </CardContent>
      </Card>
  );
}
