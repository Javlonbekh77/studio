
'use client';
import { motion } from 'framer-motion';

const containerVariants = {
    hidden: { opacity: 0 },
    visible: (i = 1) => ({
        opacity: 1,
        transition: { staggerChildren: 0.1, delayChildren: i * 0.04 },
    }),
};

const childVariants = {
    hidden: {
        opacity: 0,
        y: 20,
        transition: {
            type: 'spring',
            damping: 12,
            stiffness: 100,
        },
    },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            type: 'spring',
            damping: 12,
            stiffness: 100,
        },
    },
};

export function TypedAnimation({ text }: { text: string }) {
    const chars = text.split('');

    return (
        <h1 className="text-4xl font-bold font-cursive mt-2">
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
                        style={{ display: 'inline-block', paddingRight: '1px' }}
                    >
                        {char}
                    </motion.span>
                ))}
            </motion.div>
        </h1>
    );
}
