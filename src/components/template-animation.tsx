
'use client';

import { useRef } from 'react';

interface TemplateAnimationProps {
    letter: string;
}

export function TemplateAnimation({ letter }: TemplateAnimationProps) {
    const textRef = useRef<SVGTextElement>(null);

    // The animation logic was removed because textElement.getTotalLength()
    // is not a valid function on SVGTextElement, causing a runtime error.
    // The component now just displays the correct letter form statically.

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
