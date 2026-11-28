import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAudio, useSceneMusic } from '../audio/AudioManager';
import { Cupid, type CupidMood } from '../components/characters/Cupid';
import { GlowButton } from '../components/common/GlowButton';
import { SequencedText } from '../components/common/SequencedText';
import { SkipButton } from '../components/common/SkipButton';
import { personalization } from '../config/personalization';
import { useReducedMotion } from '../hooks/useMotionPrefs';
import { useTimers } from '../hooks/useTimers';
import { heartConfetti } from '../lib/confetti';
import { pointInHeart, traceHeart } from '../lib/heart';
import { pickDifferent } from '../lib/random';

type Phase = 'intro' | 'title' | 'play' | 'success';

interface Props {
  onComplete: () => void;
}

const DIFFICULTY = {
  easy: { size: 1.3, speed: 0.6, preview: 1.1 },
  normal: { size: 1, speed: 1, preview: 0.75 },
  hard: { size: 0.8, speed: 1.4, preview: 0.45 },
} as const;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  size: number;
  color: string;
  heart: boolean;
}

export function CupidArcheryGame({ onComplete }: Props) {
  const { cupid } = personalization;
  const [phase, setPhase] = useState<Phase>('intro');
  const { playVoiceover } = useAudio();
  useSceneMusic('opening');

  useEffect(() => {
    playVoiceover('opening');
  }, [playVoiceover]);

  return (
    <div className="absolute inset-0">
      <AnimatePresence mode="wait">
        {phase === 'intro' && (
          <motion.div key="intro" className="scene" exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
            <SequencedText
              lines={cupid.openingLines}
              mode="replace"
              startDelay={900}
              interval={2600}
              hold={1500}
              lineClassName="font-serif text-3xl italic text-ivory/90 sm:text-4xl px-4"
              onDone={() => setPhase('title')}
            />
            <div className="absolute bottom-8 right-6 sm:bottom-10">
              <SkipButton onSkip={() => setPhase('play')} delay={2} label="Skip intro" />
            </div>
          </motion.div>
        )}
        {phase === 'title' && <TitleReveal key="title" onDone={() => setPhase('play')} />}
        {phase === 'play' && <ArcheryPlay key="play" onHit={() => setPhase('success')} />}
        {phase === 'success' && (
          <motion.div
            key="success"
            className="scene gap-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
          >
            <Cupid mood="celebrate" size={130} />
            <SuccessText onContinue={onComplete} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function TitleReveal({ onDone }: { onDone: () => void }) {
  const { after } = useTimers();
  useEffect(() => {
    after(3200, onDone);
  }, [after, onDone]);
  return (
    <motion.div className="scene" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1 }}>
      <motion.h1
        className="text-gold-gradient font-display text-4xl font-bold leading-tight tracking-wider sm:text-6xl"
        initial={{ scale: 0.85, opacity: 0, filter: 'blur(12px)', letterSpacing: '0.3em' }}
        animate={{ scale: 1, opacity: 1, filter: 'blur(0px)', letterSpacing: '0.08em' }}
        transition={{ duration: 2, ease: 'easeOut' }}
      >
        {personalization.cupid.title}
      </motion.h1>
      <motion.div
        className="mt-4 h-px w-48 bg-gradient-to-r from-transparent via-gold to-transparent"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 1, duration: 1.2 }}
      />
    </motion.div>
  );
}

function SuccessText({ onContinue }: { onContinue: () => void }) {
  const [done, setDone] = useState(false);
  return (
    <div className="flex flex-col items-center gap-8">
      <SequencedText
        lines={personalization.cupid.successLines}
        interval={1900}
        lineClassName={(i) =>
          i < 2
            ? 'font-display text-2xl tracking-widest text-glow-gold sm:text-3xl'
            : 'font-serif text-2xl italic text-ivory/90 sm:text-3xl max-w-md'
        }
        onDone={() => setDone(true)}
      />
      <div className="h-16">{done && <GlowButton onClick={onContinue}>{personalization.cupid.beginButton} ✦</GlowButton>}</div>
    </div>
  );
}

// ───────────────────────────── The archery game ─────────────────────────────

