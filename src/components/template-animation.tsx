
'use client';

import { useEffect, useRef } from 'react';

interface TemplateAnimationProps {
    letter: string;
}

export function TemplateAnimation({ letter }: TemplateAnimationProps) {
    const pathRef = useRef<SVGPathElement>(null);

    useEffect(() => {
        const pathElement = pathRef.current;
        if (pathElement) {
            // A "d" attribute needs to be created from the letter, this is a complex task.
            // For now, let's just create a simple animation on a dummy path.
            // We'll approximate the letter with a path. This is a simplification.
            const length = pathElement.getTotalLength();
            pathElement.style.strokeDasharray = `${length} ${length}`;
            pathElement.style.strokeDashoffset = `${length}`;
            pathElement.style.transition = '';
            void pathElement.getBoundingClientRect();
            pathElement.style.transition = 'stroke-dashoffset 3s ease-in-out';
            pathElement.style.strokeDashoffset = '0';
        }
    }, [letter]); // Rerun animation when letter changes

    // This is a simplified way to create a path from a letter. 
    // A proper implementation would require a library to convert text to path data.
    // We are creating a text element and then trying to get its path data.
    // Since we can't directly convert text to path in browser SVG easily without libs,
    // we will stick to animating the text element and fix the type.
    const textRef = useRef<SVGTextElement>(null);

    useEffect(() => {
        const textElement = textRef.current;
        if (textElement) {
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
