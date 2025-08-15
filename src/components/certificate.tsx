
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
        `HusniXat o'quv platformasidagi barcha bo'limlarni muvaffaqiyatli yakunlab, o'zbek alifbosining barcha harflarini chiroyli va to'g'ri yozish mahoratini egallaganligi uchun taqdim etiladi.`
        :
        `"${chapterTitle}" bo'limi doirasida, quyidagi harflarni muvaffaqiyatli o'zlashtirganligi uchun taqdim etiladi:`;
    
    const motivationalText = isFinal ? 
        `Bu yutuq sizning tirishqoqligingiz, sabringiz va bilimga bo'lgan intilishingizning yorqin dalilidir. Endi siz nafaqat harflarni, balki o'z fikrlaringizni ham go'zal va erkin ifoda eta olasiz. Oldinda sizni yanada ulkan marralar kutmoqda. Hech qachon o'rganishdan to'xtamang!`
        :
        `Siz ushbu bo‘limdagi barcha harflarni muvaffaqiyatli o‘zlashtirdingiz va endi ularni erkin yozishingiz mumkin. Har bir harf sizning mahoratingiz aksi, har bir so'z esa ijodingiz ifodasidir. Husnixat yo‘lingizda olg‘a qadam tashladingiz!`;


    return (
        <Card className="w-full max-w-none aspect-[1.414] p-6 sm:p-8 md:p-12 bg-white border-8 border-yellow-400 relative flex flex-col justify-between items-center shadow-2xl bg-gradient-to-br from-slate-50 to-yellow-50/20 text-gray-800">
             {/* Decorative corners */}
            <div className="absolute top-4 left-4 w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 border-t-4 border-l-4 border-yellow-300"></div>
            <div className="absolute top-4 right-4 w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 border-t-4 border-r-4 border-yellow-300"></div>
            <div className="absolute bottom-4 left-4 w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 border-b-4 border-l-4 border-yellow-300"></div>
            <div className="absolute bottom-4 right-4 w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 border-b-4 border-r-4 border-yellow-300"></div>
             
             {/* Semi-transparent background letters */}
             <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
                <span className="font-cursive text-7xl sm:text-8xl md:text-9xl text-gray-200/20 select-none -rotate-12 break-words">
                     {isFinal ? "G'alaba" : learnedLetters.replaceAll(',',' ')}
                </span>
             </div>

             <div className="relative z-10 text-center flex flex-col items-center h-full w-full">
                <div className="flex items-center gap-2 sm:gap-3 text-yellow-600 mb-2">
                    <Feather className="w-6 h-6 sm:w-8 sm:h-8" />
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-cursive">HusniXat</h1>
                </div>

                <p className="text-3xl sm:text-5xl md:text-6xl font-bold font-cursive text-yellow-500 my-2 sm:my-4 tracking-wider">{titleText}</p>
                
                <p className="text-md sm:text-lg md:text-xl text-gray-600 mt-2 sm:mt-4">Ushbu sertifikat</p>
                <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold my-2 sm:my-4 text-gray-800 break-words">{studentName}ga</h2>
                
                <div className="text-base sm:text-lg md:text-xl max-w-3xl mx-auto text-gray-700 space-y-2 sm:space-y-4 my-auto">
                    <p>
                        {bodyText}
                    </p>
                    {!isFinal && (
                         <p className="font-bold text-yellow-600 text-xl sm:text-2xl md:text-3xl tracking-widest my-2 inline-block break-words">
                           {learnedLetters}
                        </p>
                    )}
                    <p className="font-semibold italic text-sm sm:text-base md:text-lg">
                        {motivationalText}
                    </p>
                </div>


                <Award className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 text-yellow-400 my-4 sm:my-6"/>

                 <div className="mt-auto w-full flex justify-between items-end text-xs sm:text-sm md:text-base">
                    <div className="text-left">
                        <p className="font-bold font-cursive text-lg sm:text-xl text-yellow-700">HusniXat.uz</p>
                        <p className="text-gray-500">Ta'lim platformasi</p>
                    </div>
                    <div className="text-center">
                        <p className="font-cursive text-4xl sm:text-5xl -mb-3 sm:-mb-5 text-gray-700">J</p>
                        <p className="border-t-2 border-gray-600 pt-1 px-2 sm:px-4 font-semibold">Imzo</p>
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
