
'use client';
import { Card } from "./ui/card";
import { Feather, Award } from 'lucide-react';
import { format } from "date-fns";
import { uz } from "date-fns/locale";

interface CertificateProps {
    studentName: string;
    chapterTitle: string;
    date: Date;
}

export function Certificate({ studentName, chapterTitle, date }: CertificateProps) {
    return (
        <Card className="w-full max-w-2xl aspect-[1.414] p-8 bg-slate-50 border-4 border-amber-400 relative flex flex-col justify-center items-center shadow-2xl">
             <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/az-subtle.png')] opacity-20"></div>
             
             <div className="relative z-10 text-center flex flex-col items-center">
                <div className="flex items-center gap-3 text-primary mb-4">
                    <Feather className="w-10 h-10" />
                    <h1 className="text-5xl font-bold font-cursive">HusniXat</h1>
                </div>

                <p className="text-xl text-muted-foreground mt-4">Ushbu sertifikat</p>
                <h2 className="text-4xl font-bold my-4 text-foreground">{studentName}ga</h2>
                <p className="text-xl max-w-md mx-auto text-muted-foreground">
                    <span className="font-bold text-foreground">"{chapterTitle}"</span> bo'limini muvaffaqiyatli yakunlab, undagi barcha harf va so'zlarni yozishni to'liq o'zlashtirganligi uchun taqdim etiladi.
                </p>

                <Award className="w-20 h-20 text-amber-400 my-8"/>

                 <div className="mt-auto w-full flex justify-between items-end text-sm">
                    <div className="text-left">
                        <p className="font-bold">HusniXat.uz</p>
                        <p className="text-muted-foreground">Ta'lim platformasi</p>
                    </div>
                     <div className="text-center">
                        <p className="font-cursive text-4xl -mb-4">J</p>
                        <p className="border-t border-foreground pt-1">Imzo</p>
                    </div>
                    <div className="text-right">
                        <p className="font-bold">{format(date, 'd-MMMM, yyyy', { locale: uz })}</p>
                        <p className="text-muted-foreground">Sana</p>
                    </div>
                </div>
            </div>
        </Card>
    )
}
