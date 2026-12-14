import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DatumLogo } from './DatumLogo';

const MESSAGES = [
  'Initializing interface...',
  'Preparing visualization engine...',
  'Loading sample datasets...',
  'Configuring workstation...',
  'Ready.',
];

export const LoadingScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timers: number[] = [];
    MESSAGES.forEach((_, idx) => {
      if (idx > 0) {
        timers.push(window.setTimeout(() => setStep(idx), idx * 340));
      }
    });
    timers.push(
      window.setTimeout(() => {
        setVisible(false);
        window.setTimeout(onComplete, 260);
      }, 1750)
    );
    return () => timers.forEach(clearTimeout);
  }, [onComplete]);

  const progress = ((step + 1) / MESSAGES.length) * 100;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 bg-[#F5F6F2] flex flex-col items-center justify-center px-6"
        >
          <div className="flex flex-col items-center gap-6 max-w-xs w-full">
            <DatumLogo size="lg" showSubtitle />

            {/* Subtle horizontal data-stream segments */}
            <div className="w-full h-6 flex items-center justify-center gap-1.5 overflow-hidden">
              {Array.from({ length: 12 }).map((_, i) => (
                <motion.div
                  key={i}
                  animate={{ opacity: [0.2, 0.9, 0.2], scaleX: [0.8, 1.1, 0.8] }}
                  transition={{
                    duration: 1.2,
                    repeat: Infinity,
                    delay: i * 0.08,
                    ease: 'easeInOut',
                  }}
                  className="h-1.5 w-3 rounded-full bg-[#365D50]"
                />
              ))}
            </div>

            <div className="w-full space-y-2">
              <div className="h-1 w-full bg-[#E3E7E0] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#365D50] transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="text-center text-[11px] font-mono text-[#68736D]">
                {MESSAGES[step]}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
