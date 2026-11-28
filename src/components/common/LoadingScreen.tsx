import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { personalization } from '../../config/personalization';
import { HEART_SVG_PATH } from '../../lib/heart';

interface Props {
  resume: boolean;
  onBegin: () => void;
  preload: () => Promise<unknown>;
}

/** "Preparing a little magic for you..." — also the first user gesture for audio. */
export function LoadingScreen({ resume, onBegin, preload }: Props) {
  const [ready, setReady] = useState(false);
  const { loading } = personalization;

  useEffect(() => {
    let alive = true;
    const minimum = new Promise((r) => setTimeout(r, 2200));
    const timeout = new Promise((r) => setTimeout(r, 6000));
    void Promise.race([Promise.all([minimum, preload()]), timeout]).then(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, [preload]);

  return (
    <motion.div
      className="scene z-[70] bg-midnight"
      exit={{ opacity: 0 }}
      transition={{ duration: 1.2 }}
      onClick={() => ready && onBegin()}
    >
      <div className="relative flex h-40 w-40 items-center justify-center">
        <motion.div
          className="absolute inset-0"
          animate={{ rotate: 360 }}
          transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
          aria-hidden="true"
        >
          {Array.from({ length: 8 }, (_, i) => (
            <span
              key={i}
              className="absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full bg-gold"
              style={{
                transform: `rotate(${i * 45}deg) translate(72px) `,
                boxShadow: '0 0 10px #FFD700',
                opacity: 0.4 + (i % 3) * 0.2,
              }}
            />
          ))}
        </motion.div>
        <motion.svg
          viewBox="0 0 100 100"
          className="h-20 w-20"
          animate={{ scale: [1, 1.12, 1, 1.08, 1] }}
          transition={{ duration: 1.6, repeat: Infinity }}
          style={{ filter: 'drop-shadow(0 0 18px rgba(255,77,136,0.8))' }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="load-heart" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ff8fb4" />
              <stop offset="100%" stopColor="#FF4D88" />
            </linearGradient>
          </defs>
          <path d={HEART_SVG_PATH} fill="url(#load-heart)" />
        </motion.svg>
      </div>

      <motion.p
        className="mt-8 font-serif text-xl italic text-ivory/80"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 1.2 }}
      >
        {loading.line}
      </motion.p>

      <div className="mt-10 h-14">
        {ready && (
          <motion.button
            type="button"
            className="btn-glow"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            onClick={(e) => {
              e.stopPropagation();
              onBegin();
            }}
            autoFocus
          >
            {resume ? loading.resumeButton : loading.beginButton} ✦
          </motion.button>
        )}
      </div>
      {ready && (
        <motion.p
          className="mt-6 text-xs tracking-wide text-ivory/40"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          Best with sound on 🎧
        </motion.p>
      )}
    </motion.div>
  );
}
