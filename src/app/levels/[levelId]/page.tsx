
'use client';

import { useState, useRef, type RefObject, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DrawingCanvas, type DrawingCanvasRef } from '@/components/drawing-canvas';
import { Eraser, PenLine, Sparkles, Award, PlayCircle, Undo2, CheckCircle, XCircle } from 'lucide-react';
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
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useGameState } from '@/hooks/use-game-state';
import { useParams, useRouter } from 'next/navigation';
import { levels, LEVEL_PASS_THRESHOLD } from '@/lib/levels';
import { Progress } from '@/components/ui/progress';
import { useSound } from '@/hooks/use-sound';

interface AnalysisResult {
  score: number;
  feedback: string;
}

// Helper function to get image data
const getImageData = (canvas: HTMLCanvasElement): ImageData | null => {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    return ctx.getImageData(0, 0, canvas.width, canvas.height);
};

// Helper function to compare two image data objects
const compareImages = (data1: ImageData, data2: ImageData): number => {
    if (data1.width !== data2.width || data1.height !== data2.height) {
        return 0;
    }

    const pixels1 = data1.data;
    const pixels2 = data2.data;
    let matchingPixels = 0;
    let templatePixels = 0;
    let userPixels = 0;

    for (let i = 0; i < pixels1.length; i += 4) {
        const alpha1 = pixels1[i + 3];
        const alpha2 = pixels2[i + 3];

        if (alpha1 > 0) templatePixels++;
        if (alpha2 > 0) userPixels++;

        if (alpha1 > 0 && alpha2 > 0) {
            matchingPixels++;
        }
    }

    if (templatePixels === 0 || userPixels === 0) {
        return 0;
    }
    
    const precision = matchingPixels / userPixels;
    const recall = matchingPixels / templatePixels;

    // F1 Score
    const f1Score = 2 * (precision * recall) / (precision + recall);
    
    return isNaN(f1Score) ? 0 : f1Score * 100;
};


