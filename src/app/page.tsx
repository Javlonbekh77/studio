'use client';
import { Button } from '@/components/ui/button';
import { ArrowRight, Feather, Star, CheckCircle } from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
            <Feather className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold">XusniXat</h1>
        </div>
        <nav className="flex items-center gap-2 sm:gap-4">
            <Button variant="ghost" asChild>
                <Link href="/login">Kirish</Link>
            </Button>
            <Button asChild>
                <Link href="/signup">Ro'yxatdan o'tish</Link>
            </Button>
        </nav>
      </header>

      <main className="flex-1 flex items-center">
        <div
          className="container mx-auto px-4 sm:px-6 lg:px-8 text-center"
        >
          <h1
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-foreground"
          >
            <span className="text-primary">XusniXat</span> yordamida yozishni
            <br />
            o'yin bilan o'rganing
          </h1>
          <p
            className="mt-4 max-w-3xl mx-auto text-lg sm:text-xl text-muted-foreground"
          >
            Farzandingiz uchun interaktiv va qiziqarli o'quv platformasi. Har bir harfni chizishdan zavqlaning va sun'iy intellekt yordamida o'z yutuqlaringizni real vaqtda kuzatib boring!
          </p>
          <div className="mt-8 flex justify-center">
            <Button size="lg" asChild className="text-lg shadow-lg hover:shadow-primary/50 transition-shadow">
              <Link href="/dashboard">
                Mashg'ulotni Boshlash <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 bg-card rounded-xl shadow-sm border transition-all duration-300 hover:shadow-lg hover:border-primary hover:-translate-y-1 cursor-default">
                <div className="flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 text-primary mx-auto mb-4">
                    <Feather className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold">Interaktiv Mashqlar</h3>
                <p className="mt-2 text-muted-foreground text-sm">Harflarni to'g'ri chizishni o'rgatuvchi aqlli andozalar va real vaqtli tahlil.</p>
            </div>
             <div className="p-6 bg-card rounded-xl shadow-sm border transition-all duration-300 hover:shadow-lg hover:border-primary hover:-translate-y-1 cursor-default">
                <div className="flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 text-primary mx-auto mb-4">
                    <Star className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold">O'yinlashtirilgan Tizim</h3>
                <p className="mt-2 text-muted-foreground text-sm">Ballar, yutuqlar va yangi bosqichlar bilan o'rganish jarayonini motivatsiyaga to'ldiring.</p>
            </div>
             <div className="p-6 bg-card rounded-xl shadow-sm border transition-all duration-300 hover:shadow-lg hover:border-primary hover:-translate-y-1 cursor-default">
                <div className="flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 text-primary mx-auto mb-4">
                    <CheckCircle className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold">Doimiy Rivojlanish</h3>
                <p className="mt-2 text-muted-foreground text-sm">Statistika sahifasi orqali yutuqlaringizni kuzatib boring va o'sishni his qiling.</p>
            </div>
          </div>
        </div>
      </main>
       <footer className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-muted-foreground">
        © {new Date().getFullYear()} XusniXat. Barcha huquqlar himoyalangan.
      </footer>
    </div>
  );
}
