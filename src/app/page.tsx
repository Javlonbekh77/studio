'use client';

import { useState, useRef, type RefObject } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DrawingCanvas, type DrawingCanvasRef } from '@/components/drawing-canvas';
import { ALIF_TEMPLATE } from '@/components/letter-template';
import { Eraser, PenLine } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';


export default function Home() {
  const [strokeColor, setStrokeColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(5);
  const canvasRef: RefObject<DrawingCanvasRef> = useRef(null);
  
  const handleClear = () => {
    canvasRef.current?.clearCanvas();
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
            Harfni chiroyli qilib chizishni mashq qiling!
          </p>
        </header>

        <Card className="w-full shadow-lg">
          <CardHeader>
             <CardTitle className="text-center text-2xl font-semibold">"Alif" harfini chizing</CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className="relative w-full aspect-square rounded-lg overflow-hidden bg-white shadow-inner border"
              aria-label="Drawing area"
            >
              <div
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
              <DrawingCanvas ref={canvasRef} width={500} height={500} strokeColor={strokeColor} strokeWidth={strokeWidth} />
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
                        min={1}
                        max={20}
                        step={1}
                        value={[strokeWidth]}
                        onValueChange={(value) => setStrokeWidth(value[0])}
                    />
                </div>
            </div>

            <div className="mt-4">
              <Button variant="outline" onClick={handleClear} className="w-full">
                <Eraser className="mr-2 h-4 w-4" />
                Tozalash
              </Button>
            </div>

          </CardContent>
        </Card>
        
      </div>
    </main>
  );
}
