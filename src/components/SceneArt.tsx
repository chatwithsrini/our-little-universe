import type { SlideConfig } from '../types/config';
import { HEART_SVG_PATH } from '../lib/heart';

function Pair({ x, y, s = 1, apart = 0 }: { x: number; y: number; s?: number; apart?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#0a0512">
      <g transform={`translate(${-apart} 0)`}>
        <circle cx="-12" cy="-58" r="9" />
        <path d="M-24 0 L-22 -36 Q-20 -48 -12 -48 Q-3 -48 -1 -36 L0 0z" />
      </g>
      <g transform={`translate(${apart} 0)`}>
        <circle cx="12" cy="-55" r="8.5" />
        <path d="M4 -58 Q12 -70 20 -58 L22 -40 L4 -40z" />
        <path d="M2 0 Q4 -30 6 -36 Q8 -46 13 -46 Q20 -46 21 -36 L26 0z" />
      </g>
      {apart === 0 && <path d="M-2 -30 L2 -30" stroke="#0a0512" strokeWidth="5" />}
    </g>
  );
}

/** Stylized illustrations for the fallback slideshow (used when no photo is set). */
export function SceneArt({ scene }: { scene: SlideConfig['scene'] }) {
  const sky: Record<SlideConfig['scene'], [string, string]> = {
    city: ['#0b0620', '#2a0f3a'],
    meet: ['#120822', '#3a1430'],
    love: ['#1b0b2e', '#5a1f45'],
    adventure: ['#2b0f3d', '#c2577a'],
    sunrise: ['#3a1a4a', '#ffb36b'],
    fireworks: ['#07030f', '#21082a'],
  };
  const [top, bottom] = sky[scene];
  return (
    <svg viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`sky-${scene}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={top} />
          <stop offset="100%" stopColor={bottom} />
        </linearGradient>
        <radialGradient id="lamp" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,214,120,0.8)" />
          <stop offset="100%" stopColor="rgba(255,214,120,0)" />
        </radialGradient>
        <radialGradient id="sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff4d0" />
          <stop offset="40%" stopColor="#ffd27a" />
          <stop offset="100%" stopColor="rgba(255,150,80,0)" />
        </radialGradient>
      </defs>
      <rect width="400" height="600" fill={`url(#sky-${scene})`} />
      {Array.from({ length: 40 }, (_, i) => (
        <circle key={i} cx={(i * 97) % 400} cy={(i * 53) % 320} r={(i % 3) * 0.5 + 0.5} fill="#fff" opacity={scene === 'sunrise' ? 0.15 : 0.7} />
      ))}

      {scene === 'city' && (
        <g>
          {[0, 50, 90, 150, 200, 255, 300, 350].map((x, i) => (
            <g key={x}>
              <rect x={x} y={360 - (i % 3) * 60 - (i % 2) * 30} width="46" height="300" fill="#140a24" />
              {Array.from({ length: 6 }, (_, j) => (
                <rect key={j} x={x + 8 + (j % 2) * 18} y={380 - (i % 3) * 60 + j * 30} width="8" height="10" fill="#ffd27a" opacity={(i + j) % 3 ? 0.15 : 0.7} />
              ))}
            </g>
          ))}
          <rect y="520" width="400" height="80" fill="#0a0512" />
          <g transform="translate(120 520)" fill="#0a0512">
            <circle cx="0" cy="-58" r="9" />
            <path d="M-12 0 L-10 -36 Q-8 -48 0 -48 Q8 -48 10 -36 L12 0z" />
          </g>
        </g>
      )}

      {scene === 'meet' && (
        <g>
          <circle cx="200" cy="300" r="120" fill="url(#lamp)" />
          <rect x="196" y="300" width="8" height="240" fill="#0a0512" />
          <path d="M180 300 h40 l-6 -20 h-28z" fill="#1a0f2a" />
          <rect y="520" width="400" height="80" fill="#0a0512" />
          <Pair x={200} y={520} s={1.4} apart={18} />
          {Array.from({ length: 14 }, (_, i) => (
            <ellipse key={i} cx={(i * 61) % 400} cy={(i * 89) % 500} rx="4" ry="2.4" fill="#ff8fb4" opacity="0.8" transform={`rotate(${i * 40} ${(i * 61) % 400} ${(i * 89) % 500})`} />
          ))}
        </g>
      )}

      {scene === 'love' && (
        <g>
          <circle cx="300" cy="140" r="46" fill="#fff4d0" opacity="0.9" />
          <path d="M0 470 Q200 420 400 470 L400 600 L0 600z" fill="#12081f" />
          <Pair x={200} y={480} s={1.5} />
          <path d={HEART_SVG_PATH} transform="translate(182 300) scale(0.36)" fill="#FF4D88" opacity="0.85" />
        </g>
      )}

      {scene === 'adventure' && (
        <g>
          <circle cx="200" cy="420" r="110" fill="url(#sun)" />
          <path d="M0 420 L80 330 L150 400 L230 300 L320 410 L400 350 L400 600 L0 600z" fill="#1a0b26" />
          <path d="M0 470 Q200 440 400 470 L400 600 L0 600z" fill="#0a0512" />
          <Pair x={200} y={480} s={1.3} />
        </g>
      )}

      {scene === 'sunrise' && (
        <g>
          <circle cx="200" cy="430" r="160" fill="url(#sun)" />
          <path d="M0 460 Q200 440 400 460 L400 600 L0 600z" fill="#2a1030" />
          <path d="M200 600 L190 460 L210 460z" fill="#ffd27a" opacity="0.25" />
          <Pair x={200} y={470} s={1.2} />
        </g>
      )}

      {scene === 'fireworks' && (
        <g>
          {[
            [110, 160, '#FF4D88'],
            [290, 120, '#FFD700'],
            [210, 230, '#FFF4E0'],
          ].map(([x, y, c], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              {Array.from({ length: 16 }, (_, k) => {
                const a = (k / 16) * Math.PI * 2;
                return <line key={k} x1={Math.cos(a) * 10} y1={Math.sin(a) * 10} x2={Math.cos(a) * 44} y2={Math.sin(a) * 44} stroke={c as string} strokeWidth="2" strokeLinecap="round" opacity="0.85" />;
              })}
            </g>
          ))}
          <path d={HEART_SVG_PATH} transform="translate(160 300) scale(0.8)" fill="none" stroke="#FF4D88" strokeWidth="3" opacity="0.9" />
          <rect y="520" width="400" height="80" fill="#0a0512" />
          <Pair x={200} y={520} s={1.4} />
        </g>
      )}
    </svg>
  );
}
