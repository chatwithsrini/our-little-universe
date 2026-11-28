import { motion } from 'framer-motion';
import { useRef, type ReactNode } from 'react';
import { useAudio } from '../../audio/AudioManager';

interface Props {
  children: ReactNode;
  onClick: () => void;
  delay?: number;
  className?: string;
  ariaLabel?: string;
}

/** The glowing golden-pink call-to-action used between chapters. Single-fire. */
export function GlowButton({ children, onClick, delay = 0, className = '', ariaLabel }: Props) {
  const { sfx } = useAudio();
  const fired = useRef(false);
  return (
    <motion.button
      type="button"
      aria-label={ariaLabel}
      className={`btn-glow font-sans ${className}`}
      initial={{ opacity: 0, y: 16, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, duration: 0.8, ease: 'easeOut' }}
      onClick={() => {
        if (fired.current) return;
        fired.current = true;
        sfx('sparkle');
        onClick();
      }}
    >
      {children}
    </motion.button>
  );
}
