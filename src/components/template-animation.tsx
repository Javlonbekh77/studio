
'use client';

import { useEffect, useRef } from 'react';
import './template-animation.css';

interface TemplateAnimationProps {
    letter: string;
}

export function TemplateAnimation({ letter }: TemplateAnimationProps) {
    const strokeRef = useRef<SVGTextElement>(null);
    const fillRef = useRef<SVGTextElement>(null);

    useEffect(() => {
        const strokeEl = strokeRef.current;
        const fillEl = fillRef.current;

        if (strokeEl && fillEl) {
            // A trick to force a browser reflow, which restarts the CSS animation.
            strokeEl.classList.remove('draw-stroke');
            fillEl.classList.remove('draw-fill');
            
            void strokeEl.offsetWidth;
            void fillEl.offsetWidth;
            
            strokeEl.classList.add('draw-stroke');
            fillEl.classList.add('draw-fill');
        }
    }, [letter]);

    return (
        <div className="w-full aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
            <svg width="80%" height="80%" viewBox="0 0 400 400">
                {/* This text is for the fill animation */}
                 <text
                    ref={fillRef}
                    x="50%"
                    y="50%"
                    dy="0.35em"
                    textAnchor="middle"
                    className="font-cursive text-[250px] fill-black stroke-black draw-fill"
                    strokeWidth="3"
                    strokeLinejoin="round"
                >
                    {letter}
                </text>
                {/* This text is for the stroke drawing animation */}
                <text
                    ref={strokeRef}
                    x="50%"
                    y="50%"
                    dy="0.35em"
                    textAnchor="middle"
                    className="font-cursive text-[250px] fill-none stroke-blue-500 draw-stroke"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    {letter}
                </text>
            </svg>
        </div>
    );
}
