
'use client';
import { Card } from "./ui/card";
import { Feather, Award } from 'lucide-react';
import { format } from "date-fns";
import { uz } from "date-fns/locale";
import { Chapter, chapters } from "@/lib/chapters";

interface CertificateProps {
    studentName: string;
    chapterTitle: string;
    date: Date;
}

const getChapterById = (title: string): Chapter | undefined => {
    return chapters.find(c => c.title === title);
}


export function Certificate({ studentName, chapterTitle, date }: CertificateProps) {
    const chapter = getChapterById(chapterTitle);
    const learnedLetters = chapter?.letters.join(', ') || '';

    return (
        <Card className="w-full max-w-4xl aspect-[1.414] p-8 md:p-12 bg-white border-8 border-amber-400 relative flex flex-col justify-center items-center shadow-2xl bg-gradient-to-br from-slate-50 to-amber-50/20">
             {/* Decorative corners */}
            <div className="absolute top-4 left-4 w-20 h-20 border-t-4 border-l-4 border-amber-300"></div>
            <div className="absolute top-4 right-4 w-20 h-20 border-t-4 border-r-4 border-amber-300"></div>
            <div className="absolute bottom-4 left-4 w-20 h-20 border-b-4 border-l-4 border-amber-300"></div>
            <div className="absolute bottom-4 right-4 w-20 h-20 border-b-4 border-r-4 border-amber-300"></div>
             
             {/* Semi-transparent background letters */}
             <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
                <span className="font-cursive text-9xl text-gray-200/20 select-none -rotate-12">
                     {learnedLetters.replaceAll(',',' ')}
                </span>
             </div>

             <div className="relative z-10 text-center flex flex-col items-center h-full">
                <div className="flex items-center gap-3 text-amber-600 mb-2">
                    <Feather className="w-8 h-8" />
                    <h1 className="text-4xl font-bold font-cursive">HusniXat</h1>
                </div>

                <p className="text-4xl md:text-6xl font-bold font-cursive text-amber-500 my-4 tracking-wider">SERTIFIKAT</p>
                
                <p className="text-lg md:text-xl text-gray-600 mt-4">Ushbu sertifikat</p>
                <h2 className="text-3xl md:text-5xl font-bold my-4 text-gray-800">{studentName}ga</h2>
                
                <div className="text-lg md:text-xl max-w-2xl mx-auto text-gray-700 space-y-4 my-auto">
                    <p>
                        <span className="font-bold text-gray-800">"{chapterTitle}"</span> bo'limi doirasida
                        <br/>
                        <span className="font-bold text-amber-600 text-2xl tracking-widest my-2 inline-block">
                           {learnedLetters}
                        </span>
                        <br/>
                        harflarini muvaffaqiyatli o'zlashtirganligi uchun taqdim etiladi.
                    </p>
                    <p className="font-semibold italic">
                        Siz ushbu bo‘limdagi barcha harflarni muvaffaqiyatli o‘zlashtirdingiz va endi ularni erkin yozishingiz mumkin. Har bir harf sizning mahoratingiz aksi, har bir so'z esa ijodingiz ifodasidir. Husnixat yo‘lingizda olg‘a qadam tashladingiz!
                    </p>
                </div>


                <Award className="w-24 h-24 text-amber-400 my-6"/>

                 <div className="mt-auto w-full flex justify-between items-end text-sm md:text-base">
                    <div className="text-left">
                        <p className="font-bold font-cursive text-xl text-amber-700">HusniXat.uz</p>
                        <p className="text-gray-500">Ta'lim platformasi</p>
                    </div>
                    <div className="text-center">
                        <p className="font-cursive text-5xl -mb-5 text-gray-700">J</p>
                        <p className="border-t-2 border-gray-600 pt-1 px-4 font-semibold">Imzo</p>
                    </div>
                    <div className="text-right">
                        <p className="font-bold">{format(date, 'd-MMMM, yyyy', { locale: uz })}</p>
                        <p className="text-gray-500">Berilgan sana</p>
                    </div>
                </div>
            </div>
        </Card>
    )
}
