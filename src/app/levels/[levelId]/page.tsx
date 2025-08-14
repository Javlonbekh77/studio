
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
import { useGameState } from '@/hooks/use-game-state';
import { useParams, useRouter } from 'next/navigation';
import { chapters, LEVEL_PASS_THRESHOLD } from '@/lib/chapters';
import { Progress } from '@/components/ui/progress';
import { useSound } from '@/hooks/use-sound';
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';
import LevelLoading from './loading';

const CANVAS_SIZE = 500;

interface AnalysisResult {
  score: number;
  feedback: string;
}

// ---------------------------------------------
// Simplified Paint Coverage Scoring Algorithm
// ---------------------------------------------

function getBoundingBox(imageData: ImageData): { minX: number; minY: number; maxX: number; maxY: number } | null {
    const { width, height, data } = imageData;
    let minX = width, minY = height, maxX = -1, maxY = -1;
    let foundPixel = false;

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const alpha = data[(y * width + x) * 4 + 3];
            if (alpha > 0) {
                foundPixel = true;
                minX = Math.min(minX, x);
                minY = Math.min(minY, y);
                maxX = Math.max(maxX, x);
                maxY = Math.max(maxY, y);
            }
        }
    }
    return foundPixel ? { minX, minY, maxX, maxY } : null;
}


function normalizeCanvas(sourceCanvas: HTMLCanvasElement): HTMLCanvasElement {
    const tempCtx = sourceCanvas.getContext('2d', { willReadFrequently: true });
    if (!tempCtx) throw new Error("Could not get context for normalization");

    const sourceImageData = tempCtx.getImageData(0, 0, sourceCanvas.width, sourceCanvas.height);
    const bbox = getBoundingBox(sourceImageData);

    const normalizedCanvas = document.createElement('canvas');
    normalizedCanvas.width = CANVAS_SIZE;
    normalizedCanvas.height = CANVAS_SIZE;
    const normCtx = normalizedCanvas.getContext('2d');
    if (!normCtx) throw new Error("Could not create normalized context");

    if (bbox) {
        const contentWidth = bbox.maxX - bbox.minX;
        const contentHeight = bbox.maxY - bbox.minY;
        
        // Add some padding to avoid cutting edges
        const padding = 20; 
        const scale = Math.min(
            (CANVAS_SIZE - padding * 2) / contentWidth, 
            (CANVAS_SIZE - padding * 2) / contentHeight
        );
        
        const scaledWidth = contentWidth * scale;
        const scaledHeight = contentHeight * scale;

        const dx = (CANVAS_SIZE - scaledWidth) / 2;
        const dy = (CANVAS_SIZE - scaledHeight) / 2;
        
        normCtx.drawImage(
            sourceCanvas,
            bbox.minX, bbox.minY, contentWidth, contentHeight,
            dx, dy, scaledWidth, scaledHeight
        );
    }
    
    return normalizedCanvas;
}


const compareImages = (templateCanvas: HTMLCanvasElement, userCanvas: HTMLCanvasElement): AnalysisResult => {
    // Normalize both canvases
    const normTemplateCanvas = normalizeCanvas(templateCanvas);
    const normUserCanvas = normalizeCanvas(userCanvas);

    const templateCtx = normTemplateCanvas.getContext('2d', { willReadFrequently: true });
    const userCtx = normUserCanvas.getContext('2d', { willReadFrequently: true });

    if (!templateCtx || !userCtx) return { score: 0, feedback: "Canvas context xatosi." };

    const templateData = templateCtx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE).data;
    const userData = userCtx.getImageData(0, 0, CANVAS_SIZE, CANVAS_SIZE).data;
    
    let intersection = 0;
    let userPixels = 0;

    for (let i = 0; i < templateData.length; i += 4) {
        const templateAlpha = templateData[i + 3];
        const userAlpha = userData[i + 3];

        if (userAlpha > 0) {
            userPixels++;
            if (templateAlpha > 0) {
                intersection++;
            }
        }
    }
    
    if (userPixels === 0) {
        return { score: 0, feedback: "Iltimos, avval harfni chizing." };
    }

    const accuracy = (intersection / userPixels);
    // Be more generous with the score
    const score = Math.min(100, Math.round(accuracy * 100 * 1.2)); 

    let feedback = '';
    if (score >= 95) feedback = "Barakalla! Mukammal o'xshashlik!";
    else if (score >= 85) feedback = "Ajoyib! Juda chiroyli chiqdi!";
    else if (score >= 70) feedback = "Yaxshi natija! Harfning umumiy shakli to'g'ri.";
    else if (score >= 50) feedback = "Yomon emas! Harfning umumiy shakliga va o'lchamiga ko'proq e'tibor bering.";
    else feedback = "O'xshashlik juda past. Namuna bilan solishtirib, qayta urinib ko'ring.";
    
    return { score, feedback };
};


