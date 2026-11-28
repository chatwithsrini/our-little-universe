import { motion } from 'framer-motion';
import { STAGES, useStage } from '../../state/StageManager';

/** One tiny star per chapter; each finished chapter lights another one. */
export function ProgressStars() {
  const { stageIndex } = useStage();
  return (
    <div
      className="pointer-events-none fixed left-1/2 z-40 flex -translate-x-1/2 gap-2"
      style={{ top: 'max(env(safe-area-inset-top), 0.9rem)' }}
      role="img"
      aria-label={`Chapter ${stageIndex + 1} of ${STAGES.length}`}
    >
      {STAGES.map((id, i) => {
        const done = i < stageIndex;
        const current = i === stageIndex;
        return (
          <motion.svg
            key={id}
            viewBox="0 0 24 24"
            width={current ? 13 : 10}
            height={current ? 13 : 10}
            animate={current ? { opacity: [0.6, 1, 0.6], scale: [1, 1.2, 1] } : { opacity: done ? 1 : 0.25 }}
            transition={current ? { duration: 2, repeat: Infinity } : { duration: 0.8 }}
            style={{ filter: done || current ? 'drop-shadow(0 0 4px #FFD700)' : 'none' }}
            aria-hidden="true"
          >
            <path
              d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7.1L12 17.3 5.8 21l1.6-7.1L2 9.2l7.1-.6z"
              fill={done || current ? '#FFD700' : '#FFF4E0'}
            />
          </motion.svg>
        );
      })}
    </div>
  );
}