function ArcheryPlay({ onHit }: { onHit: () => void }) {
  const { cupid } = personalization;
  const diff = DIFFICULTY[cupid.difficulty];
  const { sfx } = useAudio();
  const reduced = useReducedMotion();
  const { after } = useTimers();

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mood, setMood] = useState<CupidMood>('idle');
  const [message, setMessage] = useState<string | null>(null);
  const [misses, setMisses] = useState(0);
  const [hasShot, setHasShot] = useState(false);
  const [layout, setLayout] = useState({ ax: 0, ay: 0, w: 0, h: 0 });
  const [zoom, setZoom] = useState({ scale: 1, ox: 50, oy: 50 });

  const game = useRef({
    w: 0,
    h: 0,
    ax: 0,
    ay: 0,
    g: 1100,
    vmax: 1300,
    maxPull: 130,
    region: { x0: 0, x1: 0, y0: 0, y1: 0 },
    heart: { x: 0, y: 0, size: 40, t: 0, glow: 0, popped: false, frozen: false },
    aim: { active: false, sx: 0, sy: 0, cx: 0, cy: 0, pointerId: -1 },
    arrow: { x: 0, y: 0, vx: 0, vy: 0, flying: false, stuck: false, age: 0, ox: 0, oy: 0 },
    particles: [] as Particle[],
    misses: 0,
    timeScale: 1,
    state: 'ready' as 'ready' | 'flying' | 'hit' | 'done',
    lastMessage: undefined as string | undefined,
  });
  const callbacks = useRef({ onMiss: () => {}, onHitStart: () => {} });

  const layoutGame = useCallback(() => {
    const el = containerRef.current;
    const canvas = canvasRef.current;
    if (!el || !canvas) return;
    const g = game.current;
    const w = el.clientWidth;
    const h = el.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    canvas.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0);
    const portrait = h > w;
    g.w = w;
    g.h = h;
    g.ax = portrait ? w * 0.24 : w * 0.2;
    g.ay = portrait ? h * 0.7 : h * 0.66;
    g.region = portrait
      ? { x0: w * 0.5, x1: w * 0.86, y0: h * 0.2, y1: h * 0.48 }
      : { x0: w * 0.58, x1: w * 0.86, y0: h * 0.22, y1: h * 0.62 };
    const s = h / 800;
    g.g = 1100 * s;
    g.vmax = 1350 * Math.sqrt(s) * Math.max(1, w / h);
    g.maxPull = Math.min(140, Math.min(w, h) * 0.32);
    g.heart.size = Math.min(w, h) * 0.105 * diff.size;
    setLayout({ ax: g.ax, ay: g.ay, w, h });
  }, [diff.size]);

  const fire = useCallback(
    (vx: number, vy: number) => {
      const g = game.current;
      g.arrow = { x: g.ax, y: g.ay, vx, vy, flying: true, stuck: false, age: 0, ox: 0, oy: 0 };
      g.state = 'flying';
      setHasShot(true);
      setMessage(null);
      setMood('idle');
      sfx('bowRelease');
    },
    [sfx],
  );

  const magicAim = useCallback(() => {
    const g = game.current;
    if (g.state !== 'ready') return;
    g.heart.frozen = true;
    const dx = g.heart.x - g.ax;
    const dy = g.heart.y - g.ay;
    const T = Math.max(0.45, Math.hypot(dx, dy) / (g.vmax * 0.6));
    fire(dx / T, (dy - 0.5 * g.g * T * T) / T);
  }, [fire]);

  // Callbacks used by the animation loop (kept in a ref so the loop never restarts).
  callbacks.current.onMiss = () => {
    const g = game.current;
    g.misses += 1;
    g.heart.frozen = false;
    setMisses(g.misses);
    const msg = pickDifferent(cupid.failureMessages, g.lastMessage);
    g.lastMessage = msg;
    setMessage(msg);
    setMood(pickDifferent<CupidMood>(['embarrassed', 'confused', 'sad']));
    sfx('fail');
    after(2600, () => {
      setMood((m) => (m === 'celebrate' ? m : 'idle'));
    });
  };
  callbacks.current.onHitStart = () => {
    const g = game.current;
    const hx = g.heart.x;
    const hy = g.heart.y;
    setMessage(null);
    setMood('love');
    sfx('heartbeat');
    if (!reduced) setZoom({ scale: 1.22, ox: (hx / g.w) * 100, oy: (hy / g.h) * 100 });
    after(650, () => sfx('heartbeat'));
    after(reduced ? 300 : 1300, () => {
      g.heart.popped = true;
      g.timeScale = 1;
      g.arrow.stuck = false;
      g.arrow.flying = false;
      for (let i = 0; i < (reduced ? 40 : 220); i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 80 + Math.random() * 420;
        g.particles.push({
          x: hx,
          y: hy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 120,
          life: 1,
          decay: 0.35 + Math.random() * 0.5,
          size: 3 + Math.random() * 7,
          color: Math.random() > 0.4 ? '#FF4D88' : Math.random() > 0.5 ? '#FFD700' : '#ffc2d6',
          heart: Math.random() > 0.25,
        });
      }
      sfx('pop');
      sfx('impact');
      heartConfetti({ x: hx / g.w, y: hy / g.h, count: 110, spread: 140 });
      setZoom({ scale: 1, ox: 50, oy: 50 });
      setMood('celebrate');
    });
    after(reduced ? 1600 : 3600, () => {
      g.state = 'done';
      onHit();
    });
  };

  useEffect(() => {
    layoutGame();
    const g = game.current;
    g.heart.x = (g.region.x0 + g.region.x1) / 2;
    g.heart.y = (g.region.y0 + g.region.y1) / 2;
    window.addEventListener('resize', layoutGame);

    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    let raf = 0;
    let last = performance.now();

    const simulateFrom = (vx: number, vy: number, seconds: number) => {
      const pts: { x: number; y: number }[] = [];
      const steps = 14;
      for (let i = 1; i <= steps; i++) {
        const t = (i / steps) * seconds;
        pts.push({ x: g.ax + vx * t, y: g.ay + vy * t + 0.5 * g.g * t * t });
      }
      return pts;
    };

    const aimVelocity = () => {
      const dx = g.aim.sx - g.aim.cx;
      const dy = g.aim.sy - g.aim.cy;
      const len = Math.hypot(dx, dy);
      const power = Math.min(1, len / g.maxPull);
      const angle = Math.atan2(dy, dx);
      return { vx: Math.cos(angle) * power * g.vmax, vy: Math.sin(angle) * power * g.vmax, power, angle };
    };

    const drawArrow = (x: number, y: number, angle: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.strokeStyle = '#f5e2b8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-38, 0);
      ctx.lineTo(14, 0);
      ctx.stroke();
      ctx.fillStyle = '#FF4D88';
      ctx.shadowColor = '#FF4D88';
      ctx.shadowBlur = 8;
      ctx.save();
      ctx.translate(20, 0);
      ctx.rotate(-Math.PI / 2);
      traceHeart(ctx, 0, 0, 8);
      ctx.fill();
      ctx.restore();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffd1e0';
      ctx.beginPath();
      ctx.moveTo(-38, 0);
      ctx.lineTo(-46, -6);
      ctx.lineTo(-32, 0);
      ctx.lineTo(-46, 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const loop = (now: number) => {
      const realDt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const dt = realDt * g.timeScale;
      const { w, h } = g;
      ctx.clearRect(0, 0, w, h);

      // Heart movement — easier after misses.
      const easing = Math.max(0.3, 1 - g.misses * 0.16);
      const sizeBoost = Math.min(1.75, 1 + g.misses * 0.13);
      const heartSize = g.heart.size * sizeBoost;
      if (!g.heart.frozen && g.state !== 'hit' && !reduced) g.heart.t += dt * diff.speed * easing;
      if (g.state !== 'hit' && !g.heart.popped) {
        const cx = (g.region.x0 + g.region.x1) / 2;
        const cy = (g.region.y0 + g.region.y1) / 2;
        const ax = (g.region.x1 - g.region.x0) / 2 - heartSize * 0.5;
        const ay = (g.region.y1 - g.region.y0) / 2 - heartSize * 0.5;
        g.heart.x = cx + Math.max(0, ax) * Math.sin(g.heart.t * 0.9);
        g.heart.y = cy + Math.max(0, ay) * Math.sin(g.heart.t * 1.37 + 1.2);
      }

      // Arrow physics with sub-steps for reliable collision at speed.
      const arrow = g.arrow;
      if (arrow.flying && !arrow.stuck) {
        const sub = 5;
        for (let i = 0; i < sub; i++) {
          const sdt = dt / sub;
          arrow.vy += g.g * sdt;
          arrow.x += arrow.vx * sdt;
          arrow.y += arrow.vy * sdt;
          arrow.age += sdt;
          const ang = Math.atan2(arrow.vy, arrow.vx);
          const tipX = arrow.x + Math.cos(ang) * 22;
          const tipY = arrow.y + Math.sin(ang) * 22;
          if (g.state === 'flying' && !g.heart.popped && pointInHeart(tipX, tipY, g.heart.x, g.heart.y, heartSize)) {
            g.state = 'hit';
            arrow.stuck = true;
            arrow.ox = arrow.x - g.heart.x;
            arrow.oy = arrow.y - g.heart.y;
            g.timeScale = reduced ? 1 : 0.18;
            callbacks.current.onHitStart();
            break;
          }
        }
        if (Math.random() < 0.9) {
          g.particles.push({
            x: arrow.x,
            y: arrow.y,
            vx: (Math.random() - 0.5) * 30,
            vy: (Math.random() - 0.5) * 30,
            life: 1,
            decay: 1.6,
            size: 1.5 + Math.random() * 2.5,
            color: '#FFD700',
            heart: false,
          });
        }
        if (g.state === 'flying' && (arrow.x > w + 80 || arrow.x < -80 || arrow.y > h + 80 || arrow.age > 5)) {
          arrow.flying = false;
          g.state = 'ready';
          callbacks.current.onMiss();
        }
      }

      // Heart balloon
      if (!g.heart.popped) {
        const hx = g.heart.x;
        const hy = g.heart.y;
        if (g.state === 'hit') g.heart.glow = Math.min(1, g.heart.glow + realDt * 1.2);
        ctx.strokeStyle = 'rgba(255,244,224,0.45)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(hx, hy + heartSize * 0.95);
        for (let i = 1; i <= 8; i++) {
          ctx.lineTo(hx + Math.sin(now / 400 + i) * 4, hy + heartSize * 0.95 + i * 9);
        }
        ctx.stroke();
        ctx.save();
        const pulse = 1 + Math.sin(now / 300) * 0.03 + g.heart.glow * 0.12;
        ctx.shadowColor = g.heart.glow > 0 ? '#FFD700' : '#FF4D88';
        ctx.shadowBlur = 28 + g.heart.glow * 50;
        const grad = ctx.createRadialGradient(hx - heartSize * 0.3, hy - heartSize * 0.4, heartSize * 0.1, hx, hy, heartSize * 1.2);
        grad.addColorStop(0, g.heart.glow > 0.5 ? '#fff4e0' : '#ffb3cc');
        grad.addColorStop(0.45, '#FF4D88');
        grad.addColorStop(1, '#b3124f');
        ctx.fillStyle = grad;
        traceHeart(ctx, hx, hy, heartSize * pulse);
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.beginPath();
        ctx.ellipse(hx - heartSize * 0.42, hy - heartSize * 0.42, heartSize * 0.16, heartSize * 0.09, -0.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bow + nocked arrow
      const aiming = g.aim.active && g.state === 'ready';
      const av = aiming ? aimVelocity() : null;
      const bowAngle = av ? av.angle : -Math.PI / 5;
      const pull = av ? av.power * 26 : 0;
      ctx.save();
      ctx.translate(g.ax, g.ay);
      ctx.rotate(bowAngle);
      ctx.strokeStyle = '#FFD700';
      ctx.shadowColor = '#FFD700';
      ctx.shadowBlur = 12;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-6, -34);
      ctx.quadraticCurveTo(22, 0, -6, 34);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255,244,224,0.9)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-6, -34);
      ctx.lineTo(-6 - pull, 0);
      ctx.lineTo(-6, 34);
      ctx.stroke();
      ctx.restore();
      if (g.state === 'ready') {
        drawArrow(g.ax + Math.cos(bowAngle) * (16 - pull), g.ay + Math.sin(bowAngle) * (16 - pull), bowAngle);
      }

      // Trajectory preview
      if (av && av.power > 0.08) {
        const pts = simulateFrom(av.vx, av.vy, diff.preview);
        pts.forEach((p, i) => {
          ctx.globalAlpha = 0.65 * (1 - i / pts.length);
          ctx.fillStyle = '#FFF4E0';
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
      }

      // Flying / stuck arrow
      if (arrow.flying || arrow.stuck) {
        const x = arrow.stuck ? g.heart.x + arrow.ox : arrow.x;
        const y = arrow.stuck ? g.heart.y + arrow.oy : arrow.y;
        drawArrow(x, y, Math.atan2(arrow.vy, arrow.vx));
      }

      // Particles
      for (let i = g.particles.length - 1; i >= 0; i--) {
        const p = g.particles[i];
        p.vy += (p.heart ? 220 : 0) * dt;
        p.vx *= 0.99;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= p.decay * realDt;
        if (p.life <= 0) {
          g.particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        if (p.heart) {
          traceHeart(ctx, p.x, p.y, p.size);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', layoutGame);
    };
  }, [layoutGame, diff.preview, diff.speed, reduced]);

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const g = game.current;
    if (g.state !== 'ready' || g.aim.active) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* capture is best-effort */
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    g.aim = { active: true, sx: x, sy: y, cx: x, cy: y, pointerId: e.pointerId };
    setMood('aim');
    sfx('bowDraw');
  };
  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const g = game.current;
    if (!g.aim.active || e.pointerId !== g.aim.pointerId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    g.aim.cx = e.clientX - rect.left;
    g.aim.cy = e.clientY - rect.top;
  };
  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const g = game.current;
    if (!g.aim.active || e.pointerId !== g.aim.pointerId) return;
    g.aim.active = false;
    const dx = g.aim.sx - g.aim.cx;
    const dy = g.aim.sy - g.aim.cy;
    const len = Math.hypot(dx, dy);
    if (len < g.maxPull * 0.1 || g.state !== 'ready') {
      setMood('idle');
      return;
    }
    const power = Math.min(1, len / g.maxPull);
    const angle = Math.atan2(dy, dx);
    fire(Math.cos(angle) * power * g.vmax, Math.sin(angle) * power * g.vmax);
  };
  const onPointerCancel = () => {
    game.current.aim.active = false;
    setMood('idle');
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        if ((e.target as HTMLElement)?.tagName === 'BUTTON') return;
        e.preventDefault();
        magicAim();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [magicAim]);

  const cupidSize = Math.min(130, Math.max(96, layout.w * 0.28));

  return (
    <motion.div
      ref={containerRef}
      className="absolute inset-0 overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      <motion.div
        className="absolute inset-0"
        animate={{ scale: zoom.scale }}
        transition={{ duration: zoom.scale > 1 ? 1.2 : 0.8, ease: 'easeInOut' }}
        style={{ transformOrigin: `${zoom.ox}% ${zoom.oy}%` }}
      >
        {layout.w > 0 && (
          <div
            className="pointer-events-none absolute"
            style={{ left: layout.ax - cupidSize * 0.78, top: layout.ay - cupidSize * 0.62 }}
          >
            <Cupid mood={mood} size={cupidSize} />
          </div>
        )}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 touch-none"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
          role="application"
          aria-label="Cupid's archery game. Drag backward and release to shoot, or press Space for Cupid's magic aim."
        />
      </motion.div>

      <div
        className="pointer-events-none absolute inset-x-0 flex flex-col items-center px-6 text-center"
        style={{ top: 'max(env(safe-area-inset-top), 2.6rem)' }}
      >
        <AnimatePresence mode="wait">
          {message ? (
            <motion.p
              key={message}
              className="glass rounded-2xl px-5 py-3 font-serif text-xl italic text-ivory"
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6 }}
              role="status"
            >
              {message}
            </motion.p>
          ) : (
            <motion.div key="instructions" initial={{ opacity: 0 }} animate={{ opacity: hasShot ? 0.55 : 1 }} exit={{ opacity: 0 }}>
              <p className="font-serif text-xl text-ivory/90 sm:text-2xl">{cupid.instructions[0]}</p>
              <p className="mt-1 text-sm tracking-wide text-gold/80">{cupid.instructions[1]}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div
        className="absolute inset-x-0 flex flex-wrap items-center justify-center gap-3 px-16"
        style={{ bottom: 'max(env(safe-area-inset-bottom), 1rem)' }}
      >
        <motion.button
          type="button"
          onClick={magicAim}
          className={`btn-ghost text-xs ${misses >= 3 ? '!border-gold/60 !text-gold' : ''}`}
          animate={misses >= 3 ? { scale: [1, 1.06, 1] } : {}}
          transition={{ duration: 1.4, repeat: Infinity }}
        >
          <Sparkles size={14} aria-hidden="true" />
          {misses >= 3 ? 'Need help? Use Cupid’s magic aim' : 'Magic aim'}
        </motion.button>
        <SkipButton onSkip={onHit} delay={4} />
      </div>
    </motion.div>
  );
}