export default function LevelPage() {
  const [strokeColor, setStrokeColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(15);
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const { width, height } = useWindowSize();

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
    currentChapterId,
    getCurrentTask, 
    getCurrentLevel, 
    getCurrentChapter,
    completeTask,
    getBestScoreForTask,
    goToTask,
    setCurrentLevelId,
  } = useGameState();

  useEffect(() => {
    setIsClient(true);
    if (levelId && levelId !== currentLevelId) {
        setCurrentLevelId(levelId);
    }
  }, [levelId, currentLevelId, setCurrentLevelId]);

  useEffect(() => {
    if (!isClient) return;
    if (currentLevelId && levelId !== currentLevelId) {
      router.replace(`/levels/${currentLevelId}`);
    }
    handleClear(false);
    setAnalysis(null);
  }, [currentLevelId, currentTaskIndex, levelId, router, isClient]);

  if (!isClient) {
    return <LevelLoading />;
  }
  const currentChapter = getCurrentChapter();
  const currentLevel = getCurrentLevel();
  const currentTask = getCurrentTask();

  if (!currentTask || !currentLevel || !currentChapter) {
    if(typeof window !== "undefined") {
      router.push('/dashboard');
    }
    return <LevelLoading />;
  }

  const displayContent = currentTask.content;
  const isWord = currentTask.type === 'word';

  const renderTemplateToCanvas = () => {
    return new Promise<void>((resolve, reject) => {
        if (!templateCanvasRef.current) return reject(new Error("Template canvas ref not found"));

        const canvas = templateCanvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error("Could not get 2D context"));

        const { width, height } = canvas;
        ctx.clearRect(0, 0, width, height);
        
        const fontSize = isWord ? '150px' : '250px';
        ctx.font = `${fontSize} var(--font-cursive)`;
        ctx.fillStyle = 'black';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        ctx.fillText(displayContent, width / 2, height / 2);
        resolve();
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
        
        const result = compareImages(templateCanvas, userCanvas);
        
        setAnalysis(result);
        
        setTimeout(() => {
          completeTask(result.score);
          if (result.score >= LEVEL_PASS_THRESHOLD) {
              playSound('success');
              setShowConfetti(true);
              setTimeout(() => setShowConfetti(false), 4000); 
          } else {
              playSound('error');
          }
          setIsLoading(false);
        }, 1000);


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
        {showConfetti && <Confetti width={width} height={height} recycle={false} numberOfPieces={500} />}
        <Card className="w-full shadow-lg">
          <CardHeader>
             <CardTitle className="text-center text-xl sm:text-2xl font-semibold">"{displayContent}" yozing</CardTitle>
             <CardDescription className="text-center">{currentChapter.title} / {currentLevel.title} ({currentTaskIndex + 1}/{currentLevel.tasks.length})</CardDescription>
             <Progress value={levelProgress} className="w-full h-2" />
          </CardHeader>
          <CardContent>
            
            <div
              className="relative w-full aspect-square rounded-lg overflow-hidden bg-white shadow-inner border"
              aria-label="Drawing area"
            >
               <canvas ref={templateCanvasRef} width={CANVAS_SIZE} height={CANVAS_SIZE} className="absolute inset-0 pointer-events-none opacity-0" />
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
                width={CANVAS_SIZE} 
                height={CANVAS_SIZE}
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
                    <CardTitle className="text-lg">Bo'limdagi Mashqlar: {currentLevel.title}</CardTitle>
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
                                    <p className={`font-semibold ${isCurrent ? 'text-primary' : 'text-foreground'}`}>{taskName}</p>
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
