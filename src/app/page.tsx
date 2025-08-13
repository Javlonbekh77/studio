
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
    uppercase: "A,B,D,E,F,G,H,I,J,K,L,M,N,O,P,Q,R,S,T,U,V,X,Y,Z,Gʻ,Oʻ,Sh,Ch".split(','),
    lowercase: "a,b,d,e,f,g,h,i,j,k,l,m,n,o,q,r,s,t,u,v,x,y,z,gʻ,oʻ,sh,ch".split(','),
};

interface AnalysisResult {
  score: number;
  feedback: string;
}

export default function Home() {
  const [strokeColor, setStrokeColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(20);
  const [selectedLetter, setSelectedLetter] = useState('a');
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);

  const canvasRef: RefObject<DrawingCanvasRef> = useRef(null);
  const templateCanvasRef: RefObject<HTMLCanvasElement> = useRef(null);
  const blurredUserCanvasRef: RefObject<HTMLCanvasElement> = useRef(null);
  const blurredTemplateCanvasRef: RefObject<HTMLCanvasElement> = useRef(null);


  const { toast } = useToast();
  
  const checkCalligraphyLocally = async (): Promise<AnalysisResult> => {
    return new Promise(async (resolve) => {
        if (!canvasRef.current || !templateCanvasRef.current || !blurredUserCanvasRef.current || !blurredTemplateCanvasRef.current) {
            resolve({ score: 0, feedback: "Xatolik yuz berdi. Canvas topilmadi." });
            return;
        }

        const userCanvas = canvasRef.current.getCanvasElement();
        if (!userCanvas) {
            resolve({ score: 0, feedback: "Chizma topilmadi." });
            return;
        }

        const { width, height } = userCanvas;

        // 1. Draw the perfect template onto the main hidden template canvas
        const templateCtx = templateCanvasRef.current.getContext('2d', { willReadFrequently: true });
        if (!templateCtx) {
            resolve({ score: 0, feedback: "Canvas konteksti topilmadi." });
            return;
        }
        
        templateCtx.clearRect(0, 0, width, height);
        const displayLetter = selectedLetter === 'Z' ? 'Ƶ' : selectedLetter === 'z' ? 'ƶ' : selectedLetter;
        const svgText = `
        <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
            <style>
            .cursive { font-family: var(--font-cursive); font-size: 250px; }
            </style>
            <text
            x="50%"
            y="50%"
            dy="0.35em"
            text-anchor="middle"
            class="cursive"
            stroke="black"
            fill="black"
            stroke-width="20"
            stroke-linejoin="round"
            stroke-linecap="round"
            >
            ${displayLetter}
            </text>
        </svg>`;
        const img = new Image();
        const svgBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);

        img.onload = () => {
            templateCtx.drawImage(img, 0, 0);
            URL.revokeObjectURL(url);

            // 2. Draw blurred versions for comparison
            const blurredUserCtx = blurredUserCanvasRef.current!.getContext('2d');
            const blurredTemplateCtx = blurredTemplateCanvasRef.current!.getContext('2d');

            if (!blurredUserCtx || !blurredTemplateCtx) {
              resolve({ score: 0, feedback: "Canvas konteksti topilmadi." });
              return;
            }
            
            blurredUserCtx.clearRect(0, 0, width, height);
            blurredUserCtx.filter = 'blur(5px)';
            blurredUserCtx.drawImage(userCanvas, 0, 0);

            blurredTemplateCtx.clearRect(0, 0, width, height);
            blurredTemplateCtx.filter = 'blur(5px)';
            blurredTemplateCtx.drawImage(templateCanvasRef.current!, 0, 0);

            // 3. Compare the blurred canvases
            const templateData = blurredTemplateCtx.getImageData(0, 0, width, height).data;
            const userData = blurredUserCtx.getImageData(0, 0, width, height).data;

            let intersectionPixels = 0;
            let userPixels = 0;
            let templatePixels = 0;

            for (let i = 0; i < templateData.length; i += 4) {
                const isTemplatePixel = templateData[i + 3] > 0;
                const isUserPixel = userData[i + 3] > 0;

                if (isUserPixel) userPixels++;
                if (isTemplatePixel) templatePixels++;
                if (isTemplatePixel && isUserPixel) intersectionPixels++;
            }

            if (userPixels === 0 || templatePixels === 0) {
                resolve({ score: 0, feedback: "Siz hech narsa chizmadingiz yoki namuna topilmadi." });
                return;
            }

            const precision = intersectionPixels / userPixels;
            const coverage = intersectionPixels / templatePixels;

            let score = 0;
            if (precision + coverage > 0) {
                const similarity = 2 * (precision * coverage) / (precision + coverage);
                score = Math.round((similarity * 0.7 + coverage * 0.3) * 100);
            }
            
            // Ensure score doesn't exceed 100
            score = Math.min(score, 100);

            let feedback = "";
            if (score >= 90) {
              feedback = "Barakalla! Mukammal o'xshashlik!";
            } else if (score >= 75) {
              feedback = "Yaxshi natija! Umumiy shakl o'xshash, yana bir oz mashq qiling.";
            } else if (score >= 50) {
              feedback = "Yomon emas! Harfning umumiy shakliga ko'proq e'tibor bering.";
            } else {
              feedback = "O'xshashlik juda past. Namuna bilan solishtirib, qayta urinib ko'ring.";
            }

            resolve({ score, feedback });
        };

        img.onerror = () => {
            resolve({ score: 0, feedback: "Namuna rasmini yuklab bo'lmadi." });
        };

        img.src = url;
    });
  };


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
    if (!canvasRef.current || canvasRef.current.isCanvasEmpty()) {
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
        const result = await checkCalligraphyLocally();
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
             <CardTitle className="text-center text-xl sm:text-2xl font-semibold">"{selectedLetter}" harfini chizing</CardTitle>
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
               <canvas ref={templateCanvasRef} width={500} height={500} className="absolute inset-0 pointer-events-none opacity-0" />
               <canvas ref={blurredUserCanvasRef} width={500} height={500} className="absolute inset-0 pointer-events-none opacity-0" />
               <canvas ref={blurredTemplateCanvasRef} width={500} height={500} className="absolute inset-0 pointer-events-none opacity-0" />
               <svg width="100%" height="100%" className="absolute inset-0 pointer-events-none">
                  <text
                    x="50%"
                    y="50%"
                    dy="0.35em"
                    textAnchor="middle"
                    className="font-cursive text-[180px] sm:text-[220px] md:text-[250px] fill-none stroke-gray-300"
                    strokeWidth="2"
                    strokeDasharray="5 5"
                    >
                    {selectedLetter === 'Z' ? 'Ƶ' : selectedLetter === 'z' ? 'ƶ' : selectedLetter}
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

    