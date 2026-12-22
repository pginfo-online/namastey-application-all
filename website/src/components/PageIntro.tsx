import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

export const PageIntro: React.FC = () => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setVisible(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 1050);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-label="Opening Namastey curtain"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 bg-[#11100F] text-[#F2E9D8] flex flex-col items-center justify-center px-6"
        >
          <div className="text-center space-y-5">
            <motion.img
              src="/logo.png"
              alt="Namastey"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="w-20 h-20 rounded-2xl mx-auto border border-[#C9B99A]/25 object-cover"
            />

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="font-mono text-[11px] uppercase tracking-[0.34em] text-[#C9B99A]"
            >
              Book a Welcome • Live Artists
            </motion.p>

            <div className="overflow-hidden">
              <motion.h2
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="font-display text-4xl sm:text-6xl font-medium tracking-[0.06em] uppercase text-[#F2E9D8]"
              >
                Namastey
              </motion.h2>
            </div>

            <div className="w-44 h-[1px] bg-[#C9B99A]/20 mx-auto overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'left' }}
                className="h-full w-full bg-[#C65D32]"
              />
            </div>

            <button
              type="button"
              onClick={() => setVisible(false)}
              className="mt-4 font-mono text-[10px] uppercase tracking-[0.26em] text-[#C9B99A]/70 hover:text-[#F2E9D8] transition-colors cursor-pointer"
            >
              Enter Experience
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
