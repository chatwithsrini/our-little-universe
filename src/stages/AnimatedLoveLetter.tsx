import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useAudio, useSceneMusic } from '../audio/AudioManager';
import { GlowButton } from '../components/common/GlowButton';
import { SequencedText } from '../components/common/SequencedText';
import { personalization } from '../config/personalization';
import { useReducedMotion } from '../hooks/useMotionPrefs';
import { useTimers } from '../hooks/useTimers';
import { goldSparkles } from '../lib/confetti';
import { HEART_SVG_PATH } from '../lib/heart';

interface Props {
  onComplete: () => void;
}

type Phase = 'intro' | 'envelope' | 'opening' | 'letter';

export function AnimatedLoveLetter({ onComplete }: Props) {
  const { letter } = personalization;
  const [phase, setPhase] = useState<Phase>('intro');
  const { sfx, playVoiceover } = useAudio();
  const { after } = useTimers();
  const reduced = useReducedMotion();
  useSceneMusic('letter');

  const open = () => {
    if (phase !== 'envelope') return;
    setPhase('opening');
    sfx('seal');
    after(700, () => sfx('envelope'));
    after(1300, () => goldSparkles(0.5, 0.45));
    after(reduced ? 400 : 3000, () => {
      setPhase('letter');
      playVoiceover('letter');
    });
  };

  return (
    <div className="absolute inset-0">
      <FloatingPetals />
      <AnimatePresence mode="wait">
        {phase === 'intro' && (
          <motion.div key="intro" className="scene" exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
            <SequencedText
              lines={letter.introLines}
              startDelay={800}
              interval={2600}
              hold={1400}
              lineClassName="font-serif text-2xl italic text-ivory/90 sm:text-3xl max-w-md"
              onDone={() => setPhase('envelope')}
            />
          </motion.div>
        )}

        {(phase === 'envelope' || phase === 'opening') && (
          <motion.div key="env" className="scene gap-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }}>
            <Envelope opening={phase === 'opening'} onOpen={open} />
            {phase === 'envelope' && (
              <motion.p
                className="text-xs uppercase tracking-[0.3em] text-gold/80"
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 2.4, repeat: Infinity }}
              >
                Touch the envelope
              </motion.p>
            )}
          </motion.div>
        )}

        {phase === 'letter' && (
          <motion.div key="letter" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}>
            <LetterPaper onContinue={onComplete} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Envelope({ opening, onOpen }: { opening: boolean; onOpen: () => void }) {
  const { letter } = personalization;
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      aria-label="Open the envelope"
      className="relative block"
      style={{ width: 'min(84vw, 360px)', aspectRatio: '1.45', perspective: 900 }}
      animate={opening ? { scale: 1.12, y: 30 } : { y: [0, -10, 0], rotate: [-1.5, 1.5, -1.5] }}
      transition={opening ? { duration: 1.2, ease: 'easeInOut' } : { duration: 5, repeat: Infinity, ease: 'easeInOut' }}
    >
      {/* letter peeking out */}
      <motion.div
        className="absolute inset-x-[7%] top-[8%] h-[84%] rounded-md bg-[#fffaf0] shadow-md"
        initial={{ y: 0 }}
        animate={opening ? { y: '-62%' } : { y: 0 }}
        transition={{ delay: 1.4, duration: 1.3, ease: 'easeOut' }}
        style={{ zIndex: opening ? 3 : 1 }}
      >
        <div className="space-y-2 p-4 pt-5">
          {[90, 75, 85, 60].map((w, i) => (
            <div key={i} className="h-1.5 rounded bg-[#d9c6a5]" style={{ width: `${w}%` }} />
          ))}
        </div>
      </motion.div>

      {/* body */}
      <div
        className="absolute inset-0 rounded-xl"
        style={{
          zIndex: 2,
          background: 'linear-gradient(160deg, #fff7e6 0%, #f3e3c3 100%)',
          boxShadow: '0 25px 60px rgba(0,0,0,0.55), 0 0 0 2px rgba(255,215,0,0.6), inset 0 0 0 6px rgba(255,215,0,0.15)',
          clipPath: 'polygon(0 0, 50% 52%, 100% 0, 100% 100%, 0 100%)',
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-[10%] z-[4] flex flex-col items-center gap-0.5 px-4">
        <p className="font-script text-[1.65rem] leading-none text-[#7a1f3d]">{letter.envelopeTo}</p>
        <p className="font-serif text-[0.8rem] italic text-[#7a5a3a]">{letter.envelopeFrom}</p>
      </div>

      {/* flap */}
      <motion.div
        className="absolute inset-x-0 top-0 h-[56%] origin-top"
        style={{
          zIndex: opening ? 0 : 5,
          background: 'linear-gradient(180deg, #f6e8cc 0%, #ead5ad 100%)',
          clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
          filter: 'drop-shadow(0 4px 4px rgba(0,0,0,0.2))',
          transformStyle: 'preserve-3d',
        }}
        animate={opening ? { rotateX: 180 } : { rotateX: 0 }}
        transition={{ delay: 0.6, duration: 0.9, ease: 'easeInOut' }}
      />

      {/* wax seal */}
      <div className="absolute left-1/2 top-[56%] z-[6] -translate-x-1/2 -translate-y-1/2">
        {[-1, 1].map((side) => (
          <motion.svg
            key={side}
            viewBox="0 0 100 100"
            className="absolute h-16 w-16 -translate-x-1/2 -translate-y-1/2"
            style={{ clipPath: side < 0 ? 'inset(0 50% 0 0)' : 'inset(0 0 0 50%)', filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.4))' }}
            animate={opening ? { x: side * 40, y: 120, rotate: side * 50, opacity: 0 } : { x: 0, y: 0, rotate: 0, opacity: 1 }}
            transition={{ duration: 0.9, ease: 'easeIn' }}
            aria-hidden="true"
          >
            <circle cx="50" cy="50" r="44" fill="#a3122f" />
            <circle cx="50" cy="50" r="36" fill="none" stroke="#7d0c23" strokeWidth="3" />
            <path d={HEART_SVG_PATH} transform="translate(26 27) scale(0.48)" fill="#d4334f" />
          </motion.svg>
        ))}
      </div>
    </motion.button>
  );
}

function LetterPaper({ onContinue }: { onContinue: () => void }) {
  const { letter } = personalization;
  const reduced = useReducedMotion();
  const full = useMemo(() => letter.body.trim(), [letter.body]);
  const [count, setCount] = useState(reduced ? full.length : 0);
  const [unfolded, setUnfolded] = useState(reduced);
  const scrollRef = useRef<HTMLDivElement>(null);
  const done = count >= full.length;

  useEffect(() => {
    if (!unfolded || done) return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const tick = (t: number) => {
      acc += ((t - last) / 1000) * letter.typewriterCharsPerSecond;
      last = t;
      if (acc >= 1) {
        const n = Math.floor(acc);
        acc -= n;
        setCount((c) => Math.min(full.length, c + n));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [unfolded, done, full.length, letter.typewriterCharsPerSecond]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || done) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 140;
    if (nearBottom) el.scrollTop = el.scrollHeight;
  }, [count, done]);

  const paragraphs = full.slice(0, count).split(/\n\s*\n/);

  return (
    <div className="scene !justify-start !pb-[max(env(safe-area-inset-bottom),1rem)]">
      <motion.div
        className="relative flex max-h-full w-full max-w-[620px] flex-col overflow-hidden rounded-lg"
        style={{
          background: 'linear-gradient(180deg, #fffaf0 0%, #fbf0dc 100%)',
          boxShadow: '0 30px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,215,0,0.4)',
          transformOrigin: 'top center',
        }}
        initial={reduced ? false : { scaleY: 0.18, opacity: 0.6 }}
        animate={{ scaleY: 1, opacity: 1 }}
        transition={{ duration: 1.3, ease: [0.2, 0.8, 0.2, 1] }}
        onAnimationComplete={() => setUnfolded(true)}
      >
        <div className="pointer-events-none absolute inset-x-0 top-1/3 h-px bg-[#e4d3b4]" />
        <div className="pointer-events-none absolute inset-x-0 top-2/3 h-px bg-[#e4d3b4]" />
        <div ref={scrollRef} className="relative overflow-y-auto overscroll-contain px-6 py-7 text-left sm:px-10" style={{ WebkitOverflowScrolling: 'touch' }}>
          <div aria-hidden={!done} className="select-text">
            {paragraphs.map((p, i) => (
              <p
                key={i}
                className={
                  i === 0
                    ? 'mb-4 font-script text-4xl text-[#8a1f45]'
                    : 'mb-3.5 font-serif text-[1.22rem] leading-relaxed text-[#3b2418]'
                }
              >
                {p}
                {i === paragraphs.length - 1 && !done && <span className="ml-0.5 inline-block h-5 w-[2px] translate-y-1 animate-pulse bg-[#8a1f45]" />}
              </p>
            ))}
          </div>
          {/* Full text for screen readers immediately */}
          <div className="sr-only">{full}</div>

          {done && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
              <p className="mt-6 font-serif text-[1.22rem] italic text-[#3b2418]">{letter.signatureLead}</p>
              <p className="font-script text-5xl text-[#8a1f45]">{letter.signature}</p>
              <div className="mt-6 space-y-1 border-t border-[#e4d3b4] pt-4">
                {letter.postscript.map((ps, i) => (
                  <motion.p
                    key={ps}
                    className="font-serif text-[1.08rem] italic text-[#5a3a28]"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1 + i * 1.4 }}
                  >
                    {ps}
                  </motion.p>
                ))}
              </div>
              <div className="mt-8 flex justify-center pb-2">
                <GlowButton onClick={onContinue} delay={1 + letter.postscript.length * 1.4 + 0.6}>
                  {letter.button}
                </GlowButton>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
      {!done && unfolded && (
        <button type="button" className="btn-ghost mt-3 shrink-0 text-xs" onClick={() => setCount(full.length)}>
          Show the whole letter
        </button>
      )}
    </div>
  );
}

function FloatingPetals() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <span
          key={i}
          className="absolute top-0 block h-3 w-2.5 rounded-[60%_10%_60%_10%] bg-gradient-to-br from-love to-[#9e0f45] opacity-0 motion-reduce:hidden"
          style={{ left: `${(i * 29 + 7) % 100}%`, animation: `petal-fall ${14 + (i % 4) * 3}s linear ${i * 1.8}s infinite` }}
        />
      ))}
    </div>
  );
}
