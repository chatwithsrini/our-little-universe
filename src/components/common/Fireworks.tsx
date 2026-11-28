import { useEffect, useRef } from 'react';
import { useAudio } from '../../audio/AudioManager';
import { particleScale, useReducedMotion } from '../../hooks/useMotionPrefs';
import { heartPoint } from '../../lib/heart';

interface Props {
  /** Bursts launched per second while active. */
  rate?: number;
  active?: boolean;
  heartShaped?: boolean;
  colors?: string[];
  /** Quieter, smaller bursts for calm scenes. */
  gentle?: boolean;
  sound?: boolean;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  color: string;
  size: number;
}

interface Rocket {
  x: number;
  y: number;
  vy: number;
  targetY: number;
  color: string;
  heart: boolean;
}

const DEFAULT_COLORS = ['#FF4D88', '#FFD700', '#FFF4E0', '#ff8fb4', '#ffb347'];

/** Lightweight canvas fireworks with optional heart-shaped bursts. */
export function Fireworks({
  rate = 1.2,
  active = true,
  heartShaped = false,
  colors = DEFAULT_COLORS,
  gentle = false,
  sound = true,
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const { sfx } = useAudio();
  const activeRef = useRef(active);
  activeRef.current = active;
  const sfxRef = useRef(sfx);
  sfxRef.current = sfx;

  useEffect(() => {
    if (reduced) return;
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const sparks: Spark[] = [];
    const rockets: Rocket[] = [];
    const density = particleScale();
    let raf = 0;
    let last = performance.now();
    let acc = 0.7;

    const burst = (r: Rocket) => {
      const count = Math.round((gentle ? 50 : 90) * density);
      const power = gentle ? 2.2 : 3.4;
      for (let i = 0; i < count; i++) {
        let vx: number;
        let vy: number;
        if (r.heart) {
          const p = heartPoint((i / count) * Math.PI * 2);
          vx = p.x * power;
          vy = p.y * power;
        } else {
          const a = Math.random() * Math.PI * 2;
          const s = Math.random() * power;
          vx = Math.cos(a) * s;
          vy = Math.sin(a) * s;
        }
        sparks.push({
          x: r.x,
          y: r.y,
          vx,
          vy,
          life: 1,
          decay: 0.008 + Math.random() * 0.008,
          color: Math.random() > 0.8 ? '#FFF4E0' : r.color,
          size: gentle ? 1.4 : 1.9,
        });
      }
      if (sound) sfxRef.current('firework');
    };

    const loop = (now: number) => {
      const dt = Math.min(48, now - last) / 16.67;
      last = now;
      if (activeRef.current) {
        acc += (rate / 60) * dt;
        if (acc >= 1) {
          acc = 0;
          rockets.push({
            x: w * (0.2 + Math.random() * 0.6),
            y: h + 10,
            vy: -(7 + Math.random() * 3),
            targetY: h * (0.15 + Math.random() * 0.3),
            color: colors[Math.floor(Math.random() * colors.length)],
            heart: heartShaped ? Math.random() > 0.35 : false,
          });
        }
      }
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy * dt;
        ctx.fillStyle = r.color;
        ctx.globalAlpha = 0.9;
        ctx.fillRect(r.x - 1, r.y, 2, 6);
        if (r.y <= r.targetY) {
          burst(r);
          rockets.splice(i, 1);
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.vx *= 0.985;
        s.vy = s.vy * 0.985 + 0.03 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= s.decay * dt;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = s.life;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [rate, heartShaped, gentle, sound, reduced, colors]);

  if (reduced) return null;
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />;
}
