
'use client';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

const SkyBackground = () => {
    const { theme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted || theme !== 'light') {
        return null;
    }

    return (
        <div className="fixed inset-0 w-full h-full z-[-1] sky-background">
            <style jsx>{`
                .sky-background {
                    background: linear-gradient(to bottom, #87CEEB 0%, #f0f8ff 100%);
                    position: fixed;
                }

                .sky-background::before {
                    content: '☁';
                    position: absolute;
                    font-size: 100px;
                    color: white;
                    opacity: 0.7;
                    animation: move-clouds 20s linear infinite;
                    top: 10%;
                    left: -100px;
                }

                .sky-background::after {
                    content: '☁';
                    position: absolute;
                    font-size: 60px;
                    color: white;
                    opacity: 0.5;
                    animation: move-clouds 30s linear infinite reverse;
                    top: 30%;
                    left: -60px;
                    animation-delay: 5s;
                }

                @keyframes move-clouds {
                    from {
                        transform: translateX(-150px);
                    }
                    to {
                        transform: translateX(110vw);
                    }
                }
            `}</style>
        </div>
    );
};

export { SkyBackground };
