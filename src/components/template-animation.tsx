
'use client';

import { useEffect, useRef } from 'react';
import './template-animation.css';

interface TemplateAnimationProps {
    letter: string;
}

export function TemplateAnimation({ letter }: TemplateAnimationProps) {
    const strokeRef = useRef<SVGTextElement>(null);

    useEffect(() => {
        const strokeEl = strokeRef.current;

        if (strokeEl) {
            // A trick to force a browser reflow, which restarts the CSS animation.
            strokeEl.classList.remove('draw-stroke');
            void strokeEl.offsetWidth;
            strokeEl.classList.add('draw-stroke');
        }
    }, [letter]);

    return (
        <div className="w-full aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
            <svg width="80%" height="80%" viewBox="0 0 400 400">
                {/* Static outline */}
                <text
                    x="50%"
                    y="50%"
                    dy="0.35em"
                    textAnchor="middle"
                    className="font-cursive text-[250px] fill-none stroke-gray-300"
                    strokeWidth="3"
                    strokeLinejoin="round"
                >
                    {letter}
                </text>
                 {/* Drawing animation */}
                 <text
                    ref={strokeRef}
                    x="50%"
                    y="50%"
                    dy="0.35em"
                    textAnchor="middle"
                    className="font-cursive text-[250px] fill-none stroke-black draw-stroke"
                    strokeWidth="3"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                >
                    {letter}
                </text>
            </svg>
        </div>
    );
}
