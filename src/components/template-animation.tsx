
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
                {/* Layer 1: The stroke outline that gets drawn */}
                <text
                    ref={strokeRef}
                    x="50%"
                    y="50%"
                    dy="0.35em"
                    textAnchor="middle"
                    className="font-cursive text-[250px] fill-none stroke-blue-500"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    {letter}
                </text>
                {/* Layer 2: The fill that appears as the stroke is drawn */}
                <text
                    ref={fillRef}
                    x="50%"
                    y="50%"
                    dy="0.35em"
                    textAnchor="middle"
                    className="font-cursive text-[250px] stroke-none fill-blue-500"
                    mask={`url(#fill-mask-${letter})`}
                >
                    {letter}
                </text>
                 {/* The mask uses the stroke animation to reveal the fill */}
                <mask id={`fill-mask-${letter}`}>
                     <text
                        x="50%"
                        y="50%"
                        dy="0.35em"
                        textAnchor="middle"
                        className="font-cursive text-[250px] fill-none stroke-white draw-fill"
                        strokeWidth="50" // A very thick stroke to cover the whole letter
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        {letter}
                    </text>
                </mask>
            </svg>
        </div>
    );
}
