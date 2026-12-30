import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAudio, useSceneMusic } from '../audio/AudioManager';
import { SkipButton } from '../components/common/SkipButton';
import { personalization } from '../config/personalization';
import { particleScale, useReducedMotion } from '../hooks/useMotionPrefs';
import { useTimers } from '../hooks/useTimers';
import { HEART_POLYGON, HEART_SVG_PATH, traceHeart } from '../lib/heart';

interface Props {
  onComplete: () => void;
}

const T = {
  soulsAppear: 10500,
  approach: 16500,
  collide: 21500,
  portal: 22000,
  interactive: 27200,
};

interface Cue {
  at: number;
  until: number;
  text: string;
  big?: boolean;
}

function buildCues(): Cue[] {
  const { universeLines: u, soulsLines: s, meetingLines: m } = personalization.cosmic;
  const cues: Cue[] = [];
  u.forEach((text, i) => {
    const at = 1200 + i * 2000;
    cues.push({ at, until: i === u.length - 1 ? at + 2200 : at + 1800, text, big: i === u.length - 1 });
  });
  s.forEach((text, i) => cues.push({ at: 12000 + i * 1900, until: 12000 + i * 1900 + (i === s.length - 1 ? 2400 : 1700), text }));
  if (m[0]) cues.push({ at: 22600, until: 24900, text: m[0] });
  if (m[1]) cues.push({ at: 25100, until: Number.POSITIVE_INFINITY, text: m[1], big: true });
  return cues;
}

const smooth = (x: number) => x * x * (3 - 2 * x);
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

export function CosmicDestinySequence({ onComplete }: Props) {
  const reduced = useReducedMotion();
  useSceneMusic('cosmic');
  return reduced ? <ReducedCosmic onComplete={onComplete} /> : <CinematicCosmic onComplete={onComplete} />;
}

// ───────────────────────────── Full cinematic ─────────────────────────────

