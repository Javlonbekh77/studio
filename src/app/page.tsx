
'use client';

import { useState, useRef, type RefObject } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DrawingCanvas, type DrawingCanvasRef } from '@/components/drawing-canvas';
import { UZBEK_ALPHABET_LOWERCASE, UZBEK_ALPHABET_UPPERCASE } from '@/components/letter-template';
import { Eraser, PenLine, Sparkles, Award } from 'lucide-react';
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
import { analyzeCalligraphy, type AnalyzeCalligraphyOutput } from '@/ai/flows/calligraphy-flow';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";


export default function Home() {
  const [strokeColor, setStrokeColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(8);
  const [selectedLetter, setSelectedLetter] = useState('A');
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalyzeCalligraphyOutput | null>(null);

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

    try {
        const result = await analyzeCalligraphy({ 
            userDrawingDataUrl, 
            letter: selectedLetter 
        });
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
            Yozma harflarni chiroyli qilib chizishni mashq qiling!
          </p>
        </header>

        <Card className="w-full shadow-lg">
          <CardHeader>
             <CardTitle className="text-center text-2xl font-semibold">"{selectedLetter}" harfini chizing</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="uppercase" className="w-full mb-4">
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
                        {UZBEK_ALPHABET_UPPERCASE.map(letter => (
                            <SelectItem key={letter} value={letter}>{letter}</SelectItem>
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
                        {UZBEK_ALPHABET_LOWERCASE.map(letter => (
                            <SelectItem key={letter} value={letter}>{letter}</SelectItem>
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
                <defs>
                  <pattern id="lines" width="100%" height="50" patternUnits="userSpaceOnUse">
                     <path d="M 0 12.5 H 100%" stroke="#a9c9ff" strokeWidth="1"/>
                     <path d="M 0 25 H 100%" stroke="#a9c9ff" strokeWidth="1.5"/>
                     <path d="M 0 37.5 H 100%" stroke="#a9c9ff" strokeWidth="1"/>
                  </pattern>
                  <path id="template-A" d="M 175 225 C 150 175, 200 125, 225 125 S 275 175, 250 225 L 250 125 M 200 175 H 275"/>
                  <path id="template-a" d="M 200 175 C 200 150, 225 150, 225 175 L 225 150 V 200 A 25 25 0 0 0 250 175"/>
                  <path id="template-B" d="M 175 225 V 125 H 225 C 250 125, 250 150, 225 150 H 175 M 225 150 C 260 150, 260 225, 225 225 H 175"/>
                  <path id="template-b" d="M 175 225 V 125 M 175 175 C 225 175, 225 225, 175 225"/>
                  <path id="template-D" d="M 175 225 V 125 H 200 C 250 125, 250 225, 200 225 H 175"/>
                  <path id="template-d" d="M 225 225 V 125 M 175 175 C 225 175, 225 225, 175 225"/>
                </defs>
                <rect width="100%" height="100%" fill="url(#lines)" />
                <use 
                  href={`#template-${selectedLetter}`} 
                  stroke="hsl(var(--foreground) / 0.2)"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="0.1 12"
                  fill="none"
                  transform="scale(1.5) translate(-100 -75)"
                />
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
                        min={2}
                        max={20}
                        step={1}
                        value={[strokeWidth]}
                        onValueValueChange={(value) => setStrokeWidth(value[0])}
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
                 <Alert className="mt-4 border-accent/50 text-accent-foreground [&>svg]:text-accent-foreground">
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
