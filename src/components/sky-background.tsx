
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
        <div className="fixed inset-0 w-full h-full z-[-1]">
            <style jsx>{`
                .sky-background {
                    background: linear-gradient(to bottom, #87CEEB 0%, #f0f8ff 100%);
                    position: fixed;
                    width: 100%;
                    height: 100%;
                    top: 0;
                    left: 0;
                }

                .cloud {
                    position: absolute;
                    font-size: 100px;
                    color: white;
                    opacity: 0.7;
                    animation: move-clouds linear infinite;
                }

                .cloud-1 {
                    top: 10%;
                    left: -150px;
                    font-size: 100px;
                    animation-duration: 20s;
                }
                
                .cloud-2 {
                    top: 30%;
                    left: -150px;
                    font-size: 60px;
                    animation-duration: 30s;
                    animation-delay: 5s;
                }
                
                .cloud-3 {
                    top: 50%;
                    left: -150px;
                    font-size: 80px;
                    animation-duration: 25s;
                    animation-delay: 2s;
                }
                
                .cloud-4 {
                     top: 20%;
                     left: -150px;
                     font-size: 120px;
                     animation-duration: 40s;
                     animation-delay: 10s;
                }
                 .cloud-5 {
                     top: 60%;
                     left: -150px;
                     font-size: 70px;
                     animation-duration: 35s;
                     animation-delay: 8s;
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
            <div className="sky-background">
                <div className="cloud cloud-1">☁</div>
                <div className="cloud cloud-2">☁</div>
                <div className="cloud cloud-3">☁</div>
                <div className="cloud cloud-4">☁</div>
                <div className="cloud cloud-5">☁</div>
            </div>
        </div>
    );
};

export { SkyBackground };

    