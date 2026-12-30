import { useEffect, useRef } from 'react';
import { particleScale, useReducedMotion } from '../../hooks/useMotionPrefs';
import { traceHeart } from '../../lib/heart';

export interface ParticleOptions {
  stars?: number;
  gold?: number;
  fireflies?: number;
  hearts?: number;
  petals?: number;
  shootingStars?: boolean;
  /** 0..1 global opacity/speed multiplier, e.g. calmer for the love letter. */
  intensity?: number;
}

interface Particle {
  kind: 'star' | 'gold' | 'firefly' | 'heart' | 'petal';
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  speed: number;
  rot: number;
  hue: number;
}

interface Shooting {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

function makeGlow(color: string, size = 64): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, color);
  grad.addColorStop(0.25, color.replace(/[\d.]+\)$/, '0.5)'));
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

/** Full-screen canvas of stars, golden dust, fireflies, petals and hearts. */
export function ParticleBackground({
  stars = 140,
  gold = 40,
  fireflies = 12,
  hearts = 0,
  petals = 0,
  shootingStars = true,
  intensity = 1,
}: ParticleOptions) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const optsRef = useRef({ intensity });
  optsRef.current.intensity = intensity;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scale = particleScale();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const goldGlow = makeGlow('rgba(255,215,0,1)');
    const fireflyGlow = makeGlow('rgba(255,236,150,1)');
    const pinkGlow = makeGlow('rgba(255,120,170,1)');

    const particles: Particle[] = [];
    const add = (kind: Particle['kind'], count: number) => {
      for (let i = 0; i < Math.round(count * scale); i++) {
        particles.push({
          kind,
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.15,
          vy: kind === 'petal' ? 0.3 + Math.random() * 0.5 : kind === 'heart' ? -(0.15 + Math.random() * 0.3) : -(Math.random() * 0.2),
          size:
            kind === 'star'
              ? Math.random() * 1.4 + 0.3
              : kind === 'gold'
                ? Math.random() * 2 + 0.8
                : kind === 'firefly'
                  ? Math.random() * 3 + 2
                  : kind === 'heart'
                    ? Math.random() * 6 + 4
                    : Math.random() * 6 + 5,
          phase: Math.random() * Math.PI * 2,
          speed: 0.5 + Math.random() * 1.5,
          rot: Math.random() * Math.PI * 2,
          hue: Math.random(),
        });
      }
    };
    add('star', stars);
    add('gold', gold);
    add('firefly', fireflies);
    add('heart', hearts);
    add('petal', petals);

    const shooting: Shooting[] = [];
    let nextShoot = performance.now() + 2500;
    let raf = 0;
    let last = performance.now();

    const draw = (now: number) => {
      // Ambient stars can run at 30 fps independently of the interactive canvas.
      if (!reduced && now - last < 31) {
        raf = requestAnimationFrame(draw);
        return;
      }
      const dt = Math.min(50, now - last) / 16.67;
      last = now;
      const k = optsRef.current.intensity;
      ctx.clearRect(0, 0, w, h);
      const t = now / 1000;

      for (const p of particles) {
        if (!reduced) {
          p.x += (p.vx + Math.sin(t * 0.3 + p.phase) * (p.kind === 'firefly' ? 0.35 : 0.05)) * dt * k;
          p.y += p.vy * dt * k;
          p.rot += 0.01 * dt * p.speed;
          if (p.y < -20) p.y = h + 20;
          if (p.y > h + 20) p.y = -20;
          if (p.x < -20) p.x = w + 20;
          if (p.x > w + 20) p.x = -20;
        }
        const twinkle = 0.55 + 0.45 * Math.sin(t * p.speed * 1.6 + p.phase);
        switch (p.kind) {
          case 'star':
            ctx.globalAlpha = (0.3 + 0.7 * twinkle) * k;
            ctx.fillStyle = p.hue > 0.85 ? '#ffd9e8' : p.hue > 0.7 ? '#fff1c1' : '#ffffff';
            ctx.fillRect(p.x, p.y, p.size, p.size);
            break;
          case 'gold': {
            const s = p.size * 6;
            ctx.globalAlpha = 0.5 * twinkle * k;
            ctx.drawImage(goldGlow, p.x - s / 2, p.y - s / 2, s, s);
            break;
          }
          case 'firefly': {
            const s = p.size * 8;
            ctx.globalAlpha = Math.max(0, Math.sin(t * p.speed + p.phase)) * 0.8 * k;
            ctx.drawImage(fireflyGlow, p.x - s / 2, p.y - s / 2, s, s);
            break;
          }
          case 'heart': {
            ctx.globalAlpha = 0.35 * twinkle * k;
            const s = p.size * 4;
            ctx.drawImage(pinkGlow, p.x - s / 2, p.y - s / 2, s, s);
            ctx.globalAlpha = 0.55 * twinkle * k;
            ctx.fillStyle = p.hue > 0.5 ? '#ff4d88' : '#ffd700';
            traceHeart(ctx, p.x, p.y, p.size);
            ctx.fill();
            break;
          }
          case 'petal': {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.scale(1, 0.55 + 0.45 * Math.sin(t * p.speed + p.phase));
            ctx.globalAlpha = 0.7 * k;
            const grad = ctx.createLinearGradient(-p.size, 0, p.size, 0);
            grad.addColorStop(0, '#ff4d88');
            grad.addColorStop(1, '#b3124f');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size, p.size * 0.6, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            break;
          }
        }
      }

      if (shootingStars && !reduced) {
        if (now > nextShoot) {
          const fromLeft = Math.random() > 0.5;
          shooting.push({
            x: fromLeft ? Math.random() * w * 0.5 : w * 0.5 + Math.random() * w * 0.5,
            y: Math.random() * h * 0.4,
            vx: (fromLeft ? 1 : -1) * (7 + Math.random() * 4),
            vy: 3 + Math.random() * 2,
            life: 1,
          });
          nextShoot = now + 3500 + Math.random() * 5000;
        }
        for (let i = shooting.length - 1; i >= 0; i--) {
          const s = shooting[i];
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.life -= 0.015 * dt;
          if (s.life <= 0) {
            shooting.splice(i, 1);
            continue;
          }
          const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 12, s.y - s.vy * 12);
          grad.addColorStop(0, `rgba(255,244,224,${s.life * k})`);
          grad.addColorStop(1, 'rgba(255,215,0,0)');
          ctx.globalAlpha = 1;
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x - s.vx * 12, s.y - s.vy * 12);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      if (!reduced) raf = requestAnimationFrame(draw);
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(draw);
      }
    };
    const onResize = () => {
      resize();
      if (reduced) draw(performance.now());
    };

    raf = requestAnimationFrame(draw);
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [stars, gold, fireflies, hearts, petals, shootingStars, reduced]);

  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0" aria-hidden="true" />;
}
