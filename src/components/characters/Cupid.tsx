import { motion } from 'framer-motion';
import { useId } from 'react';
import { personalization } from '../../config/personalization';
import { HEART_SVG_PATH } from '../../lib/heart';

export type CupidMood =
  | 'idle'
  | 'aim'
  | 'happy'
  | 'celebrate'
  | 'embarrassed'
  | 'confused'
  | 'sad'
  | 'shocked'
  | 'mischief'
  | 'love'
  | 'cry';

interface Props {
  mood?: CupidMood;
  holding?: 'none' | 'bow' | 'heart' | 'plate';
  size?: number;
  className?: string;
  float?: boolean;
}

function Eyes({ mood }: { mood: CupidMood }) {
  const dark = '#2a1320';
  switch (mood) {
    case 'happy':
    case 'celebrate':
      return (
        <g stroke={dark} strokeWidth="3.2" strokeLinecap="round" fill="none">
          <path d="M81 76 Q88 68 95 76" />
          <path d="M105 76 Q112 68 119 76" />
        </g>
      );
    case 'love':
      return (
        <g fill="#FF4D88">
          <path d={HEART_SVG_PATH} transform="translate(80 67) scale(0.16)" />
          <path d={HEART_SVG_PATH} transform="translate(104 67) scale(0.16)" />
        </g>
      );
    case 'shocked':
      return (
        <g>
          <circle cx="88" cy="74" r="8.5" fill="#fff" stroke={dark} strokeWidth="1.5" />
          <circle cx="112" cy="74" r="8.5" fill="#fff" stroke={dark} strokeWidth="1.5" />
          <circle cx="88" cy="75" r="3" fill={dark} />
          <circle cx="112" cy="75" r="3" fill={dark} />
        </g>
      );
    case 'embarrassed':
      return (
        <g stroke={dark} strokeWidth="3" strokeLinecap="round" fill="none">
          <path d="M82 71 L93 76 L82 80" />
          <path d="M118 71 L107 76 L118 80" />
        </g>
      );
    case 'cry':
      return (
        <g>
          <g stroke={dark} strokeWidth="3" strokeLinecap="round" fill="none">
            <path d="M81 74 Q88 79 95 74" />
            <path d="M105 74 Q112 79 119 74" />
          </g>
          <motion.g
            fill="#8fd3ff"
            animate={{ y: [0, 14], opacity: [1, 0] }}
            transition={{ duration: 0.9, repeat: Infinity }}
          >
            <path d="M84 80 q-3 6 0 9 q3 -3 0 -9z" />
            <path d="M116 80 q-3 6 0 9 q3 -3 0 -9z" />
          </motion.g>
        </g>
      );
    case 'mischief':
      return (
        <g>
          <ellipse cx="88" cy="75" rx="6" ry="5" fill={dark} />
          <ellipse cx="112" cy="75" rx="6" ry="5" fill={dark} />
          <path d="M80 70 L96 72" stroke={dark} strokeWidth="3" strokeLinecap="round" />
          <path d="M104 72 L120 70" stroke={dark} strokeWidth="3" strokeLinecap="round" />
          <circle cx="90" cy="74" r="1.6" fill="#fff" />
          <circle cx="114" cy="74" r="1.6" fill="#fff" />
        </g>
      );
    default: {
      const sad = mood === 'sad';
      const confused = mood === 'confused';
      return (
        <g>
          <ellipse cx="88" cy="75" rx="6.2" ry={confused ? 6 : 7.8} fill={dark} />
          <ellipse cx="112" cy="75" rx={confused ? 7.5 : 6.2} ry={confused ? 9 : 7.8} fill={dark} />
          <circle cx="90.5" cy="71.5" r="2.4" fill="#fff" />
          <circle cx="114.5" cy="71.5" r="2.4" fill="#fff" />
          <circle cx="86.5" cy="78" r="1.1" fill="#fff" opacity="0.8" />
          <circle cx="110.5" cy="78" r="1.1" fill="#fff" opacity="0.8" />
          {sad && (
            <g stroke={dark} strokeWidth="2.4" strokeLinecap="round">
              <path d="M80 66 L94 63" />
              <path d="M106 63 L120 66" />
            </g>
          )}
          {confused && <path d="M104 60 Q112 56 121 61" stroke={dark} strokeWidth="2.4" fill="none" strokeLinecap="round" />}
        </g>
      );
    }
  }
}

