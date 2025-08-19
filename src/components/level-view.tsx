
'use client';

import { useState, useRef, type RefObject, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DrawingCanvas, type DrawingCanvasRef } from '@/components/drawing-canvas';
import { Eraser, PenLine, Sparkles, Award, PlayCircle, Undo2, CheckCircle, XCircle, Lock, Trophy, ArrowRight } from 'lucide-react';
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
import { useRouter } from 'next/navigation';
import { chapters, LEVEL_PASS_THRESHOLD } from '@/lib/chapters';
import { Progress } from '@/components/ui/progress';
import { useSound } from '@/hooks/use-sound';
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';
import LevelLoading from '@/app/levels/[levelId]/loading';
import { AnimatePresence, motion } from 'framer-motion';
import { Certificate } from '@/components/certificate';
import Link from 'next/link';
import { useIsMobile } from '@/hooks/use-mobile';
import { toPng } from 'html-to-image';


const CANVAS_SIZE = 500;

type CompareOptions = {
  binThreshold?: number;
  toleranceRadius?: number;
  maxShift?: number;
  weights?: { coverage: number; overflow: number; smoothness: number };
  strokePoints?: Array<{x:number,y:number}>;
};

interface AnalysisResult {
  score: number;
  coverage: number;
  overflow: number;
  smoothness: number;
  shift: {dx:number, dy:number};
  feedback: string;
};

function getBinaryMask(canvas: HTMLCanvasElement, thr = 20): Uint8Array {
  const w = canvas.width, h = canvas.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const { data } = ctx.getImageData(0, 0, w, h);
  const mask = new Uint8Array(w * h);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    const a = data[i+3];
    mask[p] = a > thr ? 1 : 0;
  }
  return mask;
}

function dilateMask(mask: Uint8Array, w: number, h: number, r: number): Uint8Array {
  if (r <= 0) return mask.slice();
  const out = new Uint8Array(w*h);
  const r2 = r*r;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let on = 0;
      if (mask[y*w + x]) { out[y*w + x] = 1; continue; }
      for (let dy = -r; dy <= r && !on; dy++) {
        const yy = y + dy; if (yy < 0 || yy >= h) continue;
        for (let dx = -r; dx <= r; dx++) {
          if (dx*dx + dy*dy > r2) continue;
          const xx = x + dx; if (xx < 0 || xx >= w) continue;
          if (mask[yy*w + xx]) { on = 1; break; }
        }
      }
      out[y*w + x] = on;
    }
  }
  return out;
}

function shiftMask(mask: Uint8Array, w:number, h:number, dx:number, dy:number): Uint8Array {
  const out = new Uint8Array(w*h);
  for (let y=0; y<h; y++){
    const yy = y + dy; if (yy < 0 || yy >= h) continue;
    for (let x=0; x<w; x++){
      const xx = x + dx; if (xx < 0 || xx >= w) continue;
      out[yy*w + xx] = mask[y*w + x];
    }
  }
  return out;
}

function sum(mask: Uint8Array): number {
  let s = 0; for (let i=0;i<mask.length;i++) s += mask[i]; return s;
}

function intersectionArea(a: Uint8Array, b: Uint8Array): number {
  let s = 0; for (let i=0;i<a.length;i++) s += (a[i] & b[i]);
  return s;
}

function coverageMetric(tmpl: Uint8Array, userDil: Uint8Array): number {
  const A = sum(tmpl); if (A === 0) return 0;
  return intersectionArea(tmpl, userDil) / A;
}

function overflowMetric(user: Uint8Array, tmplDil: Uint8Array): number {
  const U = sum(user); if (U === 0) return 1;
  let outside = 0;
  for (let i=0;i<user.length;i++) if (user[i] && !tmplDil[i]) outside++;
  return outside / U;
}

function smoothnessMetric(points: Array<{x:number,y:number}>): number {
  if (!points || points.length < 3) return 1;
  let sumAng = 0, cnt = 0, len = 0;
  for (let i=2;i<points.length;i++){
    const a = points[i-2], b = points[i-1], c = points[i];
    const v1x = b.x - a.x, v1y = b.y - a.y;
    const v2x = c.x - b.x, v2y = c.y - b.y;
    const l1 = Math.hypot(v1x, v1y), l2 = Math.hypot(v2x, v2y);
    if (l1 === 0 || l2 === 0) continue;
    const cos = (v1x*v2x + v1y*v2y) / (l1*l2);
    const ang = Math.acos(Math.max(-1, Math.min(1, cos)));
    sumAng += ang; cnt++; len += l2;
  }
  if (cnt === 0) return 1;
  const avgTurn = sumAng / cnt;
  const norm = Math.max(0, 1 - avgTurn / (Math.PI/2));
  const lengthFactor = Math.min(1, len / 300);
  return 0.5*norm + 0.5*lengthFactor;
}

