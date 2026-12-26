import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MGLogo } from './MGLogo';
import { Language } from '../types';

interface LoadingScreenProps {
  onComplete: () => void;
  language: Language;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete, language }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Fast, crisp loading timer: 1000ms
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onComplete, 400); // Allow fade out
    }, 1100);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#040A0B] text-[#F3FAF8] select-none overflow-hidden"
        >
          {/* Subtle emerald-teal radial ambient glow */}
          <div className="absolute w-80 h-80 rounded-full bg-emerald-500/18 blur-[100px] pointer-events-none" />
          <div className="absolute w-56 h-56 rounded-full bg-teal-400/12 blur-[80px] translate-x-16 -translate-y-10 pointer-events-none" />

          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="flex flex-col items-center gap-4 relative z-10"
          >
            <MGLogo size="xl" animate={false} />

            <div className="flex flex-col items-center text-center mt-1">
              <motion.h1
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.4 }}
                className="text-2xl font-bold tracking-tight text-white font-arabic"
              >
                {language === 'ar' ? 'محمد جمعه' : 'Mohamed Gomaa'}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.35, duration: 0.4 }}
                className="text-xs text-emerald-300/80 font-medium tracking-wide mt-1"
              >
                {language === 'ar' ? 'ستوديو التصميم والحلول الرقمية' : 'Digital Design & Solutions Studio'}
              </motion.p>
            </div>

            {/* Sleek luminous emerald loading bar */}
            <div className="w-40 h-1 bg-[#091A1D] rounded-full overflow-hidden mt-3 relative border border-emerald-400/20">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ repeat: Infinity, duration: 0.9, ease: 'easeInOut' }}
                className="w-full h-full bg-gradient-to-r from-transparent via-emerald-400 to-teal-300"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
