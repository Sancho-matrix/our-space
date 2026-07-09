import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, X, Sparkles } from 'lucide-react';

interface CelebrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  challengeText: string;
  completedBy: string;
}

export function CelebrationModal({ isOpen, onClose, challengeText, completedBy }: CelebrationModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-rose-950/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal Card */}
          <motion.div
            className="relative bg-white dark:bg-zinc-900 border border-pink-100 dark:border-zinc-800 rounded-3xl p-8 max-w-md w-full shadow-2xl z-10 text-center overflow-hidden"
            initial={{ scale: 0.85, y: 50, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.85, y: 50, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            {/* Soft pink gradient glow background */}
            <div className="absolute -top-12 -left-12 w-32 h-32 bg-pink-100 dark:bg-rose-950/30 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-purple-100 dark:bg-purple-950/20 rounded-full blur-2xl pointer-events-none" />

            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-1.5 rounded-full text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:text-zinc-500 transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Icons Header */}
            <div className="flex justify-center mb-6">
              <div className="relative">
                <motion.div
                  className="bg-pink-100 dark:bg-pink-950/50 p-4 rounded-full"
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                >
                  <Heart className="w-12 h-12 text-rose-500 fill-rose-500" />
                </motion.div>
                <motion.div
                  className="absolute -top-2 -right-2 text-amber-400"
                  animate={{ rotate: [0, 360], scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 4, ease: 'linear' }}
                >
                  <Sparkles className="w-6 h-6" />
                </motion.div>
              </div>
            </div>

            {/* Content */}
            <h3 className="font-sans text-2xl font-bold text-zinc-800 dark:text-zinc-100 mb-2 tracking-tight">
              Challenge Completed!
            </h3>
            
            <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-6">
              Another beautiful milestone added to our story.
            </p>

            <div className="bg-pink-50/50 dark:bg-rose-950/20 border border-pink-100/30 dark:border-rose-950/30 rounded-2xl p-5 mb-6">
              <p className="text-zinc-800 dark:text-zinc-200 font-medium italic text-base">
                "{challengeText}"
              </p>
            </div>

            <p className="font-sans text-sm text-rose-600 dark:text-pink-400 font-semibold mb-6 flex items-center justify-center gap-1.5">
              <span className="inline-block w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              Completed by {completedBy} today
            </p>

            {/* Action button */}
            <button
              onClick={onClose}
              className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-medium py-3 px-6 rounded-2xl shadow-md hover:shadow-lg transition-all transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Keep Growing Together ❤️</span>
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
