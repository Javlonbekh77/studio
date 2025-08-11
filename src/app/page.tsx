'use client';

import { useState, useRef, type RefObject } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { DrawingCanvas, type DrawingCanvasRef } from '@/components/drawing-canvas';
import { ALIF_TEMPLATE } from '@/components/letter-template';
import { getSimilarityScore } from '@/app/actions';
import { Loader2, Eraser, Check, PenLine } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { cn } from '@/lib/utils';

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [similarityScore, setSimilarityScore] = useState<number | null>(null);
  const canvasRef: RefObject<DrawingCanvasRef> = useRef(null);
  const templateRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const handleClear = () => {
    canvasRef.current?.clearCanvas();
    setSimilarityScore(null);
  };

  const handleCheck = async () => {
    const drawingDataUri = canvasRef.current?.getCanvasDataURL();
    if (!drawingDataUri || drawingDataUri.endsWith(';,') || drawingDataUri.endsWith('empty.png')) { // check for empty canvas
      toast({
        variant: "destructive",
        title: "Empty Canvas",
        description: "Please draw on the canvas before checking.",
      })
      return;
    }

    setIsLoading(true);
    setSimilarityScore(null);

    const templateElement = templateRef.current;
    if (!templateElement) {
        toast({
            variant: "destructive",
            title: "Template Error",
            description: "Could not find the letter template.",
        });
        setIsLoading(false);
        return;
    }
    
    // Temporarily change style for screenshot
    templateElement.style.color = 'black';

    const { toPng } = await import('html-to-image');
    const templateDataUri = await toPng(templateElement, { 
        canvasWidth: 500, 
        canvasHeight: 500,
        backgroundColor: 'white'
    });
    
    // Restore style
    templateElement.style.color = '';


    const result = await getSimilarityScore({ drawingDataUri, templateDataUri });

    if (result.error) {
      toast({
        variant: "destructive",
        title: "Analysis Error",
        description: result.error,
      })
    } else if(result.score !== null) {
      setSimilarityScore(result.score);
    }
    setIsLoading(false);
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
            Trace the letter and see how well you did!
          </p>
        </header>

        <Card className="w-full shadow-lg">
          <CardHeader>
            <CardTitle className="text-center text-2xl font-semibold">Practice Canvas</CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className="relative w-full aspect-square rounded-lg overflow-hidden bg-white shadow-inner border"
              aria-label="Drawing area"
            >
              <div
                ref={templateRef}
                className="absolute inset-0 w-full h-full flex items-center justify-center pointer-events-none"
                aria-hidden="true"
              >
                  <span
                    className={cn(
                      'text-[350px] font-bold',
                      'text-transparent bg-clip-text',
                      'bg-repeat bg-[length:10px_10px]',
                      'bg-[radial-gradient(circle_at_center,hsl(var(--border))_1px,transparent_1px)]'
                    )}
                  >
                      {ALIF_TEMPLATE}
                  </span>
              </div>
              <DrawingCanvas ref={canvasRef} width={500} height={500} />
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <Button variant="outline" onClick={handleClear} disabled={isLoading}>
                <Eraser className="mr-2 h-4 w-4" />
                Clear
              </Button>
              <Button onClick={handleCheck} disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Check className="mr-2 h-4 w-4" />
                )}
                Check
              </Button>
            </div>
          </CardContent>
        </Card>
        
        <div className="mt-6 w-full h-24 flex items-center justify-center">
          {isLoading && (
            <div className="text-center text-muted-foreground animate-pulse">
              <p>Analyzing your drawing...</p>
            </div>
          )}
          {similarityScore !== null && !isLoading && (
            <div className="w-full text-center">
              <p className="text-lg font-medium mb-2">
                Similarity Score: <span className="font-bold text-primary">{similarityScore}%</span>
              </p>
              <Progress value={similarityScore} className="h-3" />
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
