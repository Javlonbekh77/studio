
'use client';

import { useState, useRef, type RefObject } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DrawingCanvas, type DrawingCanvasRef } from '@/components/drawing-canvas';
import { Eraser, PenLine, Sparkles, Award, PlayCircle } from 'lucide-react';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { TemplateAnimation } from '@/components/template-animation';

const UZBEK_ALPHABET = {
    uppercase: "A,B,D,E,F,G,H,I,J,K,L,M,N,O,P,Q,R,S,T,U,V,X,Y,Z,G',O',Sh,Ch".split(','),
    lowercase: "a,b,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s,t,u,v,x,y,z,g',o',sh,ch".split(','),
};

interface AnalysisResult {
    score: number;
    feedback: string;
}

const loadImage = (url: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = (err) => reject(err);
        img.src = url;
    });
};

const checkCalligraphyLocally = async (
    userDrawingDataUrl: string,
    letter: string,
    canvasWidth: number,
    canvasHeight: number,
    font: string
): Promise<AnalysisResult> => {
    const userCanvas = document.createElement('canvas');
    userCanvas.width = canvasWidth;
    userCanvas.height = canvasHeight;
    const userCtx = userCanvas.getContext('2d', { willReadFrequently: true });
    if (!userCtx) return { score: 0, feedback: "Canvas context is not available." };

    try {
        const userImg = await loadImage(userDrawingDataUrl);
        userCtx.drawImage(userImg, 0, 0);
    } catch (error) {
        console.error("Error loading user image for analysis:", error);
        return { score: 0, feedback: "Could not load user drawing." };
    }
    
    const userData = userCtx.getImageData(0, 0, canvasWidth, canvasHeight).data;

    const templateCanvas = document.createElement('canvas');
    templateCanvas.width = canvasWidth;
    templateCanvas.height = canvasHeight;
    const templateCtx = templateCanvas.getContext('2d', { willReadFrequently: true });
    if (!templateCtx) return { score: 0, feedback: "Canvas context is not available." };

    templateCtx.fillStyle = '#000'; // The color we expect the user to draw with
    templateCtx.font = font;
    templateCtx.textBaseline = 'middle';
    templateCtx.textAlign = 'center';
    templateCtx.fillText(letter, canvasWidth / 2, canvasHeight / 2);
    const templateData = templateCtx.getImageData(0, 0, canvasWidth, canvasHeight).data;

    let correctPixels = 0;
    let overflowPixels = 0;
    let templatePixelCount = 0;

    for (let i = 0; i < userData.length; i += 4) {
        const isUserPixel = userData[i + 3] > 0;
        const isTemplatePixel = templateData[i + 3] > 0;

        if (isTemplatePixel) {
            templatePixelCount++;
            if (isUserPixel) {
                correctPixels++;
            }
        } else if (isUserPixel) {
            overflowPixels++;
        }
    }

    const totalPixelsInWorkspace = canvasWidth * canvasHeight;
    const accuracy = templatePixelCount === 0 ? 1 : correctPixels / templatePixelCount;
    // Penalize overflow more heavily
    const overflowPenalty = overflowPixels / totalPixelsInWorkspace;

    // The score is primarily based on accuracy, with a penalty for going outside the lines.
    let score = Math.round(accuracy * 100 - overflowPenalty * 100 * 2); // Penalty multiplier
    score = Math.max(0, Math.min(100, score)); // Clamp score between 0 and 100

    let feedback = "";
    if (score >= 95) {
        feedback = "Barakalla! Harfning ichini juda chiroyli, bo'sh joy qoldirmasdan va chiziqdan chiqmasdan to'ldirdingiz.";
    } else if (score >= 80) {
        feedback = "Yaxshi harakat! Harfning ichida kichik bo'sh joylar qolib ketibdi va biroz chetga chiqilibdi. Keyingi safar to'liqroq to'ldirishga harakat qiling.";
    } else if (score >= 50) {
        feedback = "Qo'lingizni qaltiratmay, silliqroq to'ldirishga harakat qiling. Chegaradan chiqib ketmaslikka ko'proq e'tibor bering.";
    } else {
        feedback = "Yana bir bor urinib ko'ring. Harfning ichini to'liq bo'yashga va chiziqlardan chiqmaslikka harakat qiling.";
    }
    
    const missingPercentage = 1 - accuracy;
    if (overflowPenalty > 0.001) { // 0.1% of overflow is noticeable
        feedback += " Chiziqdan tashqariga chiqib ketdingiz."
    }
    if (missingPercentage > 0.3) { // 30% of the letter is missing
        feedback += " Harfning ichida ko'p bo'sh joy qolib ketibdi."
    }

    return { score, feedback: feedback.trim() };
}


