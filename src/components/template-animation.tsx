
'use client';

import { useEffect, useRef, useId } from 'react';
import './template-animation.css';

interface TemplateAnimationProps {
    letter: string;
}

export function TemplateAnimation({ letter }: TemplateAnimationProps) {
    const animationRef = useRef<HTMLDivElement>(null);
    const clipId = useId();

    useEffect(() => {
        const container = animationRef.current;
        if (container) {
            // Force a reflow to restart the animation
            container.classList.remove('animate-drawing');
            void container.offsetWidth;
            container.classList.add('animate-drawing');
        }
    }, [letter]);

    return (
        <div ref={animationRef} className="w-full aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
            <svg width="80%" height="80%" viewBox="0 0 400 400">
                <clipPath id={clipId}>
                     <text
                        x="50%"
                        y="50%"
                        dy="0.35em"
                        textAnchor="middle"
                        className="font-cursive text-[250px] clip-path-source"
                    >
                        {letter}
                    </text>
                </clipPath>
                
                {/* Final filled letter shape, revealed by the clipPath */}
                <text
                    x="50%"
                    y="50%"
                    dy="0.35em"
                    textAnchor="middle"
                    className="font-cursive text-[250px] fill-black"
                    clipPath={`url(#${clipId})`}
                >
                    {letter}
                </text>
            </svg>
        </div>
    );
}
