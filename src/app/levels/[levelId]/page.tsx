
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
import { useSound } from '@/hooks/use-sound';

interface AnalysisResult {
  score: number;
  feedback: string;
}

// --- Start of New Scoring Logic ---

// Helper to get image data as a binary matrix (0 or 1)
const getBinaryMatrix = (imageData: ImageData): number[][] => {
    const matrix: number[][] = Array(imageData.height).fill(0).map(() => Array(imageData.width).fill(0));
    for (let y = 0; y < imageData.height; y++) {
        for (let x = 0; x < imageData.width; x++) {
            const i = (y * imageData.width + x) * 4;
            if (imageData.data[i + 3] > 128) { // Check alpha channel
                matrix[y][x] = 1;
            }
        }
    }
    return matrix;
};

// Zhang-Suen Thinning Algorithm to get the "skeleton" of the shape
const thinning = (matrix: number[][]): number[][] => {
    let tempMatrix = matrix.map(row => row.slice());
    let hasChanged = true;

    const at = (y: number, x: number) => (y >= 0 && y < tempMatrix.length && x >= 0 && x < tempMatrix[0].length) ? tempMatrix[y][x] : 0;

    while (hasChanged) {
        hasChanged = false;
        
        // --- Pass 1 ---
        let pointsToErase: {y: number, x: number}[] = [];
        for (let y = 1; y < tempMatrix.length - 1; y++) {
            for (let x = 1; x < tempMatrix[0].length - 1; x++) {
                if (at(y,x) !== 1) continue;

                const p2 = at(y - 1, x), p3 = at(y - 1, x + 1), p4 = at(y, x + 1), 
                      p5 = at(y + 1, x + 1), p6 = at(y + 1, x), p7 = at(y + 1, x - 1),
                      p8 = at(y, x - 1), p9 = at(y - 1, x - 1);

                const B = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9;
                if (B < 2 || B > 6) continue;

                const A = (p2 === 0 && p3 === 1) + (p3 === 0 && p4 === 1) + (p4 === 0 && p5 === 1) + 
                          (p5 === 0 && p6 === 1) + (p6 === 0 && p7 === 1) + (p7 === 0 && p8 === 1) +
                          (p8 === 0 && p9 === 1) + (p9 === 0 && p2 === 1);
                if (A !== 1) continue;

                if (p2 * p4 * p6 !== 0) continue;
                if (p4 * p6 * p8 !== 0) continue;

                pointsToErase.push({ y, x });
            }
        }
        pointsToErase.forEach(({ y, x }) => {
            if(tempMatrix[y][x] === 1) {
                tempMatrix[y][x] = 0;
                hasChanged = true;
            }
        });

        // --- Pass 2 ---
        pointsToErase = [];
        for (let y = 1; y < tempMatrix.length - 1; y++) {
            for (let x = 1; x < tempMatrix[0].length - 1; x++) {
                if (at(y,x) !== 1) continue;
                
                const p2 = at(y - 1, x), p3 = at(y - 1, x + 1), p4 = at(y, x + 1), 
                      p5 = at(y + 1, x + 1), p6 = at(y + 1, x), p7 = at(y + 1, x - 1),
                      p8 = at(y, x - 1), p9 = at(y - 1, x - 1);

                const B = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9;
                if (B < 2 || B > 6) continue;
                
                const A = (p2 === 0 && p3 === 1) + (p3 === 0 && p4 === 1) + (p4 === 0 && p5 === 1) + 
                          (p5 === 0 && p6 === 1) + (p6 === 0 && p7 === 1) + (p7 === 0 && p8 === 1) +
                          (p8 === 0 && p9 === 1) + (p9 === 0 && p2 === 1);
                if (A !== 1) continue;

                if (p2 * p4 * p8 !== 0) continue;
                if (p2 * p6 * p8 !== 0) continue;

                pointsToErase.push({ y, x });
            }
        }
        pointsToErase.forEach(({ y, x }) => {
            if(tempMatrix[y][x] === 1) {
                tempMatrix[y][x] = 0;
                hasChanged = true;
            }
        });
    }

    return tempMatrix;
};

