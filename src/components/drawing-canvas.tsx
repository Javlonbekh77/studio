
'use client';

import {
  useRef,
  useEffect,
  useState,
  forwardRef,
  useImperativeHandle,
  type MouseEvent,
  type TouchEvent,
} from 'react';
import { cn } from '@/lib/utils';

interface Point {
  x: number;
  y: number;
}

interface DrawingCanvasProps {
  width: number;
  height: number;
  className?: string;
  strokeColor?: string;
  strokeWidth?: number;
}

export interface DrawingCanvasRef {
  clearCanvas: () => void;
  getCanvasDataURL: () => string;
  isCanvasEmpty: () => boolean;
  undoLastStroke: () => void;
  getCanvasElement: () => HTMLCanvasElement | null;
  getStrokePoints: () => Point[];
}

export const DrawingCanvas = forwardRef<DrawingCanvasRef, DrawingCanvasProps>(
  ({ width, height, className, strokeColor = '#000000', strokeWidth = 5 }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [canvasIsEmpty, setCanvasIsEmpty] = useState(true);
    
    // Use a flat array for points and an array to store stroke lengths
    const allPoints = useRef<Point[]>([]);
    const strokeLengths = useRef<number[]>([]);

    const getContext = () => {
        const canvas = canvasRef.current;
        return canvas?.getContext('2d', { willReadFrequently: true });
    }

    const redrawCanvas = () => {
        const ctx = getContext();
        if (!ctx || !canvasRef.current) return;
        
        ctx.clearRect(0, 0, width, height);

        let pointIndex = 0;
        for (const length of strokeLengths.current) {
            if (length > 0) {
                ctx.beginPath();
                const startPoint = allPoints.current[pointIndex];
                ctx.moveTo(startPoint.x, startPoint.y);

                for (let i = 1; i < length; i++) {
                    const currentPoint = allPoints.current[pointIndex + i];
                    ctx.lineTo(currentPoint.x, currentPoint.y);
                }
                ctx.stroke();
            }
            pointIndex += length;
        }
    }

    useEffect(() => {
        const ctx = getContext();
        if (!ctx) return;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
    }, [width, height]);

    useEffect(() => {
      const ctx = getContext();
      if (!ctx) return;
      ctx.strokeStyle = strokeColor;
      redrawCanvas();
    }, [strokeColor]);

    useEffect(() => {
        const ctx = getContext();
        if(!ctx) return;
        ctx.lineWidth = strokeWidth;
        redrawCanvas();
    }, [strokeWidth])

    const getCoords = (event: MouseEvent<HTMLCanvasElement> | TouchEvent<HTMLCanvasElement>): Point | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      
      let clientX, clientY;

      if ('touches' in event) {
        if (event.touches.length === 0) return null;
        event.preventDefault();
        clientX = event.touches[0].clientX;
        clientY = event.touches[0].clientY;
      } else {
        clientX = event.clientX;
        clientY = event.clientY;
      }

      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;

      return { 
        x: (clientX - rect.left) * scaleX, 
        y: (clientY - rect.top) * scaleY
      };
    }

    const startDrawing = (event: MouseEvent<HTMLCanvasElement> | TouchEvent<HTMLCanvasElement>) => {
      const currentPoint = getCoords(event);
      if (!currentPoint) return;

      const ctx = getContext();
      if (!ctx) return;
      
      setIsDrawing(true);
      setCanvasIsEmpty(false);
      
      strokeLengths.current.push(1); // Start a new stroke
      allPoints.current.push(currentPoint);

      ctx.beginPath();
      ctx.moveTo(currentPoint.x, currentPoint.y);
    };

    const finishDrawing = () => {
      if (!isDrawing) return;
      setIsDrawing(false);
      getContext()?.closePath();
    };

    const draw = (event: MouseEvent<HTMLCanvasElement> | TouchEvent<HTMLCanvasElement>) => {
      if (!isDrawing) return;
      const currentPoint = getCoords(event);
      if (!currentPoint) return;

      const ctx = getContext();
      if (!ctx) return;
      
      const lastPoint = allPoints.current[allPoints.current.length - 1];
      ctx.beginPath();
      ctx.moveTo(lastPoint.x, lastPoint.y);
      ctx.lineTo(currentPoint.x, currentPoint.y);
      ctx.stroke();
      
      allPoints.current.push(currentPoint);
      strokeLengths.current[strokeLengths.current.length - 1]++;
    };

    useImperativeHandle(ref, () => ({
      clearCanvas() {
        const canvas = canvasRef.current;
        const context = getContext();
        if (canvas && context) {
          context.clearRect(0, 0, canvas.width, canvas.height);
          allPoints.current = [];
          strokeLengths.current = [];
          setCanvasIsEmpty(true);
        }
      },
      getCanvasDataURL() {
        const canvas = canvasRef.current;
        if (!canvas || canvasIsEmpty) {
          return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
        }
        return canvas.toDataURL('image/png');
      },
      isCanvasEmpty() {
        return canvasIsEmpty;
      },
      undoLastStroke() {
        if (strokeLengths.current.length > 0) {
            const lastStrokeLength = strokeLengths.current.pop() || 0;
            allPoints.current.splice(-lastStrokeLength);
            redrawCanvas();
        }
        if (allPoints.current.length === 0) {
            setCanvasIsEmpty(true);
        }
      },
      getCanvasElement() {
        return canvasRef.current;
      },
      getStrokePoints() {
        return allPoints.current;
      }
    }));

    return (
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className={cn('absolute inset-0 w-full h-full cursor-crosshair touch-none z-10', className)}
        onMouseDown={startDrawing}
        onMouseUp={finishDrawing}
        onMouseMove={draw}
        onMouseLeave={finishDrawing}
        onTouchStart={startDrawing}
        onTouchEnd={finishDrawing}
        onTouchMove={draw}
        aria-label="Drawing canvas"
      />
    );
  }
);

DrawingCanvas.displayName = 'DrawingCanvas';

    