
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
    const chars = text.split('');

    return (
        <Tag className={cn(className)}>
            <motion.div
                style={{ display: 'flex', overflow: 'hidden' }}
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                {chars.map((char, index) => (
                    <motion.span
                        key={index}
                        variants={childVariants}
                        style={{ display: 'inline-block' }}
                    >
                        {char === ' ' ? '\u00A0' : char}
                    </motion.span>
                ))}
            </motion.div>
        </Tag>
    );
}
