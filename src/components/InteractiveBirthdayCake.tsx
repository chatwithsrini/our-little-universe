import { AnimatePresence, motion } from 'framer-motion';
import { Mic, MicOff, Wind } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAudio } from '../audio/AudioManager';
import { personalization } from '../config/personalization';
import { useTimers } from '../hooks/useTimers';
import { HEART_SVG_PATH } from '../lib/heart';

interface Props {
  onBlownOut: () => void;
}

type MicState = 'off' | 'requesting' | 'listening' | 'denied' | 'unsupported';

/**
 * A 3D-style pink cake. Candles go out with a tap — or, optionally, by
 * blowing into the microphone. Audio is analysed locally in real time and
 * never recorded or uploaded; the mic stream is stopped as soon as possible.
 */
export function InteractiveBirthdayCake({ onBlownOut }: Props) {
  const { birthday, gameplay } = personalization;
  const count = Math.max(1, Math.min(9, birthday.candleCount));
  const [lit, setLit] = useState<boolean[]>(() => Array(count).fill(true));
  const [mic, setMic] = useState<MicState>('off');
  const { sfx } = useAudio();
  const micRef = useRef<{ stream: MediaStream; ctx: AudioContext; raf: number; timeout: number } | null>(null);
  const finished = useRef(false);
  const mounted = useRef(false);
  const micPending = useRef(false);
  const { after } = useTimers();
  const [blowing, setBlowing] = useState(false);

  const stopMic = useCallback(() => {
    const m = micRef.current;
    if (!m) return;
    cancelAnimationFrame(m.raf);
    window.clearTimeout(m.timeout);
    m.stream.getTracks().forEach((t) => t.stop());
    void m.ctx.close().catch(() => {});
    micRef.current = null;
  }, []);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; stopMic(); };
  }, [stopMic]);

  const extinguish = useCallback(
    (howMany: number) => {
      setLit((prev) => {
        const next = [...prev];
        let n = howMany;
        for (let i = 0; i < next.length && n > 0; i++) {
          if (next[i]) {
            next[i] = false;
            n--;
          }
        }
        return next;
      });
      sfx('whoosh');
    },
    [sfx],
  );

  useEffect(() => {
    if (!finished.current && lit.every((l) => !l)) {
      finished.current = true;
      stopMic();
      setMic('off');
      after(650, onBlownOut);
    }
  }, [lit, onBlownOut, stopMic, after]);

  const startMic = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setMic('unsupported');
      return;
    }
    micPending.current = true;
    setMic('requesting');
    let stream: MediaStream | undefined;
    let ctx: AudioContext | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      if (finished.current || !mounted.current || !micPending.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      ctx = new AudioContext();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      source.connect(analyser);
      const data = new Uint8Array(analyser.fftSize);
      let blowMs = 0;
      let lastT = performance.now();
      const loop = (t: number) => {
        const dt = t - lastT;
        lastT = t;
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / data.length);
        if (rms > 0.12) blowMs += dt;
        else blowMs = Math.max(0, blowMs - dt * 0.5);
        if (blowMs > 280) {
          blowMs = 0;
          extinguish(Math.ceil(count / 3));
        }
        if (micRef.current) micRef.current.raf = requestAnimationFrame(loop);
      };
      const timeout = window.setTimeout(() => {
        stopMic();
        setMic('off');
      }, 25000);
      micRef.current = { stream, ctx, raf: requestAnimationFrame(loop), timeout };
      setMic('listening');
    } catch {
      stream?.getTracks().forEach(track => track.stop());
      void ctx?.close();
      if (mounted.current && micPending.current) setMic('denied');
    }
  };

  const allOut = lit.every((l) => !l);
  const candleXs = Array.from({ length: count }, (_, i) => 100 + (i - (count - 1) / 2) * (count > 6 ? 17 : 22));

  return (
    <div className="story-cake flex flex-col items-center gap-5">
      <svg viewBox="0 0 200 210" className="w-[min(74vw,36svh,330px)]" role="img" aria-label={allOut ? 'Birthday cake with candles blown out' : 'Birthday cake with lit candles'} style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id="cake-frost" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffd1e1" />
            <stop offset="100%" stopColor="#ff8fb4" />
          </linearGradient>
          <linearGradient id="cake-body" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#e86a98" />
            <stop offset="45%" stopColor="#ffa6c4" />
            <stop offset="100%" stopColor="#d4507f" />
          </linearGradient>
          <linearGradient id="cake-gold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#c99700" />
            <stop offset="50%" stopColor="#fff2a8" />
            <stop offset="100%" stopColor="#c99700" />
          </linearGradient>
          <radialGradient id="flame" cx="50%" cy="70%" r="60%">
            <stop offset="0%" stopColor="#fffbe0" />
            <stop offset="50%" stopColor="#ffd34d" />
            <stop offset="100%" stopColor="#ff7a1a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="candle-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(255,200,80,0.55)" />
            <stop offset="100%" stopColor="rgba(255,200,80,0)" />
          </radialGradient>
        </defs>

        <ellipse cx="100" cy="196" rx="92" ry="12" fill="rgba(0,0,0,0.45)" />
        {/* plate */}
        <ellipse cx="100" cy="190" rx="90" ry="12" fill="url(#cake-gold)" />
        {/* bottom tier */}
        <path d="M24 130 L24 182 Q100 200 176 182 L176 130z" fill="url(#cake-body)" />
        <ellipse cx="100" cy="130" rx="76" ry="14" fill="url(#cake-frost)" />
        <path d="M24 132 q8 16 14 2 q8 18 16 2 q8 16 16 2 q8 18 16 2 q8 16 16 2 q8 18 16 2 q8 16 16 2 q8 18 16 2 q6 12 10 -2" fill="#ffd1e1" />
        <path d="M24 168 Q100 186 176 168" stroke="url(#cake-gold)" strokeWidth="3" fill="none" />
        {[40, 70, 100, 130, 160].map((x) => (
          <circle key={x} cx={x} cy={176 + (x === 100 ? 4 : x === 70 || x === 130 ? 3 : 0)} r="2.6" fill="#FFD700" />
        ))}
        {[52, 100, 148].map((x) => (
          <path key={x} d={HEART_SVG_PATH} transform={`translate(${x - 7} 146) scale(0.14)`} fill="#b3124f" />
        ))}
        {/* top tier */}
        <path d="M48 84 L48 128 Q100 142 152 128 L152 84z" fill="url(#cake-body)" />
        <path d="M48 104 Q100 118 152 104 L152 112 Q100 126 48 112z" fill="#5a2a1a" opacity="0.85" />
        <ellipse cx="100" cy="84" rx="52" ry="11" fill="url(#cake-frost)" />
        <path d="M48 86 q6 12 11 1 q6 14 12 1 q6 12 12 1 q6 14 12 1 q6 12 12 1 q6 14 12 1 q6 12 12 1 q5 10 9 -1" fill="#ffd1e1" />
        <path d="M60 80 q10 -6 18 0 q10 -6 18 0 q10 -6 18 0 q10 -6 18 0" stroke="#5a2a1a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <circle cx="100" cy="80" r="5" fill="#d9203f" />
        <path d="M100 75 q3 -5 6 -5" stroke="#3a7d2c" strokeWidth="1.5" fill="none" />

        {/* candles */}
        {candleXs.map((x, i) => (
          <g key={i}>
            <rect x={x - 3.5} y="44" width="7" height="34" rx="2" fill={i % 2 ? '#fff4e0' : '#ffc2d6'} />
            <path d={`M${x - 3.5} 52 l7 -4 M${x - 3.5} 62 l7 -4 M${x - 3.5} 72 l7 -4`} stroke={i % 2 ? '#FF4D88' : '#FFD700'} strokeWidth="1.6" />
            <line x1={x} y1="44" x2={x} y2="39" stroke="#3a2a1a" strokeWidth="1.2" />
            <AnimatePresence>
              {lit[i] ? (
                <motion.g key="flame" exit={{ opacity: 0, scale: 0.2 }} transition={{ duration: 0.35 }} style={{ originX: `${x}px`, originY: '40px' }}>
                  <circle cx={x} cy="30" r="16" fill="url(#candle-glow)" />
                  <motion.path
                    d={`M${x} 18 Q${x + 6} 30 ${x} 40 Q${x - 6} 30 ${x} 18z`}
                    fill="url(#flame)"
                    animate={{ scaleY: [1, 1.15, 0.95, 1.08, 1], skewX: [0, 4, -3, 2, 0] }}
                    transition={{ duration: 0.9 + i * 0.07, repeat: Infinity }}
                    style={{ originX: `${x}px`, originY: '40px' }}
                  />
                </motion.g>
              ) : (
                <motion.path
                  key="smoke"
                  d={`M${x} 38 q-4 -8 0 -14 q4 -6 0 -14`}
                  stroke="rgba(230,230,240,0.6)"
                  strokeWidth="2"
                  fill="none"
                  initial={{ opacity: 0.8, y: 0 }}
                  animate={{ opacity: 0, y: -18 }}
                  transition={{ duration: 2 }}
                />
              )}
            </AnimatePresence>
          </g>
        ))}
      </svg>

      {!allOut && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            className="btn-glow !px-6"
            disabled={blowing}
            onClick={() => {
              micPending.current = false;
              setBlowing(true);
              stopMic();
              setMic('off');
              for (let i = 0; i < count; i++) after(i * 120, () => extinguish(1));
            }}
          >
            <Wind size={18} aria-hidden="true" /> Blow out the candles
          </button>
          {gameplay.enableMicrophone && mic !== 'unsupported' && (
            <button
              type="button"
              className="btn-ghost"
              onClick={() => (mic === 'listening' ? (stopMic(), setMic('off')) : void startMic())}
              disabled={blowing || mic === 'requesting'}
            >
              {mic === 'listening' ? <MicOff size={16} /> : <Mic size={16} />}
              {mic === 'listening' ? 'Stop listening' : mic === 'requesting' ? 'Asking…' : 'Blow into the mic'}
            </button>
          )}
        </div>
      )}
      <div className="min-h-6 text-center text-sm text-ivory/80" aria-live="polite">
        {mic === 'listening' && '🎤 Listening… blow gently at your screen (nothing is recorded)'}
        {mic === 'denied' && 'No worries — just tap “Blow out the candles” 💨'}
      </div>
    </div>
  );
}
