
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
import { TemplateAnimation } from '@/components/template-animation';
import { useGameState } from '@/hooks/use-game-state';
import { useParams, useRouter } from 'next/navigation';
import { levels, LEVEL_PASS_THRESHOLD } from '@/lib/levels';
import { Progress } from '@/components/ui/progress';

interface AnalysisResult {
  score: number;
  feedback: string;
}

// Helper function to extract pixel data from a canvas
const getPixelData = (canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    return ctx.getImageData(0, 0, canvas.width, canvas.height);
};

// Helper function to get a list of points from image data
const getPointsFromImageData = (imageData: ImageData) => {
    const points = [];
    for (let i = 0; i < imageData.data.length; i += 4) {
        if (imageData.data[i + 3] > 128) { // Check alpha channel
            const x = (i / 4) % imageData.width;
            const y = Math.floor((i / 4) / imageData.width);
            points.push({ x, y });
        }
    }
    return points;
};

// Calculates the center of mass of a set of points
const getCenterOfMass = (points: {x: number, y: number}[]) => {
    if (points.length === 0) return { x: 0, y: 0 };
    const sum = points.reduce((acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }), { x: 0, y: 0 });
    return { x: sum.x / points.length, y: sum.y / points.length };
};

// Creates a radial histogram based on distance and angle from the center of mass
const createRadialHistogram = (points: {x: number, y: number}[], center: {x: number, y: number}, bins = 12, range = 250) => {
    const histogram = new Array(bins).fill(0);
    const maxDist = range; // Use a fixed range for normalization

    for (const point of points) {
        const dx = point.x - center.x;
        const dy = point.y - center.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist > 0) {
            const binIndex = Math.floor((dist / maxDist) * bins);
            if (binIndex < bins) {
                histogram[binIndex]++;
            }
        }
    }
    return histogram;
};

// Compares two histograms and returns a similarity score (0-1)
const compareHistograms = (h1: number[], h2: number[]) => {
    const total1 = h1.reduce((a, b) => a + b, 0);
    const total2 = h2.reduce((a, b) => a + b, 0);
    if (total1 === 0 || total2 === 0) return 0;

    let intersection = 0;
    for (let i = 0; i < h1.length; i++) {
        intersection += Math.min(h1[i] / total1, h2[i] / total2);
    }
    return intersection;
};


export default function LevelPage() {
  const [strokeColor, setStrokeColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(20);
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isClient, setIsClient] = useState(false);


  const canvasRef: RefObject<DrawingCanvasRef> = useRef(null);
  const templateCanvasRef: RefObject<HTMLCanvasElement> = useRef(null);

  const { toast } = useToast();
  const router = useRouter();
  const params = useParams();
  
  const { 
    currentLevelId, 
    currentTaskIndex, 
    getCurrentTask, 
    getCurrentLevel, 
    completeTask,
    getBestScoreForTask,
    goToTask,
  } = useGameState();

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;
    // Redirect if the levelId from URL doesn't match the game state
    if (params.levelId !== currentLevelId) {
      router.replace(`/levels/${currentLevelId}`);
    }
    // Clear canvas whenever the task changes
    handleClear();
  }, [currentLevelId, currentTaskIndex, params.levelId, router, isClient]);

  if (!isClient) {
    // Render nothing or a loading spinner on the server
    return null;
  }

  const currentTask = getCurrentTask();
  const currentLevel = getCurrentLevel();

  // This can happen if the state is not fully synced yet
  if (!currentTask || !currentLevel) {
    return null; // Or a loading indicator
  }

  const displayContent = currentTask.content;
  const isWord = currentTask.type === 'word';

  const checkCalligraphyLocally = async (): Promise<number> => {
    return new Promise(async (resolve) => {
        if (!canvasRef.current || !templateCanvasRef.current) {
            return resolve(0);
        }

        const userCanvas = canvasRef.current.getCanvasElement();
        if (!userCanvas) {
            return resolve(0);
        }

        const { width, height } = userCanvas;
        const templateCtx = templateCanvasRef.current.getContext('2d', { willReadFrequently: true });
        if (!templateCtx) {
            return resolve(0);
        }
        
        const BINS = 16; // Number of bins for histogram

        // --- Step 1: Draw and Normalize Template ---
        templateCtx.clearRect(0, 0, width, height);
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
            stroke-width="20"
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
            templateCtx.drawImage(img, 0, 0);
            URL.revokeObjectURL(url);
            
            // --- Step 2: Get Points and Features ---
            const templateData = getPixelData(templateCanvasRef.current!);
            const userData = getPixelData(userCanvas);

            if (!templateData || !userData) return resolve(0);

            const templatePoints = getPointsFromImageData(templateData);
            const userPoints = getPointsFromImageData(userData);

            if (templatePoints.length === 0 || userPoints.length === 0) {
                return resolve(0);
            }

            // --- Step 3: Calculate Histograms for Shape Comparison ---
            const templateCenter = getCenterOfMass(templatePoints);
            const userCenter = getCenterOfMass(userPoints);
            
            const templateHist = createRadialHistogram(templatePoints, templateCenter, BINS, width / 2);
            const userHist = createRadialHistogram(userPoints, userCenter, BINS, width / 2);

            const shapeSimilarity = compareHistograms(templateHist, userHist);

            // --- Step 4: Add Bonuses for size and density ---
            const sizeRatio = Math.min(userPoints.length, templatePoints.length) / Math.max(userPoints.length, templatePoints.length);
            const sizeBonus = Math.pow(sizeRatio, 2); // Heavily penalize large size differences

            const finalScore = shapeSimilarity * (0.8 + sizeBonus * 0.2); // Shape is 80%, size bonus is 20%
            
            resolve(Math.min(Math.round(finalScore * 100), 100));
        };

        img.onerror = () => resolve(0);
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

  const handleCheck = async () => {
    if (!canvasRef.current || canvasRef.current.isCanvasEmpty()) {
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
        const score = await checkCalligraphyLocally();
        
        let feedback = "";
        if (score >= 90) {
          feedback = "Barakalla! Mukammal o'xshashlik!";
        } else if (score >= LEVEL_PASS_THRESHOLD) {
          feedback = "Yaxshi natija! Keyingi vazifaga o'tishingiz mumkin.";
        } else if (score >= 50) {
          feedback = "Yomon emas! Harfning umumiy shakliga ko'proq e'tibor bering.";
        } else {
          feedback = "O'xshashlik juda past. Namuna bilan solishtirib, qayta urinib ko'ring.";
        }
        
        setAnalysis({ score, feedback });
        
        // Add a delay before completing the task to show feedback
        setTimeout(() => {
            completeTask(score);
            setIsLoading(false);
        }, 2000);


    } catch (error) {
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
    goToTask(taskIndex);
  };

  const levelProgress = ((currentTaskIndex) / currentLevel.tasks.length) * 100;
  
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 sm:p-6 md:p-8">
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
              <Button variant="outline" onClick={handleUndo} disabled={isLoading}>
                <Undo2 className="mr-2 h-4 w-4" />
                Ortga
              </Button>
              <Button variant="outline" onClick={handleClear} disabled={isLoading}>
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
                        <AlertTitle>Natija ( {analysis.score} / 100 )</AlertTitle>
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
                                            {score}%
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
    </div>
  );
}
