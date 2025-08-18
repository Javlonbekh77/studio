
'use client';
import { Feather, Award } from 'lucide-react';
import { format } from "date-fns";
import { uz } from "date-fns/locale";
import { Chapter, chapters } from "@/lib/chapters";
import { cn } from '@/lib/utils';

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
        <div className="w-full max-w-none aspect-[1.414] p-2 sm:p-6 md:p-8 bg-white text-gray-800 border-8 border-yellow-400 relative flex flex-col justify-between items-center shadow-2xl bg-gradient-to-br from-slate-50 to-yellow-50/20 rounded-lg">
             {/* Decorative corners */}
            <div className="absolute top-1 left-1 w-8 h-8 sm:w-12 sm:h-12 border-t-2 border-l-2 sm:border-t-4 sm:border-l-4 border-yellow-300"></div>
            <div className="absolute top-1 right-1 w-8 h-8 sm:w-12 sm:h-12 border-t-2 border-r-2 sm:border-t-4 sm:border-r-4 border-yellow-300"></div>
            <div className="absolute bottom-1 left-1 w-8 h-8 sm:w-12 sm:h-12 border-b-2 border-l-2 sm:border-b-4 sm:border-l-4 border-yellow-300"></div>
            <div className="absolute bottom-1 right-1 w-8 h-8 sm:w-12 sm:h-12 border-b-2 border-r-2 sm:border-b-4 sm:border-r-4 border-yellow-300"></div>
             
             {/* Semi-transparent background letters */}
             <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
                <span className="font-cursive text-5xl sm:text-7xl md:text-9xl text-gray-200/20 select-none -rotate-12 break-words opacity-50">
                     {isFinal ? "G'alaba" : learnedLetters.replaceAll(',',' ')}
                </span>
             </div>

             <div className="relative z-10 text-center flex flex-col items-center h-full w-full">
                <div className="flex items-center gap-1 sm:gap-2 text-yellow-600">
                    <Feather className="w-3 h-3 sm:w-5 sm:h-5" />
                    <h1 className="text-[10px] sm:text-base font-bold font-cursive">HusniXat</h1>
                </div>

                <p className="text-xl sm:text-3xl md:text-4xl font-bold font-cursive text-yellow-500 my-1 sm:my-4 tracking-wider">{titleText}</p>
                
                <p className="text-[10px] sm:text-sm md:text-base text-gray-600">Ushbu sertifikat</p>
                <h2 className="text-base sm:text-xl md:text-2xl font-bold my-1 text-gray-800 break-words max-w-full px-1">{studentName}ga</h2>
                
                <div className="text-[9px] sm:text-xs md:text-sm max-w-full mx-auto text-gray-700 space-y-1 sm:space-y-2 my-auto px-1 sm:px-4">
                    <p>
                        {bodyText}
                    </p>
                    {!isFinal && (
                         <p className="font-cursive text-lg sm:text-2xl md:text-3xl tracking-widest my-1 sm:my-2 inline-block break-words max-w-full text-yellow-600">
                           {learnedLetters}
                        </p>
                    )}
                    <p className="font-semibold italic text-[8px] sm:text-[10px] md:text-xs px-1 sm:px-4">
                        {motivationalText}
                    </p>
                </div>


                <Award className="w-8 h-8 sm:w-12 sm:h-12 md:w-16 md:h-16 text-yellow-400 my-1 sm:my-4"/>

                 <div className="mt-auto w-full flex justify-between items-end text-[8px] sm:text-xs">
                    <div className="text-left">
                        <p className="font-bold font-cursive text-sm sm:text-base text-yellow-700">HusniXat.uz</p>
                        <p className="text-gray-500 text-[6px] sm:text-[10px]">Ta'lim platformasi</p>
                    </div>
                    <div className="text-center">
                        <p className="font-cursive text-xl sm:text-2xl -mb-1 sm:-mb-2 text-gray-700">J</p>
                        <p className="border-t border-gray-600 pt-1 px-2 sm:px-4 font-semibold text-[8px] sm:text-xs">Imzo</p>
                    </div>
                    <div className="text-right">
                        <p className="font-bold text-[8px] sm:text-xs">{format(date, 'd-MMMM, yyyy', { locale: uz })}</p>
                        <p className="text-gray-500 text-[6px] sm:text-[10px]">Berilgan sana</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
    