// Extracts points from a binary matrix
const getPointsFromMatrix = (matrix: number[][]): {x: number, y: number}[] => {
    const points: {x: number, y: number}[] = [];
    for (let y = 0; y < matrix.length; y++) {
        for (let x = 0; x < matrix[0].length; x++) {
            if (matrix[y][x] === 1) {
                points.push({ x, y });
            }
        }
    }
    return points;
}

// Calculates the directed Hausdorff distance from set A to set B
const directedHausdorff = (setA: {x:number, y:number}[], setB: {x:number, y:number}[]): number => {
    let maxDist = 0;
    for (const pointA of setA) {
        let minDist = Infinity;
        for (const pointB of setB) {
            const dist = Math.hypot(pointA.x - pointB.x, pointA.y - pointB.y);
            if (dist < minDist) {
                minDist = dist;
            }
        }
        if (minDist > maxDist) {
            maxDist = minDis;
        }
    }
    return maxDist;
};

// --- End of New Scoring Logic ---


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

  const checkCalligraphyLocally = async (): Promise<number> => {
    return new Promise(async (resolve) => {
        if (!canvasRef.current || !templateCanvasRef.current) return resolve(0);
        
        const userCanvas = canvasRef.current.getCanvasElement();
        if (!userCanvas) return resolve(0);

        const { width, height } = userCanvas;
        const templateCtx = templateCanvasRef.current.getContext('2d', { willReadFrequently: true });
        if (!templateCtx) return resolve(0);

        // Render the template image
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
            templateCtx.drawImage(img, 0, 0);
            URL.revokeObjectURL(url);
            
            // Get image data for both canvases
            const templateImageData = templateCtx.getImageData(0, 0, width, height);
            const userImageData = userCanvas.getContext('2d')!.getImageData(0, 0, width, height);

            // Get binary matrices and then "skeletons"
            const templateMatrix = getBinaryMatrix(templateImageData);
            const userMatrix = getBinaryMatrix(userImageData);

            const templateSkeleton = thinning(templateMatrix);
            const userSkeleton = thinning(userMatrix);

            const templatePoints = getPointsFromMatrix(templateSkeleton);
            const userPoints = getPointsFromMatrix(userSkeleton);
            
            if (userPoints.length < 20) return resolve(0); // Not enough points to be a letter

            // Calculate Hausdorff distance
            const hausdorffDist = Math.max(directedHausdorff(userPoints, templatePoints), directedHausdorff(templatePoints, userPoints));
            
            // Convert distance to a similarity score (0-100)
            // This is an empirical formula, can be tuned.
            // A smaller distance means a higher score.
            const maxPossibleDist = Math.hypot(width, height) / 4; // A reasonable max distance for a bad match
            const similarity = Math.max(0, 1 - (hausdorffDist / maxPossibleDist));
            
            const score = Math.round(similarity * 100);

            resolve(score);
        };

        img.onerror = () => resolve(0);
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
        const score = await checkCalligraphyLocally();
        
        let feedback = "";
        if (score >= 90) {
          feedback = "Barakalla! Mukammal o'xshashlik!";
          playSound('success');
        } else if (score >= LEVEL_PASS_THRESHOLD) {
          feedback = "Yaxshi natija! Keyingi vazifaga o'tishingiz mumkin.";
           playSound('success');
        } else if (score >= 50) {
          feedback = "Yomon emas! Harfning umumiy shakliga ko'proq e'tibor bering.";
          playSound('error');
        } else {
          feedback = "O'xshashlik juda past. Namuna bilan solishtirib, qayta urinib ko'ring.";
           playSound('error');
        }
        
        setAnalysis({ score, feedback });
        
        // Let the user see the feedback, then automatically handle completion.
        setTimeout(() => {
            completeTask(score); // This will handle moving to the next task/level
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
  );
}

