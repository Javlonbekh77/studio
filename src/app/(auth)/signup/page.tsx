'use client';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Feather } from "lucide-react";
import Link from "next/link";

export default function SignupPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-sm mx-auto">
         <CardHeader className="text-center">
            <Link href="/" className="flex justify-center items-center gap-2 mb-4">
                <Feather className="w-8 h-8 text-primary" />
                <h1 className="text-2xl font-bold">XusniXat</h1>
            </Link>
            <CardTitle>Hisob yaratish</CardTitle>
            <CardDescription>O'rganishni boshlash uchun ro'yxatdan o'ting</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="first-name">Ism</Label>
                    <Input id="first-name" placeholder="Ali" required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="last-name">Familiya</Label>
                    <Input id="last-name" placeholder="Valiyev" required />
                </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Telefon raqam</Label>
              <Input id="phone" type="tel" placeholder="+998 90 123 45 67" required />
            </div>
             <div className="space-y-2">
              <Label htmlFor="age">Yosh</Label>
              <Input id="age" type="number" placeholder="7" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Parol</Label>
              <Input id="password" type="password" required />
            </div>
            <Button type="submit" className="w-full">
              Ro'yxatdan o'tish
            </Button>
          </form>
           <div className="mt-4 text-center text-sm">
            Hisobingiz bormi?{" "}
            <Link href="/login" className="underline">
              Kirish
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
