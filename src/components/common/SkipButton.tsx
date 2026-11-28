import { SkipForward } from 'lucide-react';
import { motion } from 'framer-motion';
import { personalization } from '../../config/personalization';

interface Props {
  onSkip: () => void;
  label?: string;
  delay?: number;
  className?: string;
}

export function SkipButton({ onSkip, label = 'Skip', delay = 1.5, className = '' }: Props) {
  if (!personalization.gameplay.allowSkip) return null;
  return (
    <motion.button
      type="button"
      onClick={onSkip}
      className={`btn-ghost !min-h-9 !px-3 !py-1.5 text-xs ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 0.75 }}
      whileHover={{ opacity: 1 }}
      transition={{ delay }}
    >
      {label}
      <SkipForward size={14} aria-hidden="true" />
    </motion.button>
  );
}