function CinematicCosmic({ onComplete }: Props) {
  const { sfx } = useAudio();
  const { after } = useTimers();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timeRef = useRef(0);
  const warpRef = useRef<number | null>(null);
  const cuesRef = useRef(buildCues());
  const [cue, setCue] = useState<Cue | null>(null);
  const [interactive, setInteractive] = useState(false);
  const [flash, setFlash] = useState(false);
  const firedRef = useRef(new Set<string>());

  const once = useCallback((key: string, fn: () => void) => {
    if (firedRef.current.has(key)) return;
    firedRef.current.add(key);
    fn();
  }, []);

  const enterPortal = useCallback(() => {
    if (warpRef.current !== null) return;
    warpRef.current = performance.now();
    setInteractive(false);
    sfx('whoosh');
    after(900, () => sfx('whoosh'));
    after(2300, () => {
      setFlash(true);
      sfx('sparkle');
    });
    after(3100, onComplete);
  }, [after, onComplete, sfx]);

  const skip = useCallback(() => {
    if (timeRef.current < T.interactive) {
      timeRef.current = T.interactive;
      ['hb1', 'hb2', 'hb3'].forEach((k) => firedRef.current.add(k));
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const density = particleScale();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    let w = 0;
    let h = 0;
    let nebula: HTMLCanvasElement | null = null;

    const makeSprite = (r: number, g: number, b: number) => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const x = c.getContext('2d')!;
      const grad = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.12, `rgba(${r},${g},${b},0.95)`);
      grad.addColorStop(0.4, `rgba(${r},${g},${b},0.25)`);
      grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
      x.fillStyle = grad;
      x.fillRect(0, 0, 128, 128);
      return c;
    };
    const goldSprite = makeSprite(255, 200, 60);
    const pinkSprite = makeSprite(255, 77, 136);
    const ivorySprite = makeSprite(255, 244, 224);

    const buildNebula = () => {
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.floor(w / 2));
      c.height = Math.max(1, Math.floor(h / 2));
      const x = c.getContext('2d')!;
      const blobs: [number, number, number, string][] = [
        [0.2, 0.3, 0.55, 'rgba(110,40,170,0.45)'],
        [0.8, 0.2, 0.45, 'rgba(255,77,136,0.22)'],
        [0.7, 0.8, 0.6, 'rgba(60,20,130,0.5)'],
        [0.3, 0.85, 0.4, 'rgba(160,30,70,0.3)'],
        [0.55, 0.5, 0.35, 'rgba(255,190,90,0.08)'],
      ];
      x.globalCompositeOperation = 'lighter';
      for (const [bx, by, br, col] of blobs) {
        const R = br * Math.max(c.width, c.height);
        const grad = x.createRadialGradient(bx * c.width, by * c.height, 0, bx * c.width, by * c.height, R);
        grad.addColorStop(0, col);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = grad;
        x.fillRect(0, 0, c.width, c.height);
      }
      nebula = c;
    };

    const resize = () => {
      w = canvas.parentElement?.clientWidth ?? window.innerWidth;
      h = canvas.parentElement?.clientHeight ?? window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildNebula();
    };
    resize();
    window.addEventListener('resize', resize);

    const stars = Array.from({ length: Math.round(320 * density) }, () => ({
      x: Math.random() * 2 - 1,
      y: Math.random() * 2 - 1,
      z: Math.random() * 0.9 + 0.1,
      s: Math.random() * 1.5 + 0.3,
      tw: Math.random() * Math.PI * 2,
    }));
    const dust = Array.from({ length: Math.round(80 * density) }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00002,
      vy: (Math.random() - 0.5) * 0.00002,
      a: Math.random() * 0.5 + 0.1,
    }));
    const galaxies = [
      { x: 0.18, y: 0.22, r: 60, rot: 0.4, hue: 'rgba(200,170,255,' },
      { x: 0.82, y: 0.78, r: 44, rot: -0.7, hue: 'rgba(255,190,220,' },
    ];
    const trails = { gold: [] as { x: number; y: number }[], pink: [] as { x: number; y: number }[] };
    const rings: { r: number; a: number; speed: number; color: string }[] = [];
    let lastRing = 0;
    const burst: { x: number; y: number; vx: number; vy: number; tx: number; ty: number; color: string; size: number }[] = [];

    const wander = (t: number) => {
      const s = t / 1000;
      return {
        gold: { x: w * 0.27 + Math.sin(s * 0.7) * w * 0.14, y: h * 0.3 + Math.cos(s * 0.5) * h * 0.08 },
        pink: { x: w * 0.73 + Math.cos(s * 0.6) * w * 0.14, y: h * 0.7 + Math.sin(s * 0.8) * h * 0.08 },
      };
    };

    const soulPositions = (t: number) => {
      if (t < T.approach) return wander(t);
      const start = wander(T.approach);
      const cx = w / 2;
      const cy = h * 0.45;
      const p = smooth(clamp01((t - T.approach) / (T.collide - T.approach)));
      const polar = (pt: { x: number; y: number }) => ({ r: Math.hypot(pt.x - cx, pt.y - cy), a: Math.atan2(pt.y - cy, pt.x - cx) });
      const g0 = polar(start.gold);
      const p0 = polar(start.pink);
      const spin = p * Math.PI * 2.2;
      const rg = g0.r * (1 - p);
      const rp = p0.r * (1 - p);
      return {
        gold: { x: cx + Math.cos(g0.a + spin) * rg, y: cy + Math.sin(g0.a + spin) * rg },
        pink: { x: cx + Math.cos(p0.a + spin) * rp, y: cy + Math.sin(p0.a + spin) * rp },
      };
    };

    let raf = 0;
    let last = performance.now();
    let cueIndex = -2;

    const loop = (now: number) => {
      const realDt = Math.min(50, now - last);
      last = now;
      let t = timeRef.current;
      // Cinematic slow motion just before the souls meet.
      const slow = t > T.collide - 1800 && t < T.collide ? 0.45 : 1;
      t += realDt * slow;
      timeRef.current = t;

      const warpT = warpRef.current !== null ? (now - warpRef.current) / 1000 : 0;
      const warping = warpRef.current !== null;
      const cx = w / 2;
      const cy = h * 0.45;

      // Background with motion blur during the warp.
      if (warping) {
        ctx.fillStyle = 'rgba(5,3,8,0.28)';
        ctx.fillRect(0, 0, w, h);
      } else {
        ctx.fillStyle = '#050308';
        ctx.fillRect(0, 0, w, h);
      }
      const reveal = clamp01(t / 3000);
      const portalLight = t > T.collide ? clamp01((t - T.collide) / 2500) : 0;

      // Slow cinematic camera drift + push-in.
      const camScale = 1 + Math.min(t, T.interactive) / 140000 + (warping ? warpT * warpT * 0.6 : 0);
      const camX = Math.sin(t / 9000) * 18;
      const camY = Math.cos(t / 11000) * 12;

      if (nebula && !warping) {
        ctx.globalAlpha = reveal * (0.75 + portalLight * 0.35);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t / 200000);
        ctx.scale(camScale * 1.25, camScale * 1.25);
        ctx.drawImage(nebula, -w / 2 + camX * 0.3, -h / 2 + camY * 0.3, w, h);
        ctx.restore();
      }

      // Galaxies & planets (far layers)
      if (!warping) {
        for (const gx of galaxies) {
          const x = gx.x * w + camX * 0.4;
          const y = gx.y * h + camY * 0.4;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(gx.rot + t / 60000);
          ctx.scale(1, 0.4);
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, gx.r);
          grad.addColorStop(0, `${gx.hue}${0.55 * reveal})`);
          grad.addColorStop(0.3, `${gx.hue}${0.2 * reveal})`);
          grad.addColorStop(1, `${gx.hue}0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, gx.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        const planet = (px: number, py: number, r: number, c1: string, c2: string, ring: boolean) => {
          ctx.globalAlpha = reveal * 0.9;
          const grad = ctx.createRadialGradient(px - r * 0.4, py - r * 0.4, r * 0.1, px, py, r);
          grad.addColorStop(0, c1);
          grad.addColorStop(1, c2);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
          if (ring) {
            ctx.strokeStyle = 'rgba(255,215,0,0.35)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(px, py, r * 1.8, r * 0.45, -0.3, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        };
        planet(w * 0.88 + camX * 0.6, h * 0.12 + camY * 0.6, Math.min(w, h) * 0.05, '#ffcf9e', '#5b2a4a', true);
        planet(w * 0.08 + camX * 0.7, h * 0.9 + camY * 0.7, Math.min(w, h) * 0.035, '#b9a6ff', '#251348', false);
      }

      // Stars (parallax, warp streaks)
      ctx.globalAlpha = 1;
      for (const s of stars) {
        const depth = s.z;
        let x = cx + (s.x * w * 0.6 + camX * depth) * camScale;
        let y = cy + (s.y * h * 0.6 + camY * depth) * camScale;
        if (warping) {
          const speed = 1 + warpT * warpT * 9 * depth;
          const dx = (x - cx) * speed;
          const dy = (y - cy) * speed;
          const nx = cx + dx;
          const ny = cy + dy;
          ctx.strokeStyle = depth > 0.6 ? 'rgba(255,215,0,0.9)' : 'rgba(255,200,230,0.8)';
          ctx.lineWidth = s.s;
          ctx.beginPath();
          ctx.moveTo(x + (nx - x) * 0.6, y + (ny - y) * 0.6);
          ctx.lineTo(nx, ny);
          ctx.stroke();
          x = nx;
          y = ny;
          continue;
        }
        const tw = 0.5 + 0.5 * Math.sin(t / 700 + s.tw);
        ctx.globalAlpha = reveal * (0.35 + 0.65 * tw) * (0.6 + portalLight * 0.4);
        ctx.fillStyle = '#fff';
        ctx.fillRect(x, y, s.s * depth + 0.4, s.s * depth + 0.4);
      }
      ctx.globalAlpha = 1;

      // Warp tunnel rings
      if (warping) {
        for (let i = 0; i < 6; i++) {
          const phase = (warpT * 1.6 + i / 6) % 1;
          const r = phase * phase * Math.max(w, h);
          ctx.strokeStyle = i % 2 ? `rgba(255,77,136,${0.5 * (1 - phase)})` : `rgba(255,215,0,${0.5 * (1 - phase)})`;
          ctx.lineWidth = 2 + phase * 8;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Cosmic dust drifting (pulled inward near the meeting)
      const pull = t > T.collide - 3000 && t < T.collide ? (t - (T.collide - 3000)) / 3000 : 0;
      if (!warping) {
        for (const d of dust) {
          d.x += d.vx * realDt;
          d.y += d.vy * realDt;
          if (pull > 0) {
            d.x += (0.5 - d.x) * 0.002 * pull * realDt * 0.06;
            d.y += (0.45 - d.y) * 0.002 * pull * realDt * 0.06;
          }
          if (d.x < 0) d.x = 1;
          if (d.x > 1) d.x = 0;
          if (d.y < 0) d.y = 1;
          if (d.y > 1) d.y = 0;
          ctx.globalAlpha = d.a * reveal;
          ctx.drawImage(ivorySprite, d.x * w - 3, d.y * h - 3, 6, 6);
        }
        ctx.globalAlpha = 1;
      }

      // The two souls
      if (t >= T.soulsAppear && t < T.collide && !warping) {
        const appear = clamp01((t - T.soulsAppear) / 1500);
        const pos = soulPositions(t);
        trails.gold.push(pos.gold);
        trails.pink.push(pos.pink);
        if (trails.gold.length > 46) trails.gold.shift();
        if (trails.pink.length > 46) trails.pink.shift();
        const drawTrail = (pts: { x: number; y: number }[], sprite: HTMLCanvasElement) => {
          pts.forEach((p, i) => {
            const k = i / pts.length;
            ctx.globalAlpha = k * 0.6 * appear;
            const s = 6 + k * 22;
            ctx.drawImage(sprite, p.x - s / 2, p.y - s / 2, s, s);
          });
        };
        drawTrail(trails.gold, goldSprite);
        drawTrail(trails.pink, pinkSprite);
        const pulse = 1 + Math.sin(t / 300) * 0.1;
        ctx.globalAlpha = appear;
        const size = (54 + pull * 30) * pulse;
        ctx.drawImage(goldSprite, pos.gold.x - size / 2, pos.gold.y - size / 2, size, size);
        ctx.drawImage(pinkSprite, pos.pink.x - size / 2, pos.pink.y - size / 2, size, size);
        ctx.globalAlpha = 1;

        // Gravitational lens + expanding energy rings
        if (pull > 0) {
          const lens = ctx.createRadialGradient(cx, cy, 10, cx, cy, 140 * pull + 20);
          lens.addColorStop(0, 'rgba(0,0,0,0)');
          lens.addColorStop(0.8, `rgba(255,215,0,${0.12 * pull})`);
          lens.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = lens;
          ctx.beginPath();
          ctx.arc(cx, cy, 140 * pull + 20, 0, Math.PI * 2);
          ctx.fill();
          if (t - lastRing > 450) {
            lastRing = t;
            rings.push({ r: 10, a: 0.6, speed: 0.12, color: '255,215,0' });
          }
        }
      }
      if (t > T.collide - 2200) once('hb1', () => sfx('heartbeat'));
      if (t > T.collide - 1100) once('hb2', () => sfx('heartbeat'));
      if (t > T.collide - 300) once('hb3', () => sfx('heartbeat'));

      // Collision
      if (t >= T.collide) {
        once('collide', () => {
          sfx('impact');
          rings.push({ r: 10, a: 0.9, speed: 0.6, color: '255,215,0' });
          rings.push({ r: 10, a: 0.8, speed: 0.4, color: '255,77,136' });
          const size = Math.min(w, h) * 0.24;
          const count = Math.round(260 * density) + 80;
          for (let i = 0; i < count; i++) {
            const a = Math.random() * Math.PI * 2;
            const sp = 0.2 + Math.random() * 0.8;
            const hp = HEART_POLYGON[i % HEART_POLYGON.length];
            const jitter = 1 + (Math.random() - 0.5) * 0.12;
            burst.push({
              x: cx,
              y: cy,
              vx: Math.cos(a) * sp,
              vy: Math.sin(a) * sp,
              tx: cx + hp.x * size * jitter,
              ty: cy + hp.y * size * jitter,
              color: i % 2 ? '#FF4D88' : '#FFD700',
              size: 1.5 + Math.random() * 2.5,
            });
          }
        });
      }

      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.r += r.speed * realDt;
        r.a -= 0.0007 * realDt;
        if (r.a <= 0) {
          rings.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(${r.color},${r.a})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, r.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Soft (non-strobing) collision bloom
      if (t >= T.collide && t < T.collide + 2500 && !warping) {
        const k = 1 - (t - T.collide) / 2500;
        const R = Math.max(w, h) * (0.3 + (1 - k) * 0.5);
        const bloom = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
        bloom.addColorStop(0, `rgba(255,244,224,${0.75 * k})`);
        bloom.addColorStop(0.3, `rgba(255,140,180,${0.35 * k})`);
        bloom.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = bloom;
        ctx.fillRect(0, 0, w, h);
      }

      // Explosion particles converge into the heart portal
      if (t >= T.collide) {
        const form = smooth(clamp01((t - T.portal) / 2200));
        const size = Math.min(w, h) * 0.24;
        const portalScale = warping ? 1 + warpT * warpT * 3 : 1;
        if (form > 0.6 || warping) {
          const glow = 0.6 + 0.4 * Math.sin(t / 500);
          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(portalScale, portalScale);
          ctx.shadowColor = '#FF4D88';
          ctx.shadowBlur = 50 * glow;
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 1.1);
          grad.addColorStop(0, `rgba(255,244,224,${0.9 * (form - 0.6) * 2.5})`);
          grad.addColorStop(0.35, `rgba(255,120,170,${0.55 * (form - 0.6) * 2.5})`);
          grad.addColorStop(1, `rgba(120,20,80,${0.4 * (form - 0.6) * 2.5})`);
          ctx.fillStyle = grad;
          traceHeart(ctx, 0, 0, size);
          ctx.fill();
          ctx.shadowBlur = 0;
          // inner swirl
          ctx.globalAlpha = 0.35 * (form - 0.6) * 2.5;
          for (let k = 0; k < 10; k++) {
            const a = t / 1500 + (k / 10) * Math.PI * 2;
            ctx.strokeStyle = k % 2 ? '#FFD700' : '#fff4e0';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(0, 0, size * (0.15 + (k % 5) * 0.12), a, a + 1.2);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
          ctx.restore();
        }
        for (const b of burst) {
          const ex = cx + b.vx * Math.min(1, (t - T.collide) / 700) * Math.min(w, h) * 0.45;
          const ey = cy + b.vy * Math.min(1, (t - T.collide) / 700) * Math.min(w, h) * 0.45;
          let x = ex + (b.tx - ex) * form;
          let y = ey + (b.ty - ey) * form;
          if (warping) {
            x = cx + (x - cx) * portalScale;
            y = cy + (y - cy) * portalScale;
          }
          ctx.globalAlpha = 0.9;
          ctx.drawImage(b.color === '#FFD700' ? goldSprite : pinkSprite, x - b.size * 3, y - b.size * 3, b.size * 6, b.size * 6);
        }
        ctx.globalAlpha = 1;

        // Lens flare across the portal
        if (form > 0.8 && !warping) {
          const fl = 0.5 + 0.5 * Math.sin(t / 900);
          const grad = ctx.createLinearGradient(0, cy, w, cy);
          grad.addColorStop(0, 'rgba(255,215,0,0)');
          grad.addColorStop(0.5, `rgba(255,236,190,${0.35 * fl})`);
          grad.addColorStop(1, 'rgba(255,215,0,0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, cy - 1.5, w, 3);
          [0.25, 0.7, 0.85].forEach((k, i) => {
            ctx.globalAlpha = 0.18 * fl;
            const fx = cx + (k - 0.5) * w * 0.9;
            const s = 20 + i * 14;
            ctx.drawImage(i % 2 ? pinkSprite : goldSprite, fx - s / 2, cy - s / 2, s, s);
          });
          ctx.globalAlpha = 1;
        }
      }

      // Text cues
      if (!warping) {
        let idx = -1;
        cuesRef.current.forEach((c, i) => {
          if (t >= c.at && t < c.until) idx = i;
        });
        if (idx !== cueIndex) {
          cueIndex = idx;
          setCue(idx >= 0 ? cuesRef.current[idx] : null);
        }
        if (t >= T.interactive) once('interactive', () => setInteractive(true));
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [once, sfx]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-midnight">
      <canvas ref={canvasRef} className="absolute inset-0" aria-hidden="true" />
      <div className="vignette" />

      <div
        className="pointer-events-none absolute inset-x-0 flex justify-center px-6 text-center"
        style={{ top: cue?.big ? '64%' : '70%' }}
        aria-live="polite"
      >
        <AnimatePresence mode="wait">
          {cue && (
            <motion.p
              key={cue.text}
              className={
                cue.big
                  ? 'font-script text-5xl text-glow-pink sm:text-6xl'
                  : 'font-serif text-2xl italic tracking-wide text-ivory/90 sm:text-3xl'
              }
              initial={{ opacity: 0, y: 10, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -8, filter: 'blur(6px)' }}
              transition={{ duration: 0.9 }}
            >
              {cue.text}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {interactive && (
          <>
            <motion.button
              type="button"
              key="portal"
              aria-label="Touch the heart to enter our little universe"
              className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ top: '45%', width: 'min(56vw, 46vh)', height: 'min(56vw, 46vh)' }}
              onClick={enterPortal}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.span
                className="absolute inset-0 rounded-full border-2 border-gold/50"
                animate={{ scale: [0.8, 1.35], opacity: [0.7, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </motion.button>
            <motion.p
              key="prompt"
              className="pointer-events-none absolute inset-x-0 px-6 text-center text-sm uppercase tracking-[0.2em] text-gold/90"
              style={{ bottom: 'max(env(safe-area-inset-bottom), 5.5rem)' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2.4, repeat: Infinity }}
            >
              {personalization.cosmic.portalPrompt}
            </motion.p>
          </>
        )}
      </AnimatePresence>

      {!interactive && warpRef.current === null && (
        <div className="absolute right-4" style={{ top: '12px' }}>
          <SkipButton onSkip={skip} />
        </div>
      )}

      <AnimatePresence>
        {flash && (
          <motion.div
            className="absolute inset-0"
            style={{ background: 'radial-gradient(circle, #fff4e0 0%, #FFD700 45%, #ff9a5a 100%)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, ease: 'easeIn' }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ───────────────────────────── Reduced motion ─────────────────────────────

function ReducedCosmic({ onComplete }: Props) {
  const { cosmic } = personalization;
  const all = [...cosmic.universeLines, ...cosmic.soulsLines, ...cosmic.meetingLines];
  const [i, setI] = useState(0);
  const { after } = useTimers();
  const { sfx } = useAudio();
  const done = i >= all.length;

  useEffect(() => {
    if (!done) after(2200, () => setI((n) => n + 1));
  }, [i, done, after]);

  return (
    <div className="scene gap-10">
      <div className="flex gap-10" aria-hidden="true">
        <span className="h-6 w-6 rounded-full bg-gold shadow-[0_0_30px_#FFD700]" />
        <span className="h-6 w-6 rounded-full bg-love shadow-[0_0_30px_#FF4D88]" />
      </div>
      <p className="min-h-[5rem] font-serif text-3xl italic text-ivory/90" aria-live="polite">
        {done ? cosmic.meetingLines[cosmic.meetingLines.length - 1] : all[i]}
      </p>
      {done ? (
        <button
          type="button"
          className="flex flex-col items-center gap-4"
          onClick={() => {
            sfx('sparkle');
            onComplete();
          }}
        >
          <svg viewBox="0 0 100 100" className="h-40 w-40" style={{ filter: 'drop-shadow(0 0 24px #FF4D88)' }} aria-hidden="true">
            <path d={HEART_SVG_PATH} fill="#FF4D88" />
          </svg>
          <span className="text-sm uppercase tracking-[0.2em] text-gold">{cosmic.portalPrompt}</span>
        </button>
      ) : (
        <SkipButton onSkip={() => setI(all.length)} />
      )}
    </div>
  );
}

