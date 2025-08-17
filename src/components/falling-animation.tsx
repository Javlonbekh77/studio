
'use client';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface FallingAnimationProps {
    text: string;
    as?: keyof JSX.IntrinsicElements;
    className?: string;
}

const containerVariants = {
    hidden: { opacity: 0 },
    visible: (i = 1) => ({
        opacity: 1,
        transition: { staggerChildren: 0.05, delayChildren: i * 0.04 },
    }),
};

const childVariants = {
    hidden: {
        opacity: 0,
        y: -20,
        rotate: -10,
        transition: {
            type: 'spring',
            damping: 12,
            stiffness: 100,
        },
    },
    visible: {
        opacity: 1,
        y: 0,
        rotate: 0,
        transition: {
            type: 'spring',
            damping: 12,
            stiffness: 100,
        },
    },
};

export function FallingAnimation({ text, as: Tag = 'h1', className }: FallingAnimationProps) {
    const words = text.split(' ').map(word => word.split(''));

    return (
        <Tag className={cn(className)}>
            <motion.div
                className="flex flex-wrap justify-center"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                {words.map((word, wordIndex) => (
                    <div key={wordIndex} className="flex whitespace-nowrap mr-2">
                        {word.map((char, charIndex) => (
                            <motion.span
                                key={charIndex}
                                variants={childVariants}
                                className="inline-block"
                            >
                                {char}
                            </motion.span>
                        ))}
                    </div>
                ))}
            </motion.div>
        </Tag>
    );
}
