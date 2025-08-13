
'use client';

import { useState, useRef, type RefObject } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DrawingCanvas, type DrawingCanvasRef } from '@/components/drawing-canvas';
import { Eraser, PenLine, Sparkles, Award, PlayCircle, Undo2 } from 'lucide-react';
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
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { TemplateAnimation } from '@/components/template-animation';

const UZBEK_ALPHABET = {
    uppercase: "A,B,D,E,F,G,H,I,J,K,L,M,N,O,P,Q,R,S,T,U,V,X,Y,Z,G',O',Sh,Ch".split(','),
    lowercase: "a,b,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s,t,u,v,x,y,z,g',o',sh,ch".split(','),
};

interface CalligraphyAnalysisOutput {
  score: number;
  feedback: string;
}

// Helper function to draw the letter on a canvas for analysis
const drawLetterOnCanvas = (ctx: CanvasRenderingContext2D, letter: string, width: number, height: number, color: string) => {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = color;
    ctx.font = `250px var(--font-cursive)`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, width / 2, height / 2);
};


const checkCalligraphyLocally = async (userDrawingDataUrl: string, letter: string): Promise<CalligraphyAnalysisOutput> => {
    const canvasWidth = 500;
    const canvasHeight = 500;

    const userCanvas = document.createElement('canvas');
    userCanvas.width = canvasWidth;
    userCanvas.height = canvasHeight;
    const userCtx = userCanvas.getContext('2d', { willReadFrequently: true })!;
    
    const templateCanvas = document.createElement('canvas');
    templateCanvas.width = canvasWidth;
    templateCanvas.height = canvasHeight;
    const templateCtx = templateCanvas.getContext('2d', { willReadFrequently: true })!;

    // Draw the ideal letter shape (the "mask")
    drawLetterOnCanvas(templateCtx, letter, canvasWidth, canvasHeight, 'black');
    const templateImageData = templateCtx.getImageData(0, 0, canvasWidth, canvasHeight).data;

    // Load user's drawing and wait for it to be drawn
    await new Promise<void>((resolve) => {
        const userImg = new Image();
        userImg.onload = () => {
            userCtx.drawImage(userImg, 0, 0);
            resolve();
        };
        userImg.src = userDrawingDataUrl;
    });

    const userImageData = userCtx.getImageData(0, 0, canvasWidth, canvasHeight).data;

    let correctPixels = 0;
    let totalTemplatePixels = 0;
    let overflowPixels = 0;

    for (let i = 0; i < templateImageData.length; i += 4) {
        const isTemplatePixel = templateImageData[i + 3] > 0; // Check alpha channel for template
        const isUserPixel = userImageData[i + 3] > 0; // Check alpha channel for user drawing

        if (isTemplatePixel) {
            totalTemplatePixels++;
            if (isUserPixel) {
                correctPixels++;
            }
        } else if (isUserPixel) {
            overflowPixels++;
        }
    }
    
    if (totalTemplatePixels === 0) {
      return { score: 0, feedback: "Namuna harf topilmadi. Boshqa harf tanlab ko'ring." };
    }

    let coverageScore = (correctPixels / totalTemplatePixels) * 100;
    
    // Penalize for overflow, but not too harshly
    const totalCanvasPixels = canvasWidth * canvasHeight;
    const overflowPenalty = (overflowPixels / totalCanvasPixels) * 50; // Penalty is capped
    
    let finalScore = Math.max(0, coverageScore - overflowPenalty);

    // If it's almost perfect, make it 100
    if (finalScore > 95) {
      finalScore = 100;
    }

    let feedback = '';
    if (finalScore === 100) {
        feedback = "Barakalla! Mukammal bajardingiz!";
    } else if (finalScore > 80) {
        feedback = "Juda yaxshi! Deyarli mukammal.";
    } else if (finalScore > 60) {
        feedback = "Yaxshi harakat! Biroz ko'proq mashq qiling.";
    } else if (finalScore > 40) {
        feedback = "Qoniqarli. Bo'sh joylarni to'ldirishga harakat qiling.";
    } else {
        feedback = "Ko'proq mashq qilish kerak. Yana bir bor urinib ko'ring!";
    }

    return {
        score: Math.round(finalScore),
        feedback: feedback,
    };
};


export default function Home() {
  const [strokeColor, setStrokeColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(25);
  const [selectedLetter, setSelectedLetter] = useState('a');
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<CalligraphyAnalysisOutput | null>(null);

  const canvasRef: RefObject<DrawingCanvasRef> = useRef(null);
  const { toast } = useToast();

  const handleClear = () => {
    canvasRef.current?.clearCanvas();
    setAnalysis(null);
  };
  
  const handleUndo = () => {
    canvasRef.current?.undoLastStroke();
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

    try {
        const result = await checkCalligraphyLocally(userDrawingDataUrl, selectedLetter);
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
                    className="font-cursive text-[250px] fill-none stroke-gray-300 [stroke-width:2] [stroke-linecap:round] [stroke-linejoin:round] [stroke-dasharray:8]"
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
                    <Label htmlFor="stroke-width">Qalam qalinligi: {strokeWidth}px</Label>
                    <Slider
                        id="stroke-width"
                        min={15}
                        max={50}
                        step={1}
                        value={[strokeWidth]}
                        onValueChange={(value) => setStrokeWidth(value[0])}
                    />
                </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <Button variant="outline" onClick={handleUndo}>
                <Undo2 className="mr-2 h-4 w-4" />
                Ortga
              </Button>
              <Button variant="outline" onClick={handleClear}>
                <Eraser className="mr-2 h-4 w-4" />
                Tozalash
              </Button>
               <Button onClick={handleCheck} disabled={isLoading} className="col-span-1">
                {isLoading ? (
                    <>
                        <span className="animate-spin mr-2">
                            <Sparkles className="h-4 w-4" />
                        </span>
                        ...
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
                            <AlertDialogFooter>
                                <AlertDialogAction>Yopish</AlertDialogAction>
                            </AlertDialogFooter>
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
