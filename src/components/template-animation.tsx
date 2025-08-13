
'use client';

import { useEffect, useRef } from 'react';
import './template-animation.css';

interface TemplateAnimationProps {
    letter: string;
}

export function TemplateAnimation({ letter }: TemplateAnimationProps) {
    const textRef = useRef<SVGTextElement>(null);

    useEffect(() => {
        const textElement = textRef.current;
        if (textElement) {
             // The animation is now handled purely by CSS.
             // We just need to trigger a reflow to restart the animation.
            textElement.classList.remove('animate-draw');
            void textElement.offsetWidth; // Trigger reflow
            textElement.classList.add('animate-draw');
        }
    }, [letter]);

    return (
        <div className="w-full aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
            <svg width="80%" height="80%" viewBox="0 0 400 400">
                <text
                    ref={textRef}
                    x="50%"
                    y="50%"
                    dy="0.35em"
                    textAnchor="middle"
                    className="font-cursive text-[250px] fill-none stroke-blue-500"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    {letter}
                </text>
            </svg>
        </div>
    );
}
