import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useTimers } from '../../hooks/useTimers';

interface Props {
  lines: string[];
  /** 'stack' keeps earlier lines visible; 'replace' shows one line at a time. */
  mode?: 'stack' | 'replace';
  startDelay?: number;
  /** Time per line in ms. Long lines automatically get a little extra. */
  interval?: number;
  /** Extra time after the last line before onDone. */
  hold?: number;
  onDone?: () => void;
  className?: string;
  lineClassName?: string | ((index: number) => string);
}

const readingTime = (line: string, base: number) => base + Math.max(0, line.length - 30) * 28;

/** Cinematic one-by-one line reveals with soft blur fades. */
export function SequencedText({
  lines,
  mode = 'stack',
  startDelay = 300,
  interval = 2000,
  hold = 1200,
  onDone,
  className = '',
  lineClassName = 'font-serif text-2xl text-ivory/90 sm:text-3xl',
}: Props) {
  const [visible, setVisible] = useState(0);
  const { after, clearAll } = useTimers();
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const key = lines.join('\n');
  useEffect(() => {
    const all = key.split('\n');
    let t = startDelay;
    all.forEach((line, i) => {
      after(t, () => setVisible(i + 1));
      t += readingTime(line, interval);
    });
    after(t + hold - interval * 0.4, () => onDoneRef.current?.());
    return clearAll;
  }, [after, clearAll, key, startDelay, interval, hold]);

  const cls = (i: number) => (typeof lineClassName === 'function' ? lineClassName(i) : lineClassName);

  if (mode === 'replace') {
    const i = visible - 1;
    return (
      <div className={`relative flex min-h-[6rem] items-center justify-center ${className}`} aria-live="polite">
        <AnimatePresence mode="wait">
          {i >= 0 && (
            <motion.p
              key={i}
              className={cls(i)}
              initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -10, filter: 'blur(6px)' }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            >
              {lines[i]}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-center gap-3 ${className}`} aria-live="polite">
      {lines.slice(0, visible).map((line, i) => (
        <motion.p
          key={i}
          className={cls(i)}
          initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
        >
          {line}
        </motion.p>
      ))}
    </div>
  );
}
