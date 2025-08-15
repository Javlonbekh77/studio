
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
import { useParams, useRouter } from 'next/navigation';
import { chapters, LEVEL_PASS_THRESHOLD } from '@/lib/chapters';
import { Progress } from '@/components/ui/progress';
import { useSound } from '@/hooks/use-sound';
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';
import LevelLoading from './loading';
import { AnimatePresence, motion } from 'framer-motion';
import { Certificate } from '@/components/certificate';


const CANVAS_SIZE = 500;

interface AnalysisResult {
  score: number;
  feedback: string;
}

const compareImages = (templateCanvas: HTMLCanvasElement, userCanvas: HTMLCanvasElement): AnalysisResult => {
    const templateCtx = templateCanvas.getContext('2d', { willReadFrequently: true });
    const userCtx = userCanvas.getContext('2d', { willReadFrequently: true });

    if (!templateCtx || !userCtx) return { score: 0, feedback: "Canvas context xatosi." };

    const templateData = templateCtx.getImageData(0, 0, templateCanvas.width, templateCanvas.height).data;
    const userData = userCtx.getImageData(0, 0, userCanvas.width, userCanvas.height).data;
    
    let intersection = 0;
    let userPixels = 0;
    let templatePixels = 0;

    for (let i = 0; i < templateData.length; i += 4) {
        const templateAlpha = templateData[i + 3];
        const userAlpha = userData[i + 3];

        if (userAlpha > 0) {
            userPixels++;
        }
        if (templateAlpha > 0) {
            templatePixels++;
        }
        if (templateAlpha > 0 && userAlpha > 0) {
            intersection++;
        }
    }
    
    if (userPixels === 0) {
        return { score: 0, feedback: "Iltimos, avval harfni chizing." };
    }

    const accuracy = (intersection / templatePixels);
    // Adjusted score calculation: gives more weight to accuracy and adds a base score
    // to avoid very low scores for reasonable attempts. Capped at 100.
    const score = Math.min(100, Math.round(accuracy * 100 * 1.2 + 20));

    let feedback = '';
    if (score >= 95) feedback = "Barakalla! Mukammal o'xshashlik!";
    else if (score >= 85) feedback = "Ajoyib! Juda chiroyli chiqdi!";
    else if (score >= LEVEL_PASS_THRESHOLD) feedback = "Yaxshi natija! Harfning umumiy shakli to'g'ri.";
    else if (score >= 50) feedback = "Yomon emas! Harfning umumiy shakliga va o'lchamiga ko'proq e'tibor bering.";
    else feedback = "O'xshashlik juda past. Namuna bilan solishtirib, qayta urinib ko'ring.";
    
    return { score, feedback };
};


