import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface HeartParticle {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
}

export function FloatingHearts({ count = 12 }: { count?: number }) {
  const [particles, setParticles] = useState<HeartParticle[]>([]);

  useEffect(() => {
    const newParticles = Array.from({ length: count }).map((_, i) => ({
      id: i,
      x: Math.random() * 100, // percentage width
      y: 100 + Math.random() * 20, // start below screen
      size: 10 + Math.random() * 20, // size in pixels
      delay: Math.random() * 5,
      duration: 10 + Math.random() * 15,
    }));
    setParticles(newParticles);
  }, [count]);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute text-pink-300 dark:text-rose-900/40 opacity-30 select-none"
          initial={{ x: `${p.x}%`, y: '110vh', scale: 0.5, rotate: 0 }}
          animate={{
            y: '-10vh',
            scale: [0.5, 1, 0.8],
            rotate: [0, 15, -15, 0],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: 'linear',
          }}
          style={{ width: p.size, height: p.size }}
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}

interface BurstHeart {
  id: number;
  x: number;
  y: number;
  color: string;
}

export function HeartBurst({ active, onComplete }: { active: boolean; onComplete?: () => void }) {
  const [bursts, setBursts] = useState<BurstHeart[]>([]);

  useEffect(() => {
    if (active) {
      const colors = ['#f472b6', '#ec4899', '#db2777', '#f43f5e', '#e11d48', '#be185d', '#a21caf'];
      const newBursts = Array.from({ length: 30 }).map((_, i) => {
        const angle = Math.random() * Math.PI * 2;
        const speed = 50 + Math.random() * 200;
        return {
          id: i,
          x: Math.cos(angle) * speed,
          y: Math.sin(angle) * speed,
          color: colors[Math.floor(Math.random() * colors.length)]
        };
      });
      setBursts(newBursts);

      const timer = setTimeout(() => {
        setBursts([]);
        if (onComplete) onComplete();
      }, 1200);

      return () => clearTimeout(timer);
    }
  }, [active, onComplete]);

  if (!active || bursts.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center">
      <div className="relative">
        <AnimatePresence>
          {bursts.map((b) => (
            <motion.div
              key={b.id}
              className="absolute"
              initial={{ x: 0, y: 0, scale: 0.1, opacity: 1, rotate: 0 }}
              animate={{
                x: b.x,
                y: b.y,
                scale: [0.2, 1.2, 0],
                opacity: [1, 0.8, 0],
                rotate: Math.random() * 360
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.1, ease: 'easeOut' }}
              style={{ color: b.color }}
            >
              <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