const compareDrawings = (
  templateCanvas: HTMLCanvasElement,
  userCanvas: HTMLCanvasElement,
  opts: CompareOptions = {}
): AnalysisResult => {
  const w = templateCanvas.width, h = templateCanvas.height;
  const {
    binThreshold = 20,
    toleranceRadius = 6,
    maxShift = 4,
    weights = { coverage: 0.6, overflow: 0.3, smoothness: 0.1 },
    strokePoints
  } = opts;
  
  const userMask = getBinaryMask(userCanvas, binThreshold);
  if (sum(userMask) < 20) {
      return { score: 0, coverage: 0, overflow: 1, smoothness: 0, shift: {dx:0, dy:0}, feedback: "Iltimos, harfni to'liqroq chizing." };
  }

  const tmpl = getBinaryMask(templateCanvas, binThreshold);

  const userDil = dilateMask(userMask, w, h, toleranceRadius);
  const tmplDil = dilateMask(tmpl, w, h, toleranceRadius);

  let best = {dx:0, dy:0, cov:-1};
  for (let dy = -maxShift; dy <= maxShift; dy++) {
    for (let dx = -maxShift; dx <= maxShift; dx++) {
      const cov = coverageMetric(tmpl, shiftMask(userDil, w, h, dx, dy));
      if (cov > best.cov) best = {dx, dy, cov};
    }
  }

  const userDilShifted = shiftMask(userDil, w, h, best.dx, best.dy);
  const tmplDilShifted = shiftMask(tmplDil, w, h, -best.dx, -best.dy); 

  const coverage = coverageMetric(tmpl, userDilShifted);
  const overflow = overflowMetric(userMask, tmplDilShifted);
  const smoothness = strokePoints ? smoothnessMetric(strokePoints) : 1;

  const raw =
    weights.coverage * coverage +
    weights.overflow * (1 - overflow) +
    weights.smoothness * smoothness;
  
  const score = Math.max(0, Math.min(100, raw * 100));

  let feedback = '';
  if (score >= 95) feedback = "Barakalla! Mukammal o'xshashlik!";
  else if (score >= 85) feedback = "Ajoyib! Harfning shakli deyarli mukammal!";
  else if (score >= LEVEL_PASS_THRESHOLD) feedback = "Yaxshi natija! Harfning umumiy shakli to'g'ri.";
  else if (score >= 50) feedback = "Yomon emas! Andozadan tashqariga chiqmaslikka va shaklni to'liqroq qoplashga harakat qiling.";
  else feedback = "O'xshashlik juda past. Namuna bilan solishtirib, qayta urinib ko'ring.";

  return {
    score: score,
    coverage,
    overflow,
    smoothness,
    shift: {dx: best.dx, dy: best.dy},
    feedback
  };
}


interface LevelViewProps {
    levelId: string;
}

