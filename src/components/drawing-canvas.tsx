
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
}

export const DrawingCanvas = forwardRef<DrawingCanvasRef, DrawingCanvasProps>(
  ({ width, height, className, strokeColor = '#000000', strokeWidth = 5 }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [canvasIsEmpty, setCanvasIsEmpty] = useState(true);
    
    // Store history of canvas states for undo functionality
    const history = useRef<ImageData[]>([]);
    const lastPoint = useRef<Point | null>(null);

    const getContext = () => {
        const canvas = canvasRef.current;
        return canvas?.getContext('2d', { willReadFrequently: true });
    }

    const saveState = () => {
        const ctx = getContext();
        if (!ctx || !canvasRef.current) return;
        history.current.push(ctx.getImageData(0, 0, canvasRef.current.width, canvasRef.current.height));
    }

    const restoreState = () => {
        const ctx = getContext();
        if (!ctx || !canvasRef.current) return;
        
        // Remove the last state to go back to the previous one
        history.current.pop();

        if (history.current.length > 0) {
            ctx.putImageData(history.current[history.current.length - 1], 0, 0);
        } else {
            // If history is empty, clear the canvas
            ctx.clearRect(0, 0, width, height);
            setCanvasIsEmpty(true);
        }
    }

    useEffect(() => {
        const ctx = getContext();
        if (!ctx) return;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        saveState(); // Save initial blank state
    }, [width, height]);

    useEffect(() => {
      const ctx = getContext();
      if (!ctx) return;
      ctx.strokeStyle = strokeColor;
    }, [strokeColor]);

    useEffect(() => {
        const ctx = getContext();
        if(!ctx) return;
        ctx.lineWidth = strokeWidth;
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
      lastPoint.current = currentPoint;
      setCanvasIsEmpty(false);

      ctx.beginPath();
      ctx.moveTo(currentPoint.x, currentPoint.y);
    };

    const finishDrawing = () => {
      if (!isDrawing) return;
      setIsDrawing(false);
      lastPoint.current = null;
      getContext()?.closePath();
      saveState();
    };

    const draw = (event: MouseEvent<HTMLCanvasElement> | TouchEvent<HTMLCanvasElement>) => {
      if (!isDrawing) return;
      const currentPoint = getCoords(event);
      if (!currentPoint || !lastPoint.current) return;

      const ctx = getContext();
      if (!ctx) return;
      
      ctx.lineTo(currentPoint.x, currentPoint.y);
      ctx.stroke();

      lastPoint.current = currentPoint;
    };

    useImperativeHandle(ref, () => ({
      clearCanvas() {
        const canvas = canvasRef.current;
        const context = getContext();
        if (canvas && context) {
          context.clearRect(0, 0, canvas.width, canvas.height);
          history.current = []; // Clear history
          saveState(); // Save the blank state as the new initial state
          setCanvasIsEmpty(true);
        }
      },
      getCanvasDataURL() {
        const canvas = canvasRef.current;
        if (!canvas || canvasIsEmpty) {
          // Return a transparent 1x1 pixel image if empty
          return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
        }
        return canvas.toDataURL('image/png');
      },
      isCanvasEmpty() {
        return canvasIsEmpty;
      },
      undoLastStroke() {
        restoreState();
      },
      getCanvasElement() {
        return canvasRef.current;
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