function Mouth({ mood }: { mood: CupidMood }) {
  const dark = '#7a2140';
  switch (mood) {
    case 'celebrate':
    case 'happy':
    case 'love':
      return <path d="M89 88 Q100 101 111 88 Q100 93 89 88z" fill={dark} />;
    case 'shocked':
      return <ellipse cx="100" cy="92" rx="5" ry="6.5" fill={dark} />;
    case 'embarrassed':
      return <path d="M90 91 q3 -3 6 0 q3 3 6 0 q3 -3 6 0" stroke={dark} strokeWidth="2.4" fill="none" strokeLinecap="round" />;
    case 'sad':
    case 'cry':
      return <path d="M91 94 Q100 86 109 94" stroke={dark} strokeWidth="2.6" fill="none" strokeLinecap="round" />;
    case 'confused':
      return <path d="M92 92 L108 89" stroke={dark} strokeWidth="2.6" strokeLinecap="round" />;
    case 'mischief':
      return <path d="M90 89 Q102 96 111 86" stroke={dark} strokeWidth="2.8" fill="none" strokeLinecap="round" />;
    default:
      return <path d="M91 88 Q100 96 109 88" stroke={dark} strokeWidth="2.8" fill="none" strokeLinecap="round" />;
  }
}

/** Adorable 3D-style Cupid illustration with expressive moods. */
export function Cupid({ mood = 'idle', holding = 'none', size = 140, className = '', float = true }: Props) {
  const uid = useId().replace(/:/g, '');
  const custom = personalization.cupid.image;
  const flapFast = mood === 'celebrate' || mood === 'shocked' || mood === 'love';

  if (custom) {
    return (
      <motion.img
        src={custom}
        alt="Cupid"
        width={size}
        className={className}
        animate={float ? { y: [0, -8, 0] } : undefined}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
      />
    );
  }

  return (
    <motion.svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={`Cupid looking ${mood}`}
      animate={
        mood === 'celebrate'
          ? { y: [0, -18, 0], rotate: [0, -6, 6, 0] }
          : mood === 'shocked'
            ? { scale: [1, 1.08, 1], y: 0 }
            : float
              ? { y: [0, -8, 0] }
              : undefined
      }
      transition={{
        duration: mood === 'celebrate' ? 0.8 : mood === 'shocked' ? 0.4 : 2.6,
        repeat: mood === 'shocked' ? 0 : Infinity,
        ease: 'easeInOut',
      }}
      style={{ filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.45)) drop-shadow(0 0 22px rgba(255,215,0,0.18))', overflow: 'visible' }}
    >
      <defs>
        <radialGradient id={`skin-${uid}`} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#fff1e6" />
          <stop offset="60%" stopColor="#ffd3bd" />
          <stop offset="100%" stopColor="#eea98e" />
        </radialGradient>
        <radialGradient id={`hair-${uid}`} cx="40%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fff0a8" />
          <stop offset="60%" stopColor="#f7c948" />
          <stop offset="100%" stopColor="#d99a1e" />
        </radialGradient>
        <linearGradient id={`wing-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e9dcff" />
        </linearGradient>
        <linearGradient id={`gold-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff4b0" />
          <stop offset="50%" stopColor="#FFD700" />
          <stop offset="100%" stopColor="#c99700" />
        </linearGradient>
        <linearGradient id={`cloth-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ff9cc0" />
          <stop offset="100%" stopColor="#FF4D88" />
        </linearGradient>
      </defs>

      {/* Halo */}
      <motion.ellipse
        cx="100"
        cy="26"
        rx="28"
        ry="7"
        fill="none"
        stroke={`url(#gold-${uid})`}
        strokeWidth="5"
        animate={{ y: [0, -3, 0], opacity: [0.85, 1, 0.85] }}
        transition={{ duration: 2, repeat: Infinity }}
        style={{ filter: 'drop-shadow(0 0 6px #FFD700)' }}
      />

      {/* Wings */}
      {[-1, 1].map((side) => (
        <motion.g
          key={side}
          style={{ originX: side < 0 ? '78px' : '122px', originY: '110px' }}
          animate={{ rotate: side < 0 ? [0, -14, 0] : [0, 14, 0] }}
          transition={{ duration: flapFast ? 0.35 : 0.9, repeat: Infinity, ease: 'easeInOut' }}
        >
          <g transform={side < 0 ? '' : 'translate(200 0) scale(-1 1)'}>
            <path
              d="M80 108 C 55 80, 22 78, 12 92 C 22 96, 26 100, 22 106 C 32 108, 36 112, 30 120 C 44 122, 50 124, 46 132 C 62 130, 74 124, 80 108z"
              fill={`url(#wing-${uid})`}
              stroke="#d8c8f5"
              strokeWidth="1.2"
            />
            <path d="M74 110 C 60 100, 42 96, 28 98" stroke="#d8c8f5" strokeWidth="1" fill="none" />
            <path d="M74 114 C 62 110, 50 112, 38 116" stroke="#d8c8f5" strokeWidth="1" fill="none" />
          </g>
        </motion.g>
      ))}

      {/* Body */}
      <ellipse cx="100" cy="132" rx="29" ry="31" fill={`url(#skin-${uid})`} />
      <ellipse cx="90" cy="164" rx="10" ry="9" fill={`url(#skin-${uid})`} />
      <ellipse cx="110" cy="164" rx="10" ry="9" fill={`url(#skin-${uid})`} />
      <path d="M72 138 Q100 128 128 138 L124 156 Q100 166 76 156z" fill={`url(#cloth-${uid})`} />
      <path d="M73 140 Q100 130 127 140" stroke={`url(#gold-${uid})`} strokeWidth="3" fill="none" />
      <circle cx="100" cy="135" r="3.5" fill={`url(#gold-${uid})`} />

      {/* Arms + held item */}
      {holding === 'heart' ? (
        <g>
          <motion.g animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 1, repeat: Infinity }} style={{ originX: '100px', originY: '130px' }}>
            <path d={HEART_SVG_PATH} transform="translate(78 108) scale(0.44)" fill="#FF4D88" style={{ filter: 'drop-shadow(0 0 10px #FF4D88)' }} />
            <path d={HEART_SVG_PATH} transform="translate(84 112) scale(0.2)" fill="#ffc2d6" opacity="0.7" />
          </motion.g>
          <ellipse cx="78" cy="128" rx="7" ry="9" fill={`url(#skin-${uid})`} />
          <ellipse cx="122" cy="128" rx="7" ry="9" fill={`url(#skin-${uid})`} />
        </g>
      ) : holding === 'plate' ? (
        <g>
          <ellipse cx="132" cy="118" rx="26" ry="7" fill="#fff" stroke="#ddd" />
          <circle cx="124" cy="112" r="6" fill="#e8a33d" />
          <circle cx="134" cy="110" r="7" fill="#d9534f" />
          <circle cx="143" cy="113" r="5" fill="#7cb342" />
          <ellipse cx="122" cy="124" rx="7" ry="8" fill={`url(#skin-${uid})`} />
          <ellipse cx="74" cy="132" rx="7" ry="9" fill={`url(#skin-${uid})`} />
        </g>
      ) : holding === 'bow' ? (
        <g>
          <path d="M140 92 Q168 130 140 168" stroke={`url(#gold-${uid})`} strokeWidth="5" fill="none" strokeLinecap="round" />
          <line x1="140" y1="92" x2="140" y2="168" stroke="#fff4e0" strokeWidth="1.2" opacity="0.8" />
          <ellipse cx="136" cy="130" rx="7" ry="8" fill={`url(#skin-${uid})`} />
          <ellipse cx="72" cy="132" rx="7" ry="9" fill={`url(#skin-${uid})`} />
        </g>
      ) : (
        <g>
          <ellipse cx="72" cy="130" rx="7" ry="9" fill={`url(#skin-${uid})`} />
          <ellipse cx="128" cy="130" rx="7" ry="9" fill={`url(#skin-${uid})`} />
        </g>
      )}

      {/* Head */}
      <circle cx="100" cy="74" r="34" fill={`url(#skin-${uid})`} />
      <g fill={`url(#hair-${uid})`}>
        <circle cx="78" cy="50" r="11" />
        <circle cx="92" cy="43" r="12" />
        <circle cx="108" cy="43" r="12" />
        <circle cx="122" cy="50" r="11" />
        <circle cx="70" cy="62" r="8" />
        <circle cx="130" cy="62" r="8" />
        <path d="M100 34 q8 -10 2 -16 q-2 6 -8 6" />
      </g>
      <ellipse cx="80" cy="86" rx="7" ry="4.5" fill="#ff7aa5" opacity={mood === 'embarrassed' || mood === 'love' ? 0.75 : 0.4} />
      <ellipse cx="120" cy="86" rx="7" ry="4.5" fill="#ff7aa5" opacity={mood === 'embarrassed' || mood === 'love' ? 0.75 : 0.4} />
      <Eyes mood={mood} />
      <Mouth mood={mood} />
      <ellipse cx="88" cy="58" rx="9" ry="5" fill="#fff" opacity="0.35" />

      {/* Mood props */}
      {mood === 'embarrassed' && <path d="M132 58 q-5 8 0 12 q5 -4 0 -12z" fill="#8fd3ff" />}
      {mood === 'confused' && (
        <text x="138" y="46" fontSize="26" fontWeight="700" fill="#FFD700" fontFamily="Cavolini, Poppins, sans-serif">
          ?
        </text>
      )}
      {mood === 'love' && (
        <motion.path
          d={HEART_SVG_PATH}
          transform="translate(134 30) scale(0.18)"
          fill="#FF4D88"
          animate={{ y: [0, -10], opacity: [1, 0] }}
          transition={{ duration: 1.4, repeat: Infinity }}
        />
      )}
    </motion.svg>
  );
}
