import { motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { personalization } from '../config/personalization';
import { useReducedMotion } from '../hooks/useMotionPrefs';
import { computeLifetime, parseLocalDate, type Lifetime } from '../lib/time';

const ORDER: (keyof Lifetime)[] = ['years', 'months', 'days', 'hours', 'minutes', 'seconds'];
const fmt = new Intl.NumberFormat();

/** Counts up from zero to her real lifetime, then keeps ticking every second. */
export function LifetimeCounters() {
  const { person, birthday } = personalization;
  const birth = useMemo(() => parseLocalDate(person.lovedOneDateOfBirth), [person.lovedOneDateOfBirth]);
  const reduced = useReducedMotion();
  const [now, setNow] = useState(() => new Date());
  const [progress, setProgress] = useState(reduced ? 1 : 0);
  const start = useRef(performance.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (reduced) { setProgress(1); return; }
    let raf = 0;
    const duration = 2800;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start.current) / duration);
      setProgress(1 - (1 - p) ** 3);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  const life = computeLifetime(birth, now);

  return (
    <div className="lifetime grid w-full max-w-xl grid-cols-2 gap-3 sm:grid-cols-3">
      {ORDER.map((key, i) => (
        <motion.div
          key={key}
          className="glass flex flex-col items-center justify-center rounded-2xl px-2 py-3"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 * i, duration: 0.6 }}
        >
          <span className="font-sans text-xl font-bold tabular-nums text-glow-gold sm:text-2xl">
            {fmt.format(Math.floor(life[key] * progress))}
          </span>
          <span className="mt-1 text-sm leading-tight text-ivory/75">{birthday.counterLabels[key]}</span>
        </motion.div>
      ))}
    </div>
  );
}
