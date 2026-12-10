import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { assets } from '../../assets/assets';

const SPECTRUM_RIBBONS = [
  { delay: 0.05, width: 'w-1.5', color: '#7F0005', height: 'h-[70vh]' },
  { delay: 0.1, width: 'w-2.5', color: '#D4020B', height: 'h-[90vh]' },
  { delay: 0.15, width: 'w-1', color: '#FF1E27', height: 'h-[80vh]' },
  { delay: 0.2, width: 'w-3', color: '#990007', height: 'h-[95vh]' },
  { delay: 0.25, width: 'w-1.5', color: '#FFFFFF', height: 'h-[60vh]' },
  { delay: 0.3, width: 'w-2', color: '#D4020B', height: 'h-[85vh]' },
  { delay: 0.35, width: 'w-1', color: '#FF1E27', height: 'h-[75vh]' },
];

const MacPreloader = ({ onComplete }) => {
  const [phase, setPhase] = useState('emerge'); // emerge -> spectrum -> zoom -> done
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('spectrum'), 850);
    const t2 = setTimeout(() => setPhase('zoom'), 1850);
    const t3 = setTimeout(() => {
      setIsFinished(true);
      if (onComplete) onComplete();
    }, 2450);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {!isFinished && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.18 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[9999] bg-black flex flex-col items-center justify-center overflow-hidden select-none"
        >
          {/* Ambient Crimson Radial Glow */}
          <motion.div
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{
              opacity: phase === 'zoom' ? 0.95 : 0.45,
              scale: phase === 'zoom' ? 2.4 : 1.1,
            }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="absolute w-[34rem] h-[34rem] rounded-full bg-[#D4020B]/30 blur-[120px] pointer-events-none"
          />

          {/* Netflix-style Vertical Light Spectrum Ribbons */}
          <div className="absolute inset-0 flex items-center justify-center gap-3 sm:gap-5 pointer-events-none">
            {SPECTRUM_RIBBONS.map((ribbon, idx) => (
              <motion.div
                key={idx}
                initial={{ scaleY: 0, opacity: 0 }}
                animate={{
                  scaleY: phase === 'spectrum' || phase === 'zoom' ? 1.3 : 0.15,
                  opacity: phase === 'spectrum' ? 0.75 : phase === 'zoom' ? 0 : 0.1,
                  x: phase === 'zoom' ? (idx - 3) * 140 : 0,
                }}
                transition={{
                  duration: 0.75,
                  delay: ribbon.delay,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{ backgroundColor: ribbon.color }}
                className={`${ribbon.width} ${ribbon.height} rounded-full origin-center blur-[1px]`}
              />
            ))}
          </div>

          {/* Center Brand Monogram & Lowercase Wordmark */}
          <motion.div
            initial={{ scale: 0.75, opacity: 0 }}
            animate={{
              scale: phase === 'zoom' ? 3.2 : 1,
              opacity: phase === 'zoom' ? 0 : 1,
            }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-col items-center gap-6 px-6"
          >
            {/* White P Logo inside signature Red frame */}
            <motion.div
              animate={{
                boxShadow: [
                  '0 0 0px rgba(212,2,11,0.4)',
                  '0 0 55px rgba(212,2,11,0.85)',
                  '0 0 25px rgba(212,2,11,0.5)',
                ],
              }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-[#D4020B] p-3 flex items-center justify-center border border-white/20"
            >
              <img
                src={assets.logo}
                alt="print it red"
                className="w-full h-full object-contain rounded-2xl"
              />
            </motion.div>

            {/* Lowercase firm name with exact spaces */}
            <div className="flex items-center gap-3 overflow-hidden">
              {['print', 'it', 'red'].map((word, idx) => (
                <motion.span
                  key={word}
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    delay: 0.22 + idx * 0.12,
                    duration: 0.55,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`text-2xl sm:text-4xl font-black tracking-[0.22em] lowercase ${
                    word === 'red' ? 'text-[#D4020B]' : 'text-white'
                  }`}
                >
                  {word}
                </motion.span>
              ))}
            </div>

            {/* Subtle Netflix-style Crimson Progress Line */}
            <div className="w-44 h-[3px] bg-white/15 rounded-full overflow-hidden">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 1.9, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-full bg-gradient-to-r from-[#7F0005] via-[#D4020B] to-white"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default MacPreloader;