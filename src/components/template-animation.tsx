
'use client';

import { useEffect, useRef } from 'react';
import './template-animation.css';

interface TemplateAnimationProps {
    letter: string;
}

export function TemplateAnimation({ letter }: TemplateAnimationProps) {
    const animationRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const container = animationRef.current;
        if (container) {
            // Force a reflow to restart the animation
            container.classList.remove('animate-drawing');
            void container.offsetWidth;
            container.classList.add('animate-drawing');
        }
    }, [letter]);
    
    const displayLetter = letter === 'Z' ? 'Ƶ' : letter === 'z' ? 'ƶ' : letter;

    return (
        <div ref={animationRef} className="w-full aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
            <svg width="80%" height="80%" viewBox="0 0 400 400">
                {/* Gray background template */}
                <text
                    x="50%"
                    y="50%"
                    dy="0.35em"
                    textAnchor="middle"
                    className="font-cursive text-[250px] fill-none stroke-gray-300"
                    strokeWidth="2"
                    strokeDasharray="5 5"
                >
                    {displayLetter}
                </text>

                {/* Layer 2: The fill animation */}
                <text
                    x="50%"
                    y="50%"
                    dy="0.35em"
                    textAnchor="middle"
                    className="font-cursive text-[250px] fill-black draw-fill"
                >
                    {displayLetter}
                </text>

                {/* Layer 1: The stroke animation */}
                <text
                    x="50%"
                    y="50%"
                    dy="0.35em"
                    textAnchor="middle"
                    className="font-cursive text-[250px] fill-none stroke-black draw-stroke"
                    strokeWidth="20"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    {displayLetter}
                </text>
            </svg>
        </div>
    );
}
