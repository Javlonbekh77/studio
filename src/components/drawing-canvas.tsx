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

interface DrawingCanvasProps {
  width: number;
  height: number;
  className?: string;
}

export interface DrawingCanvasRef {
  clearCanvas: () => void;
  getCanvasDataURL: () => string;
}

export const DrawingCanvas = forwardRef<DrawingCanvasRef, DrawingCanvasProps>(
  ({ width, height, className }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const contextRef = useRef<CanvasRenderingContext2D | null>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [isCanvasEmpty, setIsCanvasEmpty] = useState(true);

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const context = canvas.getContext('2d');
      if (!context) return;
      
      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.strokeStyle = 'hsl(var(--primary-foreground))';
      context.lineWidth = 5;
      contextRef.current = context;
    }, []);

    const getCoords = (event: MouseEvent<HTMLCanvasElement> | TouchEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();
      if ('touches' in event) {
        return {
          x: event.touches[0].clientX - rect.left,
          y: event.touches[0].clientY - rect.top,
        };
      }
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    }

    const startDrawing = (event: MouseEvent<HTMLCanvasElement> | TouchEvent<HTMLCanvasElement>) => {
      const context = contextRef.current;
      if (!context) return;
      const { x, y } = getCoords(event);
      context.beginPath();
      context.moveTo(x, y);
      setIsDrawing(true);
      setIsCanvasEmpty(false);
      if ('preventDefault' in event) event.preventDefault();
    };

    const finishDrawing = () => {
      const context = contextRef.current;
      if (!context) return;
      context.closePath();
      setIsDrawing(false);
    };

    const draw = (event: MouseEvent<HTMLCanvasElement> | TouchEvent<HTMLCanvasElement>) => {
      if (!isDrawing) return;
      const context = contextRef.current;
      if (!context) return;
      const { x, y } = getCoords(event);
      context.lineTo(x, y);
      context.stroke();
      if ('preventDefault' in event) event.preventDefault();
    };

    useImperativeHandle(ref, () => ({
      clearCanvas() {
        const canvas = canvasRef.current;
        const context = contextRef.current;
        if (canvas && context) {
          context.clearRect(0, 0, canvas.width, canvas.height);
          setIsCanvasEmpty(true);
        }
      },
      getCanvasDataURL() {
        const canvas = canvasRef.current;
        if (!canvas || isCanvasEmpty) return 'data:image/png;base64,empty.png';
        
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        if (!tempCtx) return '';

        tempCanvas.width = width;
        tempCanvas.height = height;
        tempCtx.fillStyle = 'white';
        tempCtx.fillRect(0, 0, width, height);
        tempCtx.drawImage(canvas, 0, 0);

        return tempCanvas.toDataURL('image/png');
      },
    }));

    return (
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className={`absolute inset-0 w-full h-full cursor-crosshair touch-none ${className || ''}`}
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
