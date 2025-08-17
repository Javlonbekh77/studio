
'use client';
import { Button } from '@/components/ui/button';
import { ArrowRight, Feather, Star, CheckCircle, Pencil, Target, Users, BookOpen, Wand2, Trophy, Menu } from 'lucide-react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { Certificate } from '@/components/certificate';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { chapters } from '@/lib/chapters';
import { useRef, useState } from 'react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { ThemeSwitcher } from '@/components/theme-switcher';
import { TypedAnimation } from '@/components/typed-animation';


const FeatureCard = ({ icon, title, description, index }: { icon: React.ReactNode, title: string, description: string, index: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 50 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, delay: index * 0.1 }}
    className="p-8 bg-card rounded-2xl shadow-sm border transition-all duration-300 hover:shadow-xl hover:border-primary hover:-translate-y-2 cursor-default"
  >
    <div className="flex items-center justify-center h-16 w-16 rounded-full bg-primary/10 text-primary mx-auto mb-6">
      {icon}
    </div>
    <h3 className="text-2xl font-bold text-center">{title}</h3>
    <p className="mt-4 text-muted-foreground text-center">{description}</p>
  </motion.div>
);

const ParallaxSection = ({ children, className }: { children: React.ReactNode, className?: string }) => {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start end", "end start"]
    });
    const y = useTransform(scrollYProgress, [0, 1], ["-20%", "20%"]);

    return (
        <section ref={ref} className={cn("relative overflow-hidden", className)}>
            <motion.div className="absolute inset-0 bg-cover bg-center z-[-1]" style={{ y, backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23d4af37\' fill-opacity=\'0.05\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }} />
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
                {children}
            </div>
        </section>
    );
};


export default function HomePage() {
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 flex justify-between items-center">
        <Link href={user ? "/dashboard" : "/"} className="flex items-center gap-3" prefetch>
            <Feather className="w-8 h-8 text-primary" />
            <span className="text-4xl font-bold font-cursive text-primary">
              <TypedAnimation />
            </span>
        </Link>
        <nav className={cn(isMobile ? "hidden" : "flex", "items-center gap-2 sm:gap-4")}>
            <ThemeSwitcher />
            {user ? (
                 <Button asChild>
                    <Link href="/dashboard" prefetch>Boshqaruv Paneli</Link>
                </Button>
            ) : (
                <>
                    <Button variant="ghost" asChild>
                        <Link href="/login" prefetch>Kirish</Link>
                    </Button>
                    <Button asChild>
                        <Link href="/signup" prefetch>Ro'yxatdan o'tish</Link>
                    </Button>
                </>
            )}
        </nav>
         {isMobile && (
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                    <Button variant="ghost" size="icon">
                        <Menu className="h-6 w-6" />
                        <span className="sr-only">Menyuni ochish</span>
                    </Button>
                </SheetTrigger>
                <SheetContent side="right">
                    <div className="flex flex-col gap-4 pt-10">
                        {user ? (
                             <Button asChild onClick={() => setMobileMenuOpen(false)}>
                                <Link href="/dashboard" prefetch>Boshqaruv Paneli</Link>
                            </Button>
                        ): (
                             <>
                                <Button asChild variant="outline" onClick={() => setMobileMenuOpen(false)}>
                                    <Link href="/login" prefetch>Kirish</Link>
                                </Button>
                                <Button asChild onClick={() => setMobileMenuOpen(false)}>
                                    <Link href="/signup" prefetch>Ro'yxatdan o'tish</Link>
                                </Button>
                             </>
                        )}
                       <div className='pt-4'>
                         <ThemeSwitcher />
                       </div>
                    </div>
                </SheetContent>
            </Sheet>
        )}
      </header>

      <main className="flex-1">
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 text-center py-20 sm:py-32">
            <motion.h1
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
                className="font-extrabold tracking-tight text-foreground"
            >
                <span className="block font-cursive text-primary text-6xl sm:text-8xl md:text-9xl mb-4">
                  <TypedAnimation />
                </span>
                <span className="text-4xl sm:text-5xl">yordamida erkin yozishni o'rganing</span>
            </motion.h1>
            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.7, delay: 0.3 }}
                className="mt-6 max-w-3xl mx-auto text-lg sm:text-xl text-muted-foreground"
            >
                Farzandingiz uchun interaktiv va qiziqarli o'quv platformasi. Har bir harfni chizishdan zavqlaning va sun'iy intellekt yordamida o'z yutuqlaringizni real vaqtda kuzatib boring!
            </motion.p>
            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.6 }}
                className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center"
            >
                <Button size="lg" asChild className="text-lg shadow-lg hover:shadow-primary/50 transition-shadow w-full sm:w-auto">
                <Link href={user ? "/dashboard" : "/signup"} prefetch>
                    {user ? 'Boshqaruv Paneli' : "Mashg'ulotni Boshlash"} <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
                </Button>
            </motion.div>
        </section>

        <ParallaxSection>
                <div className="text-center mb-16">
                     <h2 className="text-4xl sm:text-5xl font-bold">Qanday ishlaydi?</h2>
                     <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">Atigi uch oddiy qadam bilan farzandingiz yozishni o'rganishni boshlaydi.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center relative">
                    <div className="absolute top-1/2 left-0 w-full h-1 bg-border hidden md:block"></div>
                     <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1}}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="relative z-10 p-6 bg-card rounded-xl border"
                     >
                        <div className="relative flex items-center justify-center h-16 w-16 rounded-full bg-primary text-primary-foreground mx-auto mb-6 text-2xl font-bold">1</div>
                        <h3 className="text-xl font-bold">Bosqichni tanlang</h3>
                        <p className="text-muted-foreground mt-2">Alifbodagi harflardan yoki sodda so'zlardan birini tanlab, mashg'ulotni boshlang.</p>
                    </motion.div>
                     <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1}}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                        className="relative z-10 p-6 bg-card rounded-xl border"
                     >
                        <div className="relative flex items-center justify-center h-16 w-16 rounded-full bg-primary text-primary-foreground mx-auto mb-6 text-2xl font-bold">2</div>
                        <h3 className="text-xl font-bold">Namunaga taqlid qiling</h3>
                        <p className="text-muted-foreground mt-2">Interaktiv doskada namuna ustidan chizib, harf yoki so'z shaklini o'rganing.</p>
                    </motion.div>
                     <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1}}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.5 }}
                        className="relative z-10 p-6 bg-card rounded-xl border"
                     >
                        <div className="relative flex items-center justify-center h-16 w-16 rounded-full bg-primary text-primary-foreground mx-auto mb-6 text-2xl font-bold">3</div>
                        <h3 className="text-xl font-bold">Natijani tahlil qiling</h3>
                        <p className="text-muted-foreground mt-2">Aqlli tizimimiz ishingizni baholaydi va keyingi urinish uchun maslahatlar beradi.</p>
                    </motion.div>
                </div>
        </ParallaxSection>

        <ParallaxSection className="bg-muted/50">
            <div className="text-center mb-16">
                    <h2 className="text-4xl sm:text-5xl font-bold">Afzalliklarimiz</h2>
                    <p className="mt-4 text-lg text-muted-foreground">Nima uchun HusniXat eng yaxshi tanlov?</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
                <FeatureCard
                    index={0}
                    icon={<Wand2 className="h-8 w-8" />}
                    title="Interaktiv Mashqlar"
                    description="Harflarni to'g'ri chizishni o'rgatuvchi aqlli andozalar va real vaqtli tahlil."
                />
                <FeatureCard
                    index={1}
                    icon={<Trophy className="h-8 w-8" />}
                    title="O'yinlashtirilgan Tizim"
                    description="Ballar, yutuqlar va yangi bosqichlar bilan o'rganish jarayonini motivatsiyaga to'ldiring."
                />
                <FeatureCard
                    index={2}
                    icon={<BookOpen className="h-8 w-8" />}
                    title="Doimiy Rivojlanish"
                    description="Statistika sahifasi orqali yutuqlaringizni kuzatib boring va o'sishni his qiling."
                />
            </div>
        </ParallaxSection>
        
         <ParallaxSection>
            <div className="text-center mb-16">
                    <h2 className="text-4xl sm:text-5xl font-bold">HusniXat kimlar uchun?</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 text-center">
                <motion.div initial={{ opacity: 0, x: -50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{once: true}} transition={{ duration: 0.5, delay: 0 }}>
                    <Users className="h-16 w-16 mx-auto text-primary mb-4" />
                    <h3 className="text-2xl font-semibold">Maktabgacha yoshdagi bolalar</h3>
                    <p className="text-muted-foreground mt-2 max-w-xs mx-auto">Harflar bilan endi tanishayotgan kichkintoylar uchun ilk qadamlar.</p>
                </motion.div>
                <motion.div initial={{ opacity: 0, x: -50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{once: true}} transition={{ duration: 0.5, delay: 0.2 }}>
                    <Pencil className="h-16 w-16 mx-auto text-primary mb-4" />
                    <h3 className="text-2xl font-semibold">Boshlang'ich sinf o'quvchilari</h3>
                    <p className="text-muted-foreground mt-2 max-w-xs mx-auto">Yozuvini chiroyli va bexato qilishni xohlaydigan o'quvchilar.</p>
                </motion.div>
                <motion.div initial={{ opacity: 0, x: -50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{once: true}} transition={{ duration: 0.5, delay: 0.4 }}>
                    <Target className="h-16 w-16 mx-auto text-primary mb-4" />
                    <h3 className="text-2xl font-semibold">Ota-onalar va o'qituvchilar</h3>
                    <p className="text-muted-foreground mt-2 max-w-xs mx-auto">Farzandining bilim olish jarayonini qiziqarli va samarali qilishni istaganlar.</p>
                </motion.div>
            </div>
        </ParallaxSection>

        <ParallaxSection className="bg-muted/50">
            <div className="text-center mb-16">
                    <h2 className="text-4xl sm:text-5xl font-bold">Yutuqlar va Maqtovlar</h2>
                    <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">Har bir bosqichni muvaffaqiyatli yakunlab, shunday chiroyli sertifikatlarga ega bo'ling!</p>
            </div>
            <Carousel
                opts={{
                    align: "start",
                    loop: true,
                }}
                className="w-full max-w-sm sm:max-w-xl md:max-w-3xl lg:max-w-5xl mx-auto"
            >
                <CarouselContent className="-ml-4">
                    {chapters.map((chapter) => (
                        <CarouselItem key={chapter.id} className="pl-4">
                            <div className="p-1">
                                <Certificate 
                                    studentName="Aliyev Vali"
                                    chapterTitle={chapter.title}
                                    date={new Date()}
                                    isFinal={false}
                                />
                            </div>
                        </CarouselItem>
                    ))}
                        <CarouselItem className="pl-4">
                        <div className="p-1">
                            <Certificate 
                                studentName="Aliyev Vali"
                                isFinal={true}
                                date={new Date()}
                            />
                        </div>
                    </CarouselItem>
                </CarouselContent>
                <CarouselPrevious className="ml-12 hidden sm:flex" />
                <CarouselNext className="mr-12 hidden sm:flex" />
            </Carousel>
        </ParallaxSection>
      </main>
       <footer className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-muted-foreground border-t">
        © {new Date().getFullYear()} HusniXat. Barcha huquqlar himoyalangan.
      </footer>
    </div>
  );
}
