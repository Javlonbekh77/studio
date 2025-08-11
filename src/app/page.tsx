'use client';

import { useState, useRef, type RefObject } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { DrawingCanvas, type DrawingCanvasRef } from '@/components/drawing-canvas';
import { UZBEK_ALPHABET } from '@/components/letter-template';
import { Eraser, PenLine, Sparkles, Award } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { compareImages } from '@/app/actions';

type AnalysisResult = {
  score: number;
  feedback: string;
};

export default function Home() {
  const [strokeColor, setStrokeColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(5);
  const [selectedLetter, setSelectedLetter] = useState('A');
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

  const canvasRef: RefObject<DrawingCanvasRef> = useRef(null);
  const templateRef = useRef<HTMLSpanElement>(null);
  const { toast } = useToast();

  const handleClear = () => {
    canvasRef.current?.clearCanvas();
    setAnalysis(null);
  };

  const handleCheck = async () => {
    if (!canvasRef.current || !templateRef.current) return;

    const userDrawingDataUrl = canvasRef.current.getCanvasDataURL();

    if (userDrawingDataUrl === 'data:image/png;base64,empty.png') {
        toast({
            variant: 'destructive',
            title: 'Xatolik',
            description: 'Iltimos, tekshirishdan oldin harfni chizing.',
        });
        return;
    }

    setIsLoading(true);
    setAnalysis(null);

    try {
        const { toPng } = await import('html-to-image');
        const templateElement = templateRef.current;
        
        templateElement.classList.remove('text-transparent');
        templateElement.classList.add('text-black');

        const templateDataUri = await toPng(templateElement, { 
            canvasWidth: 500, 
            canvasHeight: 500,
            backgroundColor: 'white',
            fontFamily: 'cursive',
        });

        templateElement.classList.add('text-transparent');
        templateElement.classList.remove('text-black');

        const { score } = await compareImages(userDrawingDataUrl, templateDataUri);

        let feedback = "Yaxshi harakat! Mashq qilishda davom eting.";
        if (score > 90) {
            feedback = "Ajoyib! Siz deyarli mukammal chizdingiz!";
        } else if (score > 70) {
            feedback = "Juda yaxshi! Yana bir oz mashq qilsangiz, mukammal bo'ladi.";
        } else if (score > 50) {
            feedback = "Yaxshi urinish. Harfning shakliga ko'proq e'tibor bering.";
        } else {
            feedback = "Qayta urinib ko'ring. Harf qolipiga diqqat bilan qarang.";
        }

        setAnalysis({ score, feedback });

    } catch (error) {
        console.error('Error during analysis:', error);
        toast({
            variant: 'destructive',
            title: 'Xatolik',
            description: 'Tahlil qilishda xatolik yuz berdi. Iltimos, keyinroq qayta urinib ko\'ring.',
        });
    } finally {
        setIsLoading(false);
    }
  };
  
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-lg mx-auto">
        <header className="mb-6 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold font-headline text-primary-foreground/90 flex items-center justify-center gap-2">
            <PenLine className="w-8 h-8 sm:w-10 sm:h-10 text-primary" />
            XusniXat
          </h1>
          <p className="text-muted-foreground mt-2 text-base sm:text-lg">
            Yozma harflarni chiroyli qilib chizishni mashq qiling!
          </p>
        </header>

        <Card className="w-full shadow-lg">
          <CardHeader>
             <CardTitle className="text-center text-2xl font-semibold" style={{ fontFamily: 'cursive' }}>"{selectedLetter}" harfini chizing</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className='space-y-2'>
                    <Label htmlFor="letter-select">Harf</Label>
                     <Select value={selectedLetter} onValueChange={(value) => {
                        setSelectedLetter(value);
                        handleClear();
                     }}>
                        <SelectTrigger id="letter-select">
                            <SelectValue placeholder="Harfni tanlang" />
                        </SelectTrigger>
                        <SelectContent>
                            {UZBEK_ALPHABET.map(letter => (
                                <SelectItem key={letter} value={letter}>{letter}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <div
              className="relative w-full aspect-square rounded-lg overflow-hidden bg-white shadow-inner border"
              aria-label="Drawing area"
            >
              <div
                className="absolute inset-0 w-full h-full flex items-center justify-center pointer-events-none"
                aria-hidden="true"
              >
                  <span
                    ref={templateRef}
                    style={{ fontFamily: 'cursive' }}
                    className={cn(
                      'text-[300px] font-bold',
                      'text-transparent bg-clip-text',
                      'bg-repeat bg-[length:12px_12px]',
                      'bg-[radial-gradient(circle_at_center,hsl(var(--border))_2px,transparent_2px)]',
                      'transition-colors duration-200'
                    )}
                  >
                      {selectedLetter}
                  </span>
              </div>
              <DrawingCanvas ref={canvasRef} width={500} height={500} strokeColor={strokeColor} strokeWidth={strokeWidth} />
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 items-center">
                <div className="space-y-2">
                    <Label htmlFor="stroke-color">Rang</Label>
                    <Select value={strokeColor} onValueChange={setStrokeColor}>
                        <SelectTrigger id="stroke-color">
                            <SelectValue placeholder="Select color" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="#000000">Qora</SelectItem>
                            <SelectItem value="#e53e3e">Qizil</SelectItem>
                            <SelectItem value="#3182ce">Ko'k</SelectItem>
                            <SelectItem value="#38a169">Yashil</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="stroke-width">Qalinligi: {strokeWidth}px</Label>
                    <Slider
                        id="stroke-width"
                        min={1}
                        max={20}
                        step={1}
                        value={[strokeWidth]}
                        onValueChange={(value) => setStrokeWidth(value[0])}
                    />
                </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4">
              <Button variant="outline" onClick={handleClear}>
                <Eraser className="mr-2 h-4 w-4" />
                Tozalash
              </Button>
               <Button onClick={handleCheck} disabled={isLoading}>
                {isLoading ? (
                    <>
                        <span className="animate-spin mr-2">
                            <Sparkles className="h-4 w-4" />
                        </span>
                        Tekshirilmoqda...
                    </>
                ) : (
                    <>
                        <Sparkles className="mr-2 h-4 w-4" />
                        Tekshirish
                    </>
                )}
                </Button>
            </div>
            
            {analysis && (
                 <Alert className="mt-4">
                    <Award className="h-4 w-4" />
                    <AlertTitle>Natija ( {analysis.score} / 100 )</AlertTitle>
                    <AlertDescription>
                        {analysis.feedback}
                    </AlertDescription>
                </Alert>
            )}
          </CardContent>
        </Card>
        
      </div>
    </main>
  );
}
