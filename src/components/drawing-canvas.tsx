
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
import * as htmlToImage from 'html-to-image';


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
  templateElement: HTMLDivElement | null;
}

export interface DrawingCanvasRef {
  clearCanvas: () => void;
  getCanvasDataURL: () => string;
  getTemplateDataURL: () => string;
}

export const DrawingCanvas = forwardRef<DrawingCanvasRef, DrawingCanvasProps>(
  ({ width, height, className, strokeColor = 'black', strokeWidth = 5, templateElement }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [isCanvasEmpty, setIsCanvasEmpty] = useState(true);
    let lastPoint: Point | null = null;


    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
    }, []);

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = strokeWidth;
    }, [strokeColor, strokeWidth]);

    const getCoords = (event: MouseEvent<HTMLCanvasElement> | TouchEvent<HTMLCanvasElement>): Point | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      
      let clientX, clientY;

      if ('touches' in event) {
        if (event.touches.length === 0) return null;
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
      setIsDrawing(true);
      lastPoint = currentPoint;
      setIsCanvasEmpty(false);
      if ('preventDefault' in event) event.preventDefault();
    };

    const finishDrawing = () => {
      setIsDrawing(false);
      lastPoint = null;
    };

    const draw = (event: MouseEvent<HTMLCanvasElement> | TouchEvent<HTMLCanvasElement>) => {
      if (!isDrawing) return;
      const currentPoint = getCoords(event);
      if (!currentPoint || !lastPoint) return;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!ctx) return;

      ctx.beginPath();
      ctx.moveTo(lastPoint.x, lastPoint.y);
      ctx.lineTo(currentPoint.x, currentPoint.y);
      ctx.stroke();

      lastPoint = currentPoint;
      if ('preventDefault' in event) event.preventDefault();
    };

    useImperativeHandle(ref, () => ({
      clearCanvas() {
        const canvas = canvasRef.current;
        const context = canvas?.getContext('2d');
        if (canvas && context) {
          context.clearRect(0, 0, canvas.width, canvas.height);
          setIsCanvasEmpty(true);
        }
      },
      getCanvasDataURL() {
        const canvas = canvasRef.current;
        if (!canvas || isCanvasEmpty) return 'data:image/png;base64,empty.png';
        return canvas.toDataURL('image/png');
      },
      getTemplateDataURL() {
         if (!templateElement) return '';
          // Temporarily set opacity to 1 for capture
          const originalOpacity = templateElement.style.opacity;
          templateElement.style.opacity = '1';

          const dataUrl = htmlToImage.toPng(templateElement, {
              canvasWidth: 500,
              canvasHeight: 500,
              backgroundColor: 'transparent',
              style: {
                  opacity: '1',
              }
          }).then((data) => {
              // Restore opacity
              templateElement.style.opacity = originalOpacity;
              return data;
          });
          return dataUrl;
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