export default function LevelPage() {
  const [strokeColor, setStrokeColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(15);
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const { width, height } = useWindowSize();
  const [showCertificateView, setShowCertificateView] = useState(false);

  const canvasRef: RefObject<DrawingCanvasRef> = useRef(null);
  const templateCanvasRef: RefObject<HTMLCanvasElement> = useRef(null);

  const { toast } = useToast();
  const router = useRouter();
  const params = useParams();
  const levelId = params.levelId as string;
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
    isLevelPassed,
    goToTask,
    setCurrentLevelId,
  } = useGameState();

  // This effect ensures the global state is in sync with the URL.
  // It's crucial for correct functioning when the user navigates directly or reloads the page.
  useEffect(() => {
    if (levelId && levelId !== currentLevelId) {
        setCurrentLevelId(levelId);
    }
  }, [levelId, currentLevelId, setCurrentLevelId]);

  // This effect resets the canvas and analysis when the task changes.
  useEffect(() => {
    // We wait for the state to sync before clearing the canvas
    if (levelId === currentLevelId) {
        handleClear(false);
        setAnalysis(null);
        setShowCertificateView(false);
    }
  }, [currentLevelId, currentTaskIndex, levelId]);


  const currentChapter = getCurrentChapter();
  const currentLevel = getCurrentLevel();
  const currentTask = getCurrentTask();
  
  // This handles the loading state and prevents rendering with stale data.
  if (!currentChapter || !currentLevel || !currentTask || levelId !== currentLevelId || !user) {
    return <LevelLoading />;
  }


  const displayContent = currentTask.content;
  const isExam = currentLevel.id.includes('word');
  const examPassed = isExam && isLevelPassed(currentLevel.id);
  
  const chapterIndex = chapters.findIndex(c => c.id === currentChapterId);
  const nextChapter = (chapterIndex !== -1 && chapterIndex < chapters.length - 1) ? chapters[chapterIndex + 1] : null;


  const renderTemplateToCanvas = () => {
    return new Promise<void>((resolve, reject) => {
        if (!templateCanvasRef.current) return reject(new Error("Template canvas ref not found"));

        const canvas = templateCanvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error("Could not get 2D context"));

        const { width, height } = canvas;
        ctx.clearRect(0, 0, width, height);
        
        const fontSize = isExam ? '150px' : '250px';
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

        const chapterWasPassed = isChapterPassed(currentChapter.id);

        completeTask(result.score);

        if (result.score >= LEVEL_PASS_THRESHOLD) {
            playSound('success');
            setShowConfetti(true);

            // This check is to see if the whole chapter was just passed with this task
            const chapterIsPassedNow = isLevelPassed(currentLevel.id) && currentLevel.tasks[currentLevel.tasks.length-1].id === currentTask.id;
            
            setTimeout(() => {
                setShowConfetti(false);
                if (isExam && chapterIsPassedNow) {
                     setShowCertificateView(true);
                } else {
                    const levelTasks = currentLevel.tasks;
                    if (currentTaskIndex < levelTasks.length - 1) {
                         goToTask(currentTaskIndex + 1);
                    } else {
                         const chapterLevels = currentChapter.levels;
                         const currentLevelIndex = chapterLevels.findIndex(l => l.id === currentLevel.id);
                          if (currentLevelIndex < chapterLevels.length - 1) {
                                const nextLevel = chapterLevels[currentLevelIndex + 1];
                                setCurrentLevelId(nextLevel.id);
                          }
                    }
                }
                setIsLoading(false);
            }, 3000); // 3-second delay for celebration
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
          <CardHeader>
             <CardTitle className="text-center text-xl sm:text-2xl font-semibold">"{displayContent}" yozing</CardTitle>
             <CardDescription className="text-center">{currentChapter.title} / {currentLevel.title} ({currentTaskIndex + 1}/{currentLevel.tasks.length})</CardDescription>
             <Progress value={levelProgress} className="w-full h-2" />
          </CardHeader>
          <CardContent>
            <AnimatePresence mode="wait">
             {showCertificateView ? (
                 <motion.div
                    key="certificate"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.5 }}
                >
                     <Certificate 
                        studentName={`${user.firstName} ${user.lastName}`}
                        chapterTitle={currentChapter.title}
                        date={new Date()}
                    />
                    <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
                        {nextChapter ? (
                            <Button size="lg" variant="default" onClick={() => router.push(`/chapters/${nextChapter.id}`)}>
                                Keyingi bo'limga o'tish
                                <ArrowRight className="ml-2 h-5 w-5" />
                            </Button>
                        ) : (
                            <Button size="lg" variant="default" onClick={() => router.push('/dashboard')}>
                                Bosh sahifaga qaytish
                                <ArrowRight className="ml-2 h-5 w-5" />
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
                        className={`font-cursive stroke-gray-300 ${isExam ? 'text-[100px] sm:text-[120px] md:text-[150px]' : 'text-[180px] sm:text-[220px] md:text-[250px]'} fill-none`}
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
            </motion.div>
            )}
           </AnimatePresence>
            
            {analysis && !showCertificateView && (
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

            {isExam && !showCertificateView && (
                 <Card className="mt-6 transition-all duration-500 ease-in-out">
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                             <AnimatePresence mode="wait">
                                {examPassed ? (
                                    <motion.div key="trophy" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }}>
                                        <Trophy className="w-6 h-6 text-yellow-500" />
                                    </motion.div>
                                ) : (
                                    <motion.div key="lock" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }}>
                                        <Lock className="w-6 h-6 text-muted-foreground" />
                                    </motion.div>
                                )}
                            </AnimatePresence>
                           Bo'lim Sertifikati
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="text-center">
                        <AnimatePresence mode="wait">
                            {examPassed ? (
                                <motion.div
                                    key="unlocked"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 }}
                                    className="flex flex-col items-center space-y-4"
                                >
                                    <p className="text-lg font-semibold text-green-600">Tabriklaymiz! Siz imtihondan o'tdingiz!</p>
                                    <p className="text-muted-foreground">Endi siz ushbu bo'lim uchun maxsus sertifikatga egasiz.</p>
                                    <Button onClick={() => setShowCertificateView(true)}>
                                        Sertifikatni Ko'rish
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                    </Button>
                                </motion.div>
                            ) : (
                                 <motion.div
                                    key="locked"
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 }}
                                >
                                    <p className="text-muted-foreground">Imtihonni muvaffaqiyatli yakunlab, ushbu yutuqni oching.</p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </CardContent>
                </Card>
            )}

          </CardContent>
        </Card>
    </div>
  );
}

    