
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
        <Card className="w-full max-w-none aspect-[1.414] p-4 sm:p-8 md:p-10 bg-white border-8 border-yellow-400 relative flex flex-col justify-between items-center shadow-2xl bg-gradient-to-br from-slate-50 to-yellow-50/20 text-gray-800">
             {/* Decorative corners */}
            <div className="absolute top-1 left-1 w-10 h-10 sm:w-14 sm:h-14 border-t-4 border-l-4 border-yellow-300"></div>
            <div className="absolute top-1 right-1 w-10 h-10 sm:w-14 sm:h-14 border-t-4 border-r-4 border-yellow-300"></div>
            <div className="absolute bottom-1 left-1 w-10 h-10 sm:w-14 sm:h-14 border-b-4 border-l-4 border-yellow-300"></div>
            <div className="absolute bottom-1 right-1 w-10 h-10 sm:w-14 sm:h-14 border-b-4 border-r-4 border-yellow-300"></div>
             
             {/* Semi-transparent background letters */}
             <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
                <span className="font-cursive text-6xl sm:text-7xl md:text-9xl text-gray-200/20 select-none -rotate-12 break-words opacity-50">
                     {isFinal ? "G'alaba" : learnedLetters.replaceAll(',',' ')}
                </span>
             </div>

             <div className="relative z-10 text-center flex flex-col items-center h-full w-full">
                <div className="flex items-center gap-2 text-yellow-600">
                    <Feather className="w-4 h-4 sm:w-6 sm:h-6" />
                    <h1 className="text-sm sm:text-lg font-bold font-cursive">HusniXat</h1>
                </div>

                <p className="text-2xl sm:text-4xl md:text-5xl font-bold font-cursive text-yellow-500 my-2 sm:my-5 tracking-wider">{titleText}</p>
                
                <p className="text-xs sm:text-base md:text-lg text-gray-600">Ushbu sertifikat</p>
                <h2 className="text-lg sm:text-2xl md:text-3xl font-bold my-1 text-gray-800 break-words max-w-full px-2">{studentName}ga</h2>
                
                <div className="text-xs sm:text-base md:text-lg max-w-full mx-auto text-gray-700 space-y-2 my-auto px-2 sm:px-4">
                    <p>
                        {bodyText}
                    </p>
                    {!isFinal && (
                         <p className="font-bold text-yellow-600 text-sm sm:text-lg md:text-xl tracking-widest my-1 sm:my-2 inline-block break-words max-w-full">
                           {learnedLetters}
                        </p>
                    )}
                    <p className="font-semibold italic text-[10px] sm:text-sm md:text-base px-2 sm:px-4">
                        {motivationalText}
                    </p>
                </div>


                <Award className="w-10 h-10 sm:w-14 sm:h-14 md:w-20 md:h-20 text-yellow-400 my-2 sm:my-5"/>

                 <div className="mt-auto w-full flex justify-between items-end text-xs sm:text-sm">
                    <div className="text-left">
                        <p className="font-bold font-cursive text-sm sm:text-lg text-yellow-700">HusniXat.uz</p>
                        <p className="text-gray-500 text-[8px] sm:text-xs">Ta'lim platformasi</p>
                    </div>
                    <div className="text-center">
                        <p className="font-cursive text-xl sm:text-3xl -mb-2 sm:-mb-3 text-gray-700">J</p>
                        <p className="border-t-2 border-gray-600 pt-1 px-2 sm:px-4 font-semibold text-[10px] sm:text-sm">Imzo</p>
                    </div>
                    <div className="text-right">
                        <p className="font-bold text-[10px] sm:text-sm">{format(date, 'd-MMMM, yyyy', { locale: uz })}</p>
                        <p className="text-gray-500 text-[8px] sm:text-xs">Berilgan sana</p>
                    </div>
                </div>
            </div>
        </Card>
    )
}
