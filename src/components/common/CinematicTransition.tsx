import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode } from 'react';

/** Fade-to-black wrapper used for every chapter change. */
export function CinematicTransition({ sceneKey, children }: { sceneKey: string; children: ReactNode }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={sceneKey}
        className="absolute inset-0"
        initial={{ opacity: 0, scale: 1.03, filter: 'blur(6px)' }}
        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
        exit={{ opacity: 0, scale: 0.98, filter: 'blur(6px)' }}
        transition={{ duration: 1.1, ease: [0.4, 0, 0.2, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

/** A short phrase on black between chapters ("Some moments change everything."). */
export function TransitionPhrase({ phrase }: { phrase: string | null }) {
  return (
    <AnimatePresence>
      {phrase && (
        <motion.div
          key={phrase}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-midnight px-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7 }}
        >
          <motion.p
            className="text-center font-serif text-2xl italic text-ivory/85 sm:text-3xl"
            initial={{ opacity: 0, y: 10, letterSpacing: '0.02em' }}
            animate={{ opacity: 1, y: 0, letterSpacing: '0.08em' }}
            transition={{ delay: 0.3, duration: 1.6, ease: 'easeOut' }}
          >
            {phrase}
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
