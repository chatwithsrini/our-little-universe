import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { personalization } from '../../config/personalization';
import { useReducedMotion } from '../../hooks/useMotionPrefs';

interface Props {
  lines: string[];
  mode?: 'stack' | 'replace';
  startDelay?: number;
  interval?: number;
  hold?: number;
  onDone?: () => void;
  className?: string;
  lineClassName?: string | ((index: number) => string);
  continueLabel?: string;
}

/** The story plays on its own, but readers can also reveal the next line immediately. */
export function SequencedText({
  lines, mode = 'stack', startDelay = 300, interval = 2000, hold = 1200, onDone,
  className = '', continueLabel,
  lineClassName = 'font-serif text-2xl text-ivory/90 sm:text-3xl',
}: Props) {
  const reduced = useReducedMotion();
  const replace = mode === 'replace' && !reduced;
  const [visible, setVisible] = useState(reduced ? lines.length : 1);
  const finished = useRef(false);
  const callback = useRef(onDone);
  callback.current = onDone;
  const last = visible >= lines.length;
  const line = lines[visible - 1] ?? '';
  const complete = () => {
    if (finished.current) return;
    finished.current = true;
    callback.current?.();
  };

  useEffect(() => {
    if (last && (!callback.current || (reduced && continueLabel && personalization.gameplay.allowSkip))) return;
    const reading = interval + Math.max(0, line.length - 30) * 28;
    const wait = last
      ? (continueLabel || mode === 'replace' ? reading + hold : 220)
      : reading + (visible === 1 ? Math.min(startDelay, 350) : 0);
    const id = window.setTimeout(() => {
      if (last) complete();
      else setVisible(visible + 1);
    }, wait);
    return () => window.clearTimeout(id);
  }, [visible, last, line, interval, hold, startDelay, continueLabel, mode, reduced]);

  return (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      <div className={`flex flex-col items-center justify-center gap-3 ${replace ? 'min-h-24' : ''}`} aria-live="polite">
        {lines.slice(0, visible).map((text, index) => replace && index !== visible - 1 ? null : (
          <motion.p key={index} className={typeof lineClassName === 'function' ? lineClassName(index) : lineClassName}
            initial={reduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }} transition={{ duration: .35 }}>
            {text}
          </motion.p>
        ))}
      </div>
      {(continueLabel || (!last && mode === 'stack' && onDone)) && personalization.gameplay.allowSkip &&
        <button type="button" className="btn-ghost mt-4" onClick={() => last ? complete() : setVisible(replace ? visible + 1 : lines.length)}>
          {last ? continueLabel : replace ? 'Next line' : 'Show all'}
        </button>}
    </div>
  );
}
