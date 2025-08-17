
'use client';

import { motion } from 'framer-motion';

const Shape = ({ className, initial, animate }: any) => (
  <motion.div
    className={`absolute rounded-full -z-10 ${className}`}
    initial={initial}
    animate={animate}
    transition={{
      duration: Math.random() * 10 + 20,
      ease: 'linear',
      repeat: Infinity,
      repeatType: 'mirror',
    }}
  />
);

export function BackgroundShapes() {
  return (
    <div className="fixed inset-0 overflow-hidden -z-10">
      <Shape
        className="w-48 h-48 bg-blue-300/20"
        initial={{ x: '10vw', y: '20vh', scale: 1.1 }}
        animate={{ x: '20vw', y: '80vh', scale: 0.8, rotate: 90 }}
      />
      <Shape
        className="w-64 h-64 bg-purple-300/20"
        initial={{ x: '80vw', y: '10vh' }}
        animate={{ x: '60vw', y: '90vh', scale: 1.2, rotate: -60 }}
      />
      <Shape
        className="w-32 h-32 bg-pink-300/20"
        initial={{ x: '50vw', y: '5vh' }}
        animate={{ x: '90vw', y: '60vh', scale: 1, rotate: 120 }}
      />
       <Shape
        className="w-56 h-56 bg-blue-300/10"
        initial={{ x: '90vw', y: '80vh' }}
        animate={{ x: '10vw', y: '10vh', scale: 1.1, rotate: -150 }}
      />
    </div>
  );
}
