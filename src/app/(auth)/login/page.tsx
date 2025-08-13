'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Feather } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function LoginPage() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex items-center justify-center min-h-screen bg-background p-4"
    >
      <Card className="w-full max-w-sm mx-auto shadow-xl">
        <CardHeader className="text-center space-y-4">
            <Link href="/" className="flex justify-center items-center gap-2 text-primary-foreground/90 hover:text-primary transition-colors">
                <Feather className="w-8 h-8 text-primary" />
                <h1 className="text-3xl font-bold">XusniXat</h1>
            </Link>
            <div className="space-y-1">
                <CardTitle className="text-2xl">Hisobingizga kiring</CardTitle>
                <CardDescription>Davom etish uchun ma'lumotlarni kiriting</CardDescription>
            </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Telefon raqam</Label>
              <Input id="phone" type="tel" placeholder="+998 90 123 45 67" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Parol</Label>
              <Input id="password" type="password" required />
            </div>
          </div>
          <Button type="submit" className="w-full mt-6">
            Kirish
          </Button>
          <div className="mt-4 text-center text-sm">
            Hisobingiz yo'qmi?{" "}
            <Link href="/signup" className="underline hover:text-primary">
              Ro'yxatdan o'tish
            </Link>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
