import { motion } from 'framer-motion';
import { useState } from 'react';
import { HEART_SVG_PATH } from '../../lib/heart';

function Person({ variant, running }: { variant: 'him' | 'her'; running: boolean }) {
  const her = variant === 'her';
  return (
    <svg viewBox="0 0 100 160" width="84" height="134" aria-hidden="true" style={{ overflow: 'visible' }}>
      <defs>
        <radialGradient id={`face-${variant}`} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#ffe8d8" />
          <stop offset="100%" stopColor="#e9a888" />
        </radialGradient>
      </defs>
      {/* legs */}
      <motion.g animate={{ rotate: running ? [-18, 18, -18] : 0 }} transition={{ duration: 0.4, repeat: running ? Infinity : 0 }} style={{ originX: '44px', originY: '112px' }}>
        <rect x="40" y="110" width="9" height="36" rx="4" fill={her ? '#f2c1a6' : '#2d2a4a'} />
      </motion.g>
      <motion.g animate={{ rotate: running ? [18, -18, 18] : 0 }} transition={{ duration: 0.4, repeat: running ? Infinity : 0 }} style={{ originX: '56px', originY: '112px' }}>
        <rect x="52" y="110" width="9" height="36" rx="4" fill={her ? '#f2c1a6' : '#2d2a4a'} />
      </motion.g>
      {/* body */}
      {her ? (
        <path d="M34 70 Q50 62 66 70 L76 120 Q50 128 24 120z" fill="#FF4D88" />
      ) : (
        <rect x="32" y="66" width="36" height="52" rx="14" fill="#3b2a6b" />
      )}
      {/* arms reaching forward */}
      <rect x="62" y="74" width="26" height="9" rx="4.5" fill={her ? '#f2c1a6' : '#3b2a6b'} transform="rotate(-12 62 78)" />
      {/* head */}
      {her && <path d="M24 44 Q22 82 34 92 L66 92 Q78 82 76 44 Q50 10 24 44z" fill="#3a1f1a" />}
      <circle cx="50" cy="46" r="22" fill={`url(#face-${variant})`} />
      {her ? (
        <path d="M28 44 Q34 20 56 22 Q74 26 74 44 Q60 32 42 36 Q34 40 28 44z" fill="#3a1f1a" />
      ) : (
        <path d="M28 44 Q30 22 52 22 Q72 24 72 42 Q64 34 52 34 Q36 34 28 44z" fill="#1d1426" />
      )}
      <circle cx="58" cy="48" r="2.6" fill="#2a1320" />
      <circle cx="66" cy="48" r="2.6" fill="#2a1320" />
      <path d="M58 56 Q63 60 68 56" stroke="#7a2140" strokeWidth="2" fill="none" strokeLinecap="round" />
      <ellipse cx="56" cy="54" rx="4" ry="2.5" fill="#ff7aa5" opacity="0.5" />
    </svg>
  );
}

/** Two little characters run toward each other and hug. */
export function CoupleHug({ hug }: { hug: boolean }) {
  const [arrived, setArrived] = useState(false);
  return (
    <div className="relative flex h-44 w-72 items-end justify-center" aria-hidden="true">
      <motion.div
        className="absolute bottom-0"
        initial={{ x: -170 }}
        animate={{ x: hug ? -34 : -170, rotate: hug ? 6 : 0 }}
        transition={{ duration: 1.6, ease: 'easeOut' }}
        onAnimationComplete={() => hug && setArrived(true)}
      >
        <Person variant="him" running={hug && !arrived} />
      </motion.div>
      <motion.div
        className="absolute bottom-0"
        initial={{ x: 170 }}
        animate={{ x: hug ? 34 : 170, rotate: hug ? -6 : 0 }}
        transition={{ duration: 1.6, ease: 'easeOut' }}
        style={{ scaleX: -1 }}
      >
        <Person variant="her" running={hug && !arrived} />
      </motion.div>
      {hug && (
        <motion.svg
          viewBox="0 0 100 100"
          className="absolute top-0 h-12 w-12"
          initial={{ scale: 0, y: 20, opacity: 0 }}
          animate={{ scale: [0, 1.3, 1], y: [20, -6, 0], opacity: 1 }}
          transition={{ delay: 1.5, duration: 0.8 }}
          style={{ filter: 'drop-shadow(0 0 12px #FF4D88)' }}
        >
          <path d={HEART_SVG_PATH} fill="#FF4D88" />
        </motion.svg>
      )}
    </div>
  );
}

/** Silhouettes of a couple seen from behind, for the cinema. */
export function CinemaCoupleSilhouette() {
  return (
    <svg viewBox="0 0 200 90" className="h-full w-full" aria-hidden="true">
      <g fill="#07030c">
        <circle cx="78" cy="30" r="17" />
        <path d="M48 90 Q50 52 78 48 Q104 52 106 90z" />
        <path d="M108 26 Q110 6 128 8 Q146 10 144 34 Q148 50 140 56 L116 56 Q106 46 108 26z" />
        <path d="M100 90 Q102 58 126 54 Q152 58 154 90z" />
      </g>
      <path d="M95 46 Q103 40 110 46" stroke="rgba(255,215,0,0.25)" strokeWidth="1" fill="none" />
    </svg>
  );
}
