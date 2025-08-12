
'use client';

import { useEffect, useRef } from 'react';

interface TemplateAnimationProps {
    letter: string;
}

export function TemplateAnimation({ letter }: TemplateAnimationProps) {
    const textRef = useRef<SVGTextElement>(null);

    useEffect(() => {
        const textElement = textRef.current;
        if (textElement) {
            // This is a simplified way to create a path from a letter. 
            // A proper implementation would require a library to convert text to path data.
            // For SVG text elements, getTotalLength is a valid method.
            const length = textElement.getTotalLength();
            // Set up the initial state for the animation
            textElement.style.strokeDasharray = `${length} ${length}`;
            textElement.style.strokeDashoffset = `${length}`;
            // Trigger the animation
            textElement.style.transition = '';
            // Force a reflow
            void textElement.getBoundingClientRect();
            textElement.style.transition = 'stroke-dashoffset 3s ease-in-out';
            textElement.style.strokeDashoffset = '0';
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