export default function Home() {
  const [strokeColor, setStrokeColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(15);
  const [selectedLetter, setSelectedLetter] = useState('a');
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

  const canvasRef: RefObject<DrawingCanvasRef> = useRef(null);
  const { toast } = useToast();

  const handleClear = () => {
    canvasRef.current?.clearCanvas();
    setAnalysis(null);
  };

  const handleLetterChange = (value: string) => {
    setSelectedLetter(value);
    handleClear();
  }

  const handleCheck = async () => {
    if (!canvasRef.current) return;

    const userDrawingDataUrl = canvasRef.current.getCanvasDataURL();
    
    if (canvasRef.current.isCanvasEmpty()) {
        toast({
            variant: 'destructive',
            title: 'Xatolik',
            description: 'Iltimos, tekshirishdan oldin harfni chizing.',
        });
        return;
    }

    setIsLoading(true);
    setAnalysis(null);
    
    // Give the UI a moment to update
    await new Promise(resolve => setTimeout(resolve, 50));

    try {
        const font = `250px var(--font-cursive)`;
        
        const result = await checkCalligraphyLocally(
            userDrawingDataUrl, 
            selectedLetter,
            500, // canvas width
            500, // canvas height
            font
        );
        setAnalysis(result);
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
            Harf qoliplarini to'ldirishni mashq qiling!
          </p>
        </header>

        <Card className="w-full shadow-lg">
          <CardHeader>
             <CardTitle className="text-center text-2xl font-semibold">"{selectedLetter}" harfini to'ldiring</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue={selectedLetter === selectedLetter.toLowerCase() ? 'lowercase' : 'uppercase'} onValueChange={(value) => handleLetterChange(value === 'lowercase' ? 'a' : 'A')} className="w-full mb-4">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="uppercase">Bosh harflar</TabsTrigger>
                <TabsTrigger value="lowercase">Kichik harflar</TabsTrigger>
              </TabsList>
              <TabsContent value="uppercase">
                 <Select value={selectedLetter} onValueChange={handleLetterChange}>
                    <SelectTrigger id="letter-select-upper">
                        <SelectValue placeholder="Harfni tanlang" />
                    </SelectTrigger>
                    <SelectContent>
                        {UZBEK_ALPHABET.uppercase.map((letter, index) => (
                            <SelectItem key={`upper-${letter}-${index}`} value={letter}>{letter}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
              </TabsContent>
              <TabsContent value="lowercase">
                 <Select value={selectedLetter} onValueChange={handleLetterChange}>
                    <SelectTrigger id="letter-select-lower">
                        <SelectValue placeholder="Harfni tanlang" />
                    </SelectTrigger>
                    <SelectContent>
                        {UZBEK_ALPHABET.lowercase.map((letter, index) => (
                            <SelectItem key={`lower-${letter}-${index}`} value={letter}>{letter}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
              </TabsContent>
            </Tabs>
            
            <div
              className="relative w-full aspect-square rounded-lg overflow-hidden bg-white shadow-inner border"
              aria-label="Drawing area"
            >
              <svg width="100%" height="100%" className="absolute inset-0 pointer-events-none">
                 <text
                    x="50%"
                    y="50%"
                    dy="0.35em"
                    textAnchor="middle"
                    className="font-cursive text-[250px] fill-none stroke-gray-300 [stroke-width:1.5] [stroke-linecap:round] [stroke-linejoin:round] [stroke-dasharray:6]"
                    >
                    {selectedLetter}
                </text>
              </svg>
              
              <DrawingCanvas 
                ref={canvasRef} 
                width={500} 
                height={500}
                strokeColor={strokeColor}
                strokeWidth={strokeWidth}
              />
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
                        min={5}
                        max={30}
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
                <div className="mt-4 space-y-2">
                    <Alert className="border-accent/50 text-accent-foreground [&>svg]:text-accent-foreground">
                        <Award className="h-4 w-4" />
                        <AlertTitle>Natija ( {analysis.score} / 100 )</AlertTitle>
                        <AlertDescription>
                            {analysis.feedback}
                        </AlertDescription>
                    </Alert>
                    
                     <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="secondary" className="w-full">
                                <PlayCircle className="mr-2 h-4 w-4" />
                                Qanday chiziladi?
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Namuna: "{selectedLetter}" harfini chizish</AlertDialogTitle>
                            </AlertDialogHeader>
                            <TemplateAnimation letter={selectedLetter} />
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            )}
          </CardContent>
        </Card>
        
      </div>
    </main>
  );
}
