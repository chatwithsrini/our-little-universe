import { motion } from 'framer-motion';
import { HEART_SVG_PATH } from '../../lib/heart';

/**
 * An imagined moment — Daddy and Mummy holding their little one beneath the
 * moon. Deliberately a silhouette: not a prediction of anyone's appearance.
 */
export function FamilySilhouette() {
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full" role="img" aria-label="Silhouette of a mother and father holding their baby beneath the moon">
      <defs>
        <radialGradient id="fam-moon" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fffbea" />
          <stop offset="70%" stopColor="#fff1c4" />
          <stop offset="100%" stopColor="#ffd98a" />
        </radialGradient>
        <radialGradient id="fam-moon-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,236,170,0.55)" />
          <stop offset="100%" stopColor="rgba(255,236,170,0)" />
        </radialGradient>
        <linearGradient id="fam-hill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1a0b2a" />
          <stop offset="100%" stopColor="#050308" />
        </linearGradient>
        <linearGradient id="fam-rim" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(255,215,0,0)" />
          <stop offset="50%" stopColor="rgba(255,215,0,0.7)" />
          <stop offset="100%" stopColor="rgba(255,215,0,0)" />
        </linearGradient>
      </defs>

      <motion.circle cx="200" cy="120" r="150" fill="url(#fam-moon-glow)" animate={{ opacity: [0.7, 1, 0.7] }} transition={{ duration: 5, repeat: Infinity }} />
      <circle cx="200" cy="120" r="78" fill="url(#fam-moon)" />
      <circle cx="176" cy="100" r="9" fill="#f3e2b0" opacity="0.5" />
      <circle cx="222" cy="140" r="13" fill="#f3e2b0" opacity="0.4" />
      <circle cx="232" cy="96" r="6" fill="#f3e2b0" opacity="0.45" />

      <path d="M0 250 Q100 214 200 232 Q300 250 400 220 L400 300 L0 300z" fill="url(#fam-hill)" />

      <g fill="#0a0512" stroke="url(#fam-rim)" strokeWidth="1.2">
        {/* Daddy */}
        <circle cx="168" cy="132" r="17" />
        <path d="M140 250 L144 186 Q146 158 168 154 Q186 156 194 170 L204 196 L192 200 L182 182 L184 250z" />
        {/* Mummy */}
        <path d="M232 118 Q250 116 252 136 Q256 160 246 170 L224 168 Q216 150 218 134 Q220 118 232 118z" />
        <circle cx="234" cy="136" r="15" />
        <path d="M212 250 Q214 210 218 186 Q220 166 236 164 Q252 166 256 186 L266 250z" />
        <path d="M222 182 L206 198 L214 204 L228 192z" />
      </g>

      {/* Little one, swaddled in ivory and cradled between them */}
      <motion.g
        animate={{ opacity: [0.85, 1, 0.85] }}
        transition={{ duration: 3, repeat: Infinity }}
        style={{ filter: 'drop-shadow(0 0 6px rgba(255,244,224,0.85))' }}
      >
        <ellipse cx="200" cy="196" rx="20" ry="11.5" fill="#FFF4E0" />
        <path d="M184 196 Q200 186 214 192" fill="none" stroke="#f1dcb4" strokeWidth="1.4" />
        <circle cx="217" cy="189" r="8.5" fill="#FFF4E0" />
      </motion.g>

      {[0, 1, 2].map((i) => (
        <motion.path
          key={i}
          d={HEART_SVG_PATH}
          transform={`translate(${178 + i * 18} ${70 - (i === 1 ? 10 : 0)}) scale(${i === 1 ? 0.12 : 0.16})`}
          fill={i === 1 ? '#FFF4E0' : i === 0 ? '#FFD700' : '#FF4D88'}
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.4 }}
          style={{ filter: 'drop-shadow(0 0 6px rgba(255,215,0,0.8))' }}
        />
      ))}
    </svg>
  );
}

export function BabyFootprints() {
  const foot = (
    <g>
      <ellipse cx="0" cy="0" rx="7" ry="11" />
      <circle cx="-5" cy="-14" r="2.2" />
      <circle cx="-1" cy="-16" r="2.3" />
      <circle cx="3" cy="-15.5" r="2.1" />
      <circle cx="6.5" cy="-13" r="1.8" />
      <circle cx="8.5" cy="-9.5" r="1.5" />
    </g>
  );
  return (
    <svg viewBox="-40 -30 80 50" width="90" height="56" aria-hidden="true">
      <motion.g fill="#FFD700" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} style={{ filter: 'drop-shadow(0 0 6px #FFD700)' }}>
        <g transform="translate(-14 4) rotate(-12) scale(-1 1)">{foot}</g>
      </motion.g>
      <motion.g fill="#FFD700" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.6 }} style={{ filter: 'drop-shadow(0 0 6px #FFD700)' }}>
        <g transform="translate(14 -2) rotate(12)">{foot}</g>
      </motion.g>
    </svg>
  );
}