export default function LevelPage() {
  const [strokeColor, setStrokeColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(5);
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isClient, setIsClient] = useState(false);


  const canvasRef: RefObject<DrawingCanvasRef> = useRef(null);
  const templateCanvasRef: RefObject<HTMLCanvasElement> = useRef(null);

  const { toast } = useToast();
  const router = useRouter();
  const params = useParams();
  const levelId = params.levelId as string;
  const { playSound } = useSound();
  
  const { 
    currentLevelId, 
    currentTaskIndex, 
    getCurrentTask, 
    getCurrentLevel, 
    completeTask,
    getBestScoreForTask,
    goToTask,
    setCurrentLevelId,
  } = useGameState();

  useEffect(() => {
    setIsClient(true);
    // Sync URL with game state on initial load
    if (levelId && levelId !== currentLevelId) {
        setCurrentLevelId(levelId);
    }
  }, []);

  useEffect(() => {
    if (!isClient) return;
    if (levelId !== currentLevelId) {
      router.replace(`/levels/${currentLevelId}`);
    }
    handleClear(false); // don't play sound on auto-clear
  }, [currentLevelId, currentTaskIndex, levelId, router, isClient]);

  if (!isClient) {
    // Render a loading state or skeleton screen on the server
    return <div>Yuklanmoqda...</div>;
  }

  const currentTask = getCurrentTask();
  const currentLevel = getCurrentLevel();

  if (!currentTask || !currentLevel) {
    // This can happen if the levelId from URL is invalid
    // or game state is not initialized yet.
    // Redirect to dashboard or show an error.
    router.push('/dashboard');
    return null;
  }

  const displayContent = currentTask.content;
  const isWord = currentTask.type === 'word';

  const renderTemplateToCanvas = () => {
    return new Promise<void>((resolve, reject) => {
        if (!templateCanvasRef.current) return reject();

        const canvas = templateCanvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject();

        const { width, height } = canvas;
        ctx.clearRect(0, 0, width, height);

        const fontSize = isWord ? '150px' : '250px';
        const svgText = `
        <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
            <style>
            .cursive { font-family: var(--font-cursive); font-size: ${fontSize}; }
            </style>
            <text
            x="50%"
            y="50%"
            dy="0.35em"
            text-anchor="middle"
            class="cursive"
            stroke="black"
            fill="black"
            stroke-width="1"
            stroke-linejoin="round"
            stroke-linecap="round"
            >
            ${displayContent}
            </text>
        </svg>`;
        const img = new Image();
        const svgBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);

        img.onload = () => {
            ctx.drawImage(img, 0, 0);
            URL.revokeObjectURL(url);
            resolve();
        };
        img.onerror = () => reject();
        img.src = url;
    });
};


  const handleClear = (playSoundEffect = true) => {
    if(playSoundEffect) playSound('erase');
    canvasRef.current?.clearCanvas();
    setAnalysis(null);
  };
  
  const handleUndo = () => {
    playSound('click');
    canvasRef.current?.undoLastStroke();
  };

  const handleCheck = async () => {
    playSound('click');
    if (!canvasRef.current || canvasRef.current.isCanvasEmpty()) {
        playSound('error');
        toast({
            variant: 'destructive',
            title: 'Xatolik',
            description: 'Iltimos, tekshirishdan oldin chizing.',
        });
        return;
    }

    setIsLoading(true);
    setAnalysis(null);

    try {
        await renderTemplateToCanvas();

        const userCanvas = canvasRef.current.getCanvasElement();
        const templateCanvas = templateCanvasRef.current;

        if (!userCanvas || !templateCanvas) {
            throw new Error("Canvas element topilmadi.");
        }

        const userData = getImageData(userCanvas);
        const templateData = getImageData(templateCanvas);

        if (!userData || !templateData) {
            throw new Error("Rasm ma'lumotlarini olib bo'lmadi.");
        }
        
        const score = compareImages(templateData, userData);

        let feedback = '';
        if (score >= 95) feedback = "Barakalla! Mukammal o'xshashlik!";
        else if (score >= 85) feedback = "Ajoyib! Juda chiroyli chiqdi!";
        else if (score >= 70) feedback = "Yaxshi natija! Harfning umumiy shakli to'g'ri.";
        else if (score >= 50) feedback = "Yomon emas! Harfning umumiy shakliga va o'lchamiga ko'proq e'tibor bering.";
        else feedback = "O'xshashlik juda past. Namuna bilan solishtirib, qayta urinib ko'ring.";
        
        const result = { score, feedback };

        if (result.score >= LEVEL_PASS_THRESHOLD) {
            playSound('success');
        } else {
            playSound('error');
        }
        
        setAnalysis(result);
        
        setTimeout(() => {
            completeTask(result.score);
            setIsLoading(false);
        }, 2000);


    } catch (error) {
        playSound('error');
        console.error('Error during analysis:', error);
        toast({
            variant: 'destructive',
            title: 'Xatolik',
            description: 'Tahlil qilishda xatolik yuz berdi.',
        });
        setIsLoading(false);
    }
  };
  
  const handleTaskSelect = (taskIndex: number) => {
    if (isLoading) return;
    playSound('click');
    goToTask(taskIndex);
  };

  const levelProgress = ((currentTaskIndex) / currentLevel.tasks.length) * 100;
  
  return (
    <div className="w-full max-w-2xl mx-auto">

        <Card className="w-full shadow-lg">
          <CardHeader>
             <CardTitle className="text-center text-xl sm:text-2xl font-semibold">"{displayContent}" yozing</CardTitle>
             <CardDescription className="text-center">Bosqich: {currentLevel.title} ({currentTaskIndex + 1}/{currentLevel.tasks.length})</CardDescription>
             <Progress value={levelProgress} className="w-full" />
          </CardHeader>
          <CardContent>
            
            <div
              className="relative w-full aspect-square rounded-lg overflow-hidden bg-white shadow-inner border"
              aria-label="Drawing area"
            >
               <canvas ref={templateCanvasRef} width={500} height={500} className="absolute inset-0 pointer-events-none opacity-0" />
               <svg width="100%" height="100%" className="absolute inset-0 pointer-events-none">
                  <text
                    x="50%"
                    y="50%"
                    dy="0.35em"
                    textAnchor="middle"
                    className={`font-cursive stroke-gray-300 ${isWord ? 'text-[100px] sm:text-[120px] md:text-[150px]' : 'text-[180px] sm:text-[220px] md:text-[250px]'} fill-none`}
                    strokeWidth="2"
                    strokeDasharray="5 5"
                    >
                    {displayContent}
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
                        <SelectTrigger id="stroke-color" onClick={() => playSound('click')}>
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
                        min={5}
                        max={50}
                        step={1}
                        value={[strokeWidth]}
                        onValueChange={(value) => setStrokeWidth(value[0])}
                    />
                </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <Button variant="outline" onClick={handleUndo} disabled={isLoading}>
                <Undo2 className="mr-2 h-4 w-4" />
                Ortga
              </Button>
              <Button variant="outline" onClick={() => handleClear()} disabled={isLoading}>
                <Eraser className="mr-2 h-4 w-4" />
                Tozalash
              </Button>
               <Button onClick={handleCheck} disabled={isLoading} className="col-span-1">
                {isLoading && !analysis ? (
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
                    <Alert className={analysis.score >= LEVEL_PASS_THRESHOLD ? "border-green-500/50 text-green-700 [&>svg]:text-green-700" : "border-destructive/50"}>
                        <Award className="h-4 w-4" />
                        <AlertTitle>Natija ( {Math.round(analysis.score)} / 100 )</AlertTitle>
                        <AlertDescription>
                            {analysis.feedback}
                        </AlertDescription>
                    </Alert>
                </div>
            )}
             
            <Card className="mt-6">
                <CardHeader>
                    <CardTitle className="text-lg">Bosqich Vazifalari</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                    {currentLevel.tasks.map((task, index) => {
                        const score = getBestScoreForTask(currentLevel.id, task.id);
                        const passed = score >= LEVEL_PASS_THRESHOLD;
                        const isCurrent = index === currentTaskIndex;
                        const taskName = task.content.length > 1 ? `So'z: ${task.content}` : (index === 0 ? "Katta harf: " : "Kichik harf: ") + task.content;

                        return (
                             <div 
                                key={task.id} 
                                className={`p-3 rounded-md transition-all cursor-pointer hover:bg-primary/20 ${isCurrent ? 'bg-primary/10 border border-primary' : 'bg-muted/50'}`}
                                onClick={() => handleTaskSelect(index)}
                              >
                                <div className="flex justify-between items-center">
                                    <p className={`font-semibold ${isCurrent ? 'text-primary-foreground' : ''}`}>{taskName}</p>
                                    {score > 0 && (
                                        <div className={`flex items-center gap-2 font-bold ${passed ? 'text-green-600' : 'text-destructive'}`}>
                                            {passed ? <CheckCircle className="w-5 h-5"/> : <XCircle className="w-5 h-5"/>}
                                            {Math.round(score)}%
                                        </div>
                                    )}
                                </div>
                                {score > 0 && !passed && (
                                    <p className="text-xs text-muted-foreground mt-1">O'tish uchun minimal talab: {LEVEL_PASS_THRESHOLD}%</p>
                                )}
                             </div>
                        )
                    })}
                </CardContent>
            </Card>

          </CardContent>
        </Card>
    </div>
  );
}
