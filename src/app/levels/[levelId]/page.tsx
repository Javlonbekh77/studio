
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
import { levels, LEVEL_PASS_THRESHOLD } from '@/lib/levels';
import { Progress } from '@/components/ui/progress';
import { useSound } from '@/hooks/use-sound';
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';
import LevelLoading from './loading';


interface AnalysisResult {
  score: number;
  feedback: string;
}

const getBoundingBox = (ctx: CanvasRenderingContext2D, canvasWidth: number, canvasHeight: number): { minX: number; minY: number; maxX: number; maxY: number } | null => {
    const imageData = ctx.getImageData(0, 0, canvasWidth, canvasHeight);
    const { data, width, height } = imageData;
    let minX = width, minY = height, maxX = -1, maxY = -1;
    let hasContent = false;

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            // Alpha channel is at index 3
            if (data[(y * width + x) * 4 + 3] > 0) {
                minX = Math.min(minX, x);
                minY = Math.min(minY, y);
                maxX = Math.max(maxX, x);
                maxY = Math.max(maxY, y);
                hasContent = true;
            }
        }
    }
    return hasContent ? { minX, minY, maxX, maxY } : null;
};

// Creates a new canvas with the content normalized (scaled and centered)
const normalizeCanvas = (sourceCanvas: HTMLCanvasElement): HTMLCanvasElement => {
    const sourceCtx = sourceCanvas.getContext('2d', { willReadFrequently: true });
    if (!sourceCtx) throw new Error("Could not get source context for normalization");

    const boundingBox = getBoundingBox(sourceCtx, sourceCanvas.width, sourceCanvas.height);

    const destCanvas = document.createElement('canvas');
    destCanvas.width = sourceCanvas.width;
    destCanvas.height = sourceCanvas.height;
    const destCtx = destCanvas.getContext('2d', { willReadFrequently: true });
     if (!destCtx) throw new Error("Could not get destination context for normalization");

    if (boundingBox) {
        const contentWidth = boundingBox.maxX - boundingBox.minX;
        const contentHeight = boundingBox.maxY - boundingBox.minY;

        if(contentWidth <= 0 || contentHeight <= 0) return destCanvas;

        const scale = Math.min(destCanvas.width / contentWidth, destCanvas.height / contentHeight) * 0.8; // 80% scale
        const scaledWidth = contentWidth * scale;
        const scaledHeight = contentHeight * scale;

        const dx = (destCanvas.width - scaledWidth) / 2;
        const dy = (destCanvas.height - scaledHeight) / 2;
        
        destCtx.drawImage(
            sourceCanvas,
            boundingBox.minX, boundingBox.minY, contentWidth, contentHeight, // source rect
            dx, dy, scaledWidth, scaledHeight      // destination rect
        );
    }
    
    return destCanvas;
};


// "Intelligent" shape comparison using a simplified pixel-matching approach
const compareImages = (templateCanvas: HTMLCanvasElement, userCanvas: HTMLCanvasElement): number => {
    const normalizedTemplate = normalizeCanvas(templateCanvas);
    const normalizedUser = normalizeCanvas(userCanvas);

    const templateCtx = normalizedTemplate.getContext('2d', { willReadFrequently: true });
    const userCtx = normalizedUser.getContext('2d', { willReadFrequently: true });

    if (!templateCtx || !userCtx) return 0;

    const templateData = templateCtx.getImageData(0, 0, normalizedTemplate.width, normalizedTemplate.height).data;
    const userData = userCtx.getImageData(0, 0, normalizedUser.width, normalizedUser.height).data;

    let intersection = 0;
    let templatePixels = 0;
    
    // We iterate through each pixel of the canvases
    for (let i = 0; i < templateData.length; i += 4) {
        // Check if the pixel is "on" in the template image (alpha > threshold)
        const templatePixelOn = templateData[i + 3] > 128;
        
        if (templatePixelOn) {
            templatePixels++; // Count the total number of pixels in the template shape
            
            // Check if the corresponding pixel is also "on" in the user's drawing
            const userPixelOn = userData[i + 3] > 128;
            if (userPixelOn) {
                intersection++; // Count as an overlapping pixel
            }
        }
    }
    
    if (templatePixels === 0) {
      const userPixelCount = userData.filter((val, index) => index % 4 === 3 && val > 128).length;
      return userPixelCount > 0 ? 0 : 100;
    }
    
    // The score is the ratio of overlapping pixels to the total pixels of the template shape
    // This effectively measures how much of the template shape the user has "filled in" correctly
    const matchPercentage = (intersection / templatePixels) * 100;
    
    // A small boost to make scores feel more generous for decent attempts
    const boostedScore = Math.min(100, matchPercentage * 1.2);

    return boostedScore;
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
    getCurrentTask, 
    getCurrentLevel, 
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
    // Check if the router is trying to go to a different level than the current state
    // This can happen on initial load or when the user manually changes the URL
    if (levelId !== currentLevelId) {
      // It's safer to redirect to the level managed by the state
      // to avoid inconsistencies
      router.replace(`/levels/${currentLevelId}`);
    }
    // Reset canvas and analysis when the task changes
    handleClear(false);
    setAnalysis(null);
  }, [currentLevelId, currentTaskIndex, levelId, router, isClient]);

  if (!isClient) {
    return <LevelLoading />;
  }

  const currentTask = getCurrentTask();
  const currentLevel = getCurrentLevel();

  if (!currentTask || !currentLevel) {
    // This can happen briefly during a redirect or if state is invalid
    // Redirecting to dashboard is a safe fallback
    router.push('/dashboard');
    return null; // Render nothing while redirecting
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
        
        const score = compareImages(templateCanvas, userCanvas);

        let feedback = '';
        if (score >= 95) feedback = "Barakalla! Mukammal o'xshashlik!";
        else if (score >= 85) feedback = "Ajoyib! Juda chiroyli chiqdi!";
        else if (score >= 70) feedback = "Yaxshi natija! Harfning umumiy shakli to'g'ri.";
        else if (score >= 50) feedback = "Yomon emas! Harfning umumiy shakliga va o'lchamiga ko'proq e'tibor bering.";
        else feedback = "O'xshashlik juda past. Namuna bilan solishtirib, qayta urinib ko'ring.";
        
        const result = { score, feedback };
        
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
             <CardDescription className="text-center">Bosqich: {currentLevel.title} ({currentTaskIndex + 1}/{currentLevel.tasks.length})</CardDescription>
             <Progress value={levelProgress} className="w-full h-2" />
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