export function LevelView({ levelId }: LevelViewProps) {
  const [strokeColor, setStrokeColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(15);
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const { width, height } = useWindowSize();
  const [showCertificateView, setShowCertificateView] = useState(false);
  const isMobile = useIsMobile();

  const canvasRef: RefObject<DrawingCanvasRef> = useRef(null);
  const templateContainerRef: RefObject<HTMLDivElement> = useRef(null);

  const { toast } = useToast();
  const router = useRouter();
  const { playSound } = useSound();
  
  const { 
    user,
    currentLevelId, 
    currentTaskIndex,
    currentChapterId,
    getCurrentTask, 
    getCurrentLevel, 
    getCurrentChapter,
    completeTask,
    getBestScoreForTask,
    isChapterPassed,
    isLevelPassed,
    goToTask,
    setCurrentLevelId,
  } = useGameState();

  useEffect(() => {
    if (levelId && levelId !== currentLevelId) {
        setCurrentLevelId(levelId);
    }
  }, [levelId, currentLevelId, setCurrentLevelId]);

  useEffect(() => {
    const isExamFinished = isChapterPassed(currentChapterId);
    if (isExam && isExamFinished) {
        setShowCertificateView(true);
    } else if (levelId === currentLevelId) {
        handleClear(false);
        setAnalysis(null);
        setShowCertificateView(false);
    }
  }, [currentLevelId, currentTaskIndex, levelId]);

  const currentChapter = getCurrentChapter();
  const currentLevel = getCurrentLevel();
  const currentTask = getCurrentTask();
  
  if (!currentChapter || !currentLevel || !currentTask || levelId !== currentLevelId || !user) {
    return <LevelLoading />;
  }

  const displayContent = currentTask.content;
  const isExam = currentLevel.id.includes('word');
  
  const chapterIndex = chapters.findIndex(c => c.id === currentChapterId);
  const nextChapter = (chapterIndex !== -1 && chapterIndex < chapters.length - 1) ? chapters[chapterIndex + 1] : null;

  const handleClear = (playSoundEffect = true) => {
    if(playSoundEffect) playSound('erase');
    canvasRef.current?.clearCanvas();
    setAnalysis(null);
  };
  
  const handleUndo = () => {
    playSound('click');
    canvasRef.current?.undoLastStroke();
  };
  
  const getTemplateCanvas = async (): Promise<HTMLCanvasElement> => {
      return new Promise((resolve, reject) => {
        const node = templateContainerRef.current;
        if (!node) {
            return reject(new Error('Template container not found'));
        }

        toPng(node, { 
            width: CANVAS_SIZE, 
            height: CANVAS_SIZE,
            pixelRatio: 1, // Ensure 1:1 mapping
            backgroundColor: 'white' // Ensure background is solid for consistent results
        })
        .then((dataUrl) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = CANVAS_SIZE;
                canvas.height = CANVAS_SIZE;
                const ctx = canvas.getContext('2d');
                if (!ctx) return reject(new Error('Could not get context'));
                ctx.drawImage(img, 0, 0);
                resolve(canvas);
            };
            img.onerror = reject;
            img.src = dataUrl;
        })
        .catch(reject);
    });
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
        const templateCanvas = await getTemplateCanvas();
        const userCanvas = canvasRef.current.getCanvasElement();
        const strokePoints = canvasRef.current.getStrokePoints();

        if (!userCanvas) {
            throw new Error("Canvas element topilmadi.");
        }
        
        const result = compareDrawings(templateCanvas, userCanvas, {
            toleranceRadius: Math.round(strokeWidth / 2) + 3,
            maxShift: 5,
            strokePoints: strokePoints,
        });
        
        setAnalysis(result);
        completeTask(result.score);
        
        if (result.score >= LEVEL_PASS_THRESHOLD) {
            playSound('success');
            setShowConfetti(true);
            
            setTimeout(() => {
                setShowConfetti(false);
                const chapterIsPassedNow = isLevelPassed(currentLevel.id);
                
                if (isExam && chapterIsPassedNow) {
                     setShowCertificateView(true);
                } else {
                    const levelTasks = currentLevel.tasks;
                    const isLastTask = currentTaskIndex >= levelTasks.length - 1;

                    if (!isLastTask) {
                         goToTask(currentTaskIndex + 1);
                    } else {
                         const chapterLevels = currentChapter.levels;
                         const currentLevelIndex = chapterLevels.findIndex(l => l.id === currentLevel.id);
                         const isLastLevel = currentLevelIndex >= chapterLevels.length - 1;
                         
                          if (!isLastLevel) {
                                const nextLevel = chapterLevels[currentLevelIndex + 1];
                                router.push(`/levels/${nextLevel.id}`);
                          } else {
                                router.push(`/chapters/${currentChapter.id}`);
                          }
                    }
                }
                setIsLoading(false);
            }, 3000); 

        } else {
            playSound('error');
            setIsLoading(false);
        }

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
           <AnimatePresence mode="wait">
             {showCertificateView ? (
                 <motion.div
                    key="certificate"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.5 }}
                    className="p-4 sm:p-6"
                >
                     <Certificate 
                        studentName={`${user.firstName} ${user.lastName}`}
                        chapterTitle={currentChapter.title}
                        date={new Date()}
                    />
                    <div className="mt-6 flex flex-col sm:flex-row gap-4 justify-center">
                        <Button size="lg" asChild>
                            <Link href={`/new?tab=achievements`} prefetch>
                                <Trophy className="mr-2 h-5 w-5" />
                                Barcha Yutuqlarim
                            </Link>
                        </Button>
                        {nextChapter ? (
                            <Button size="lg" variant="default" asChild>
                                <Link href={`/chapters/${nextChapter.id}`} prefetch>
                                    Keyingi bo'limga o'tish
                                    <ArrowRight className="ml-2 h-5 w-5" />
                                </Link>
                            </Button>
                        ) : (
                             <Button size="lg" variant="default" asChild>
                                <Link href='/new?tab=dashboard' prefetch>
                                    Bosh sahifaga qaytish
                                    <ArrowRight className="ml-2 h-5 w-5" />
                                </Link>
                            </Button>
                        )}
                    </div>
                </motion.div>
             ) : (
             <motion.div 
                key="canvas"
                initial={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
             >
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
                        <div ref={templateContainerRef} className="absolute inset-0 pointer-events-none flex items-center justify-center">
                             <svg width="100%" height="100%" viewBox="0 0 400 400" className="absolute inset-0 pointer-events-none">
                                <text
                                    x="50%"
                                    y="50%"
                                    dy="0.35em"
                                    textAnchor="middle"
                                    className={`font-cursive fill-none stroke-gray-400 ${isExam ? 'text-[100px] sm:text-[120px] md:text-[150px]' : 'text-[180px] sm:text-[220px] md:text-[250px]'}`}
                                    strokeWidth="20"
                                    strokeLinejoin="round"
                                    strokeLinecap="round"
                                >
                                    {displayContent}
                                </text>
                            </svg>
                        </div>
                        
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

                    <div className="mt-4 grid grid-cols-5 gap-2">
                        <motion.div className="col-span-1" whileTap={{ scale: 0.95 }}>
                            <Button variant="outline" onClick={handleUndo} disabled={isLoading} className="w-full" size={isMobile ? 'icon' : 'default'}>
                                <Undo2 className={isMobile ? "" : "mr-2"}/>
                                 {!isMobile && 'Ortga'}
                            </Button>
                        </motion.div>
                        <motion.div className="col-span-1" whileTap={{ scale: 0.95 }}>
                            <Button variant="outline" onClick={() => handleClear()} disabled={isLoading} className="w-full" size={isMobile ? 'icon' : 'default'}>
                                <Eraser className={isMobile ? "" : "mr-2"}/>
                                {!isMobile && 'Tozalash'}
                            </Button>
                        </motion.div>
                        <motion.div className="col-span-3" whileTap={{ scale: 0.95 }}>
                            <Button onClick={handleCheck} disabled={isLoading} className="w-full">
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
                        </motion.div>
                    </div>
                </CardContent>
            </motion.div>
            )}
           </AnimatePresence>
        </Card>
        
        {analysis && !showCertificateView && (
            <div className="mt-4 space-y-2">
                <Alert className={analysis.score >= LEVEL_PASS_THRESHOLD ? "border-green-500/50 text-green-700 [&>svg]:text-green-700" : "border-destructive/50"}>
                    <Award className="h-4 w-4" />
                    <AlertTitle>Natija ( {Math.round(analysis.score)} / 100 )</AlertTitle>
                    <AlertDescription>
                        {analysis.feedback}
                         <div className='text-xs mt-2 text-muted-foreground space-y-1'>
                            <p>
                                <span className='font-semibold'>Andozani qoplash:</span> {Math.round(analysis.coverage * 100)}% 
                                <em className="ml-1 text-gray-500">(namunaning qanchalik to'g'ri qoplaganingiz)</em>
                            </p>
                            <p>
                                <span className='font-semibold'>Tashqariga chiqish:</span> {Math.round(analysis.overflow * 100)}%
                                 <em className="ml-1 text-gray-500">(chiziqlaringiz namunadan qanchalik chetga chiqqani)</em>
                            </p>
                             <p>
                                <span className='font-semibold'>Silliqlik:</span> {Math.round(analysis.smoothness * 100)}%
                                 <em className="ml-1 text-gray-500">(chiziqlaringiz qanchalik tekis va titroqsiz ekanligi)</em>
                            </p>
                        </div>
                    </AlertDescription>
                </Alert>
            </div>
        )}
            
        {!showCertificateView && isExam && (
            <Card className="mt-6">
                <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                        <Trophy className="text-yellow-500" />
                        Bo'lim Sertifikati
                    </CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                    {isChapterPassed(currentChapter.id) ? (
                        <div className="space-y-3">
                             <p className="text-muted-foreground">Tabriklaymiz! Siz imtihondan o'tdingiz va ushbu yutuqni qo'lga kiritdingiz!</p>
                             <Button asChild>
                                <Link href={`/new?tab=achievements`} prefetch>
                                   Sertifikatni Ko'rish
                                </Link>
                             </Button>
                        </div>
                    ) : (
                         <div className="flex flex-col items-center space-y-2 text-muted-foreground">
                            <Lock className="w-8 h-8"/>
                            <p>Imtihonni muvaffaqiyatli yakunlab, ushbu yutuqni oching.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        )}

        {!showCertificateView && (
            <Card className="mt-6">
                <CardHeader>
                    <CardTitle className="text-lg">Bo'limdagi Mashqlar: {currentLevel.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                    {currentLevel.tasks.map((task, index) => {
                        const score = getBestScoreForTask(currentLevel.id, task.id);
                        const passed = score >= LEVEL_PASS_THRESHOLD;
                        const isCurrent = index === currentTaskIndex;
                        const taskName = task.content.length > 1 ? `So'z: ${task.content}` : (task.content === task.content.toUpperCase() ? "Katta harf: " : "Kichik harf: ") + task.content;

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
        )}
    </div>
  );
}

    