import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { useStage } from '../../state/StageManager';

/** Subtle restart in the corner, with a gentle confirmation. */
export function RestartButton() {
  const { restart, stageIndex } = useStage();
  const [confirming, setConfirming] = useState(false);
  if (stageIndex === 0) return null;

  return (
    <div
      className="fixed z-50"
      style={{ left: 'max(env(safe-area-inset-left), 0.9rem)', bottom: 'max(env(safe-area-inset-bottom), 0.9rem)' }}
    >
      <AnimatePresence mode="wait">
        {confirming ? (
          <motion.div
            key="confirm"
            className="glass flex items-center gap-2 rounded-full p-1.5 pl-4 text-xs text-ivory"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
          >
            <span>Start our story again?</span>
            <button
              type="button"
              className="btn-ghost !min-h-8 !px-3 !py-1 text-xs"
              onClick={() => {
                setConfirming(false);
                restart();
              }}
            >
              Yes
            </button>
            <button type="button" className="btn-ghost !min-h-8 !px-3 !py-1 text-xs" onClick={() => setConfirming(false)}>
              No
            </button>
          </motion.div>
        ) : (
          <motion.button
            key="btn"
            type="button"
            aria-label="Restart the experience"
            className="glass flex h-10 w-10 items-center justify-center rounded-full text-ivory/60 hover:text-ivory"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            onClick={() => setConfirming(true)}
          >
            <RotateCcw size={16} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
