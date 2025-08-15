
'use client';
import { Card } from "./ui/card";
import { Feather, Award } from 'lucide-react';
import { format } from "date-fns";
import { uz } from "date-fns/locale";
import { Chapter, chapters } from "@/lib/chapters";

interface CertificateProps {
    studentName: string;
    chapterTitle?: string;
    date: Date;
    isFinal?: boolean;
}

const getChapterByTitle = (title?: string): Chapter | undefined => {
    if (!title) return undefined;
    return chapters.find(c => c.title === title);
}


export function Certificate({ studentName, chapterTitle, date, isFinal = false }: CertificateProps) {
    const chapter = getChapterByTitle(chapterTitle);
    const learnedLetters = isFinal 
        ? "barcha harflarni" 
        : chapter?.letters.join(', ') || '';

    const titleText = isFinal ? "Bitiruv Sertifikati" : "SERTIFIKAT";
    const bodyText = isFinal ? 
        `HusniXat o'quv platformasidagi barcha bo'limlarni muvaffaqiyatli yakunlab, o'zbek alifbosining barcha harflarini chiroyli yozish mahoratini egallaganligi uchun taqdim etiladi.`
        :
        `"${chapterTitle}" bo'limi doirasida quyidagi harflarni muvaffaqiyatli o'zlashtirganligi uchun taqdim etiladi:`;
    
    const motivationalText = isFinal ? 
        `Bu yutuq sizning tirishqoqligingiz va bilimga intilishingizning yorqin dalilidir. Oldinda sizni yanada ulkan marralar kutmoqda. O'rganishdan to'xtamang!`
        :
        `Har bir harf sizning mahoratingiz aksi, har bir so'z esa ijodingiz ifodasidir. Husnixat yo‘lingizda olg‘a qadam tashladingiz!`;


    return (
        <Card className="w-full max-w-none aspect-[1.414] p-4 sm:p-6 md:p-8 bg-white border-8 border-yellow-400 relative flex flex-col justify-between items-center shadow-2xl bg-gradient-to-br from-slate-50 to-yellow-50/20 text-gray-800">
             {/* Decorative corners */}
            <div className="absolute top-2 left-2 w-8 h-8 sm:w-12 sm:h-12 border-t-4 border-l-4 border-yellow-300"></div>
            <div className="absolute top-2 right-2 w-8 h-8 sm:w-12 sm:h-12 border-t-4 border-r-4 border-yellow-300"></div>
            <div className="absolute bottom-2 left-2 w-8 h-8 sm:w-12 sm:h-12 border-b-4 border-l-4 border-yellow-300"></div>
            <div className="absolute bottom-2 right-2 w-8 h-8 sm:w-12 sm:h-12 border-b-4 border-r-4 border-yellow-300"></div>
             
             {/* Semi-transparent background letters */}
             <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
                <span className="font-cursive text-4xl sm:text-6xl md:text-8xl text-gray-200/20 select-none -rotate-12 break-words opacity-50">
                     {isFinal ? "G'alaba" : learnedLetters.replaceAll(',',' ')}
                </span>
             </div>

             <div className="relative z-10 text-center flex flex-col items-center h-full w-full">
                <div className="flex items-center gap-1 sm:gap-2 text-yellow-600">
                    <Feather className="w-3 h-3 sm:w-4" />
                    <h1 className="text-[10px] sm:text-xs md:text-sm font-bold font-cursive">HusniXat</h1>
                </div>

                <p className="text-lg sm:text-2xl md:text-3xl font-bold font-cursive text-yellow-500 my-1 sm:my-2 tracking-wider">{titleText}</p>
                
                <p className="text-[8px] sm:text-[10px] md:text-xs text-gray-600">Ushbu sertifikat</p>
                <h2 className="text-sm sm:text-lg md:text-xl font-bold my-1 text-gray-800 break-words max-w-full px-2">{studentName}ga</h2>
                
                <div className="text-[8px] sm:text-[10px] md:text-xs max-w-full mx-auto text-gray-700 space-y-1 my-auto px-2">
                    <p>
                        {bodyText}
                    </p>
                    {!isFinal && (
                         <p className="font-bold text-yellow-600 text-[9px] sm:text-sm md:text-base tracking-widest my-1 inline-block break-words max-w-full">
                           {learnedLetters}
                        </p>
                    )}
                    <p className="font-semibold italic text-[7px] sm:text-[9px] md:text-[11px]">
                        {motivationalText}
                    </p>
                </div>


                <Award className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-yellow-400 my-1 sm:my-2"/>

                 <div className="mt-auto w-full flex justify-between items-end text-[7px] sm:text-[10px]">
                    <div className="text-left">
                        <p className="font-bold font-cursive text-[9px] sm:text-sm text-yellow-700">HusniXat.uz</p>
                        <p className="text-gray-500 text-[6px] sm:text-[9px]">Ta'lim platformasi</p>
                    </div>
                    <div className="text-center">
                        <p className="font-cursive text-base sm:text-xl -mb-2 sm:-mb-3 text-gray-700">J</p>
                        <p className="border-t-2 border-gray-600 pt-1 px-2 font-semibold text-[7px] sm:text-[10px]">Imzo</p>
                    </div>
                    <div className="text-right">
                        <p className="font-bold text-[7px] sm:text-[10px]">{format(date, 'd-MMMM, yyyy', { locale: uz })}</p>
                        <p className="text-gray-500 text-[6px] sm:text-[9px]">Berilgan sana</p>
                    </div>
                </div>
            </div>
        </Card>
    )
}
