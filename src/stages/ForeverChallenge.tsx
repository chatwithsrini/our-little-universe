import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useAudio } from '../audio/AudioManager';
import { CoupleHug } from '../components/characters/Couple';
import { Cupid, type CupidMood } from '../components/characters/Cupid';
import { Fireworks } from '../components/common/Fireworks';
import { SequencedText } from '../components/common/SequencedText';
import { personalization } from '../config/personalization';
import { useReducedMotion } from '../hooks/useMotionPrefs';
import { useTimers } from '../hooks/useTimers';
import { celebrationConfetti, heartConfetti } from '../lib/confetti';
import { inflate, pickEscapePosition, type Rect } from '../lib/escape';
import { activateYes, initialYesChallenge, type YesChallengeState } from '../lib/forever';
import { HEART_SVG_PATH } from '../lib/heart';
import { pickDifferent } from '../lib/random';
import { useStage } from '../state/StageManager';

interface Props {
  onComplete: () => void;
}

type Phase = 'intro' | 'question' | 'no' | 'final' | 'celebration' | 'transition';

const ESCAPE_MOODS: { mood: CupidMood; holding: 'heart' | 'plate' }[] = [
  { mood: 'mischief', holding: 'heart' },
  { mood: 'confused', holding: 'heart' },
  { mood: 'happy', holding: 'plate' },
  { mood: 'mischief', holding: 'heart' },
  { mood: 'love', holding: 'heart' },
];

export function ForeverChallenge({ onComplete }: Props) {
  const { forever, gameplay } = personalization;
  const escapeCount = Math.max(0, gameplay.yesEscapeCount);
  const { sfx, playMusic } = useAudio();
  const { setForeverAnswer } = useStage();
  const { after } = useTimers();
  const reduced = useReducedMotion();

  const [phase, setPhase] = useState<Phase>('intro');
  const [challenge, setChallenge] = useState<YesChallengeState>(initialYesChallenge);
  const challengeRef = useRef(challenge);
  const [message, setMessage] = useState<string | null>(null);
  const [cupid, setCupid] = useState<{ mood: CupidMood; holding: 'heart' | 'plate' }>({ mood: 'idle', holding: 'heart' });
  const [noReaction, setNoReaction] = useState<string | null>(null);
  const lastNo = useRef<string | undefined>(undefined);

  useEffect(() => {
    playMusic('suspense');
  }, [playMusic]);

  // ── YES button movement ──
  const arenaRef = useRef<HTMLDivElement>(null);
  const questionRef = useRef<HTMLDivElement>(null);
  const noRef = useRef<HTMLButtonElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const yesRef = useRef<HTMLButtonElement>(null);
  const compact = () => window.innerWidth < 360 || window.innerHeight < 680;
  const [smallArena, setSmallArena] = useState(compact);
  const stationary = reduced || smallArena;
  const [yesPos, setYesPos] = useState<{ x: number; y: number } | null>(null);
  const [bounce, setBounce] = useState(0);
  const [trail, setTrail] = useState<{ from: { x: number; y: number }; to: { x: number; y: number }; id: number } | null>(null);
  const lockUntil = useRef(0);

  const relRect = (el: Element | null): Rect | null => {
    const arena = arenaRef.current;
    if (!el || !arena) return null;
    const a = arena.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: r.left - a.left, y: r.top - a.top, width: r.width, height: r.height };
  };

  const placeAtSlot = useCallback(() => {
    const slot = relRect(slotRef.current);
    if (slot) setYesPos({ x: slot.x, y: slot.y });
  }, []);

  useLayoutEffect(() => {
    if (phase !== 'question') return;
    setSmallArena(compact());
    placeAtSlot();
    const onResize = () => {
      setSmallArena(compact());
      if (challengeRef.current.attempts === 0 || reduced || compact()) {
        placeAtSlot();
        return;
      }
      const arena = arenaRef.current;
      const yes = yesRef.current;
      if (!arena || !yes) return;
      setYesPos((p) =>
        p
          ? {
              x: Math.min(Math.max(12, p.x), arena.clientWidth - yes.offsetWidth - 12),
              y: Math.min(Math.max(48, p.y), arena.clientHeight - yes.offsetHeight - 12),
            }
          : p,
      );
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [phase, placeAtSlot, reduced]);

  const moveYes = () => {
    const arena = arenaRef.current;
    const yes = yesRef.current;
    if (!arena || !yes || !yesPos) return yesPos;
    const w = arena.clientWidth;
    const h = arena.clientHeight;
    const obstacles = [relRect(noRef.current), relRect(questionRef.current)]
      .filter((r): r is Rect => r !== null)
      .map((r) => inflate(r, 14));
    if (stationary) return yesPos;
    const next = pickEscapePosition({
      bounds: { x: 0, y: 44, width: w, height: h - 44 },
      size: { width: yes.offsetWidth, height: yes.offsetHeight },
      obstacles,
      current: yesPos,
      minDistance: Math.min(w, h) * 0.28,
    });
    setYesPos(next);
    return next;
  };

  const onYes = () => {
    const now = performance.now();
    if (now < lockUntil.current) return;
    lockUntil.current = now + 480;

    const { state, result } = activateYes(challengeRef.current, escapeCount);
    challengeRef.current = state;
    setChallenge(state);

    if (result === 'escaped' || result === 'became-final') {
      const i = state.attempts - 1;
      const from = yesPos;
      const to = moveYes();
      setMessage(forever.yesEscapeMessages[i] ?? forever.yesEscapeMessages[forever.yesEscapeMessages.length - 1] ?? null);
      setCupid(ESCAPE_MOODS[Math.min(i, ESCAPE_MOODS.length - 1)]);
      if (i === 3) {
        setBounce((b) => b + 1);
        sfx('boing');
      } else {
        sfx('whoosh');
      }
      if (result === 'became-final') {
        sfx('sparkle');
        if (from && to) setTrail({ from, to, id: Date.now() });
        after(2200, () => {
          setPhase('final');
          playMusic('romantic');
        });
      }
    } else if (result === 'accepted') {
      accept();
    }
  };

  const accept = () => {
    setForeverAnswer('yes');
    setPhase('celebration');
  };

  const onNo = () => {
    const now = performance.now();
    if (now < lockUntil.current || challengeRef.current.phase === 'final') return;
    lockUntil.current = now + 600;
    const msg = pickDifferent(forever.noReactions, lastNo.current);
    lastNo.current = msg;
    setNoReaction(msg);
    setPhase('no');
    sfx('recordScratch');
  };

  const declineAndContinue = () => {
    setForeverAnswer('declined');
    setPhase('transition');
  };

  // Zero escapes configured: go straight to the final question.
  useEffect(() => {
    if (phase === 'question' && escapeCount === 0 && challengeRef.current.phase === 'escaping') {
      const s: YesChallengeState = { attempts: 0, phase: 'final' };
      challengeRef.current = s;
      setChallenge(s);
      setPhase('final');
      playMusic('romantic');
    }
  }, [phase, escapeCount, playMusic]);

  const yesButton = (
    <motion.button
      ref={yesRef}
      type="button"
      onClick={onYes}
      disabled={phase !== 'question' || challenge.phase === 'final'}
      className={`btn-glow h-14 w-[min(36vw,144px)] !p-0 text-lg disabled:cursor-default ${stationary ? '' : 'absolute left-0 top-0 z-20'}`}
      initial={false}
      animate={{ x: stationary ? 0 : yesPos?.x, y: stationary ? 0 : yesPos?.y, opacity: phase === 'no' ? 0.4 : 1 }}
      transition={
        reduced
          ? { duration: 0 }
          : challenge.attempts === escapeCount
            ? { type: 'spring', stiffness: 70, damping: 8, mass: 0.85 }
            : { type: 'spring', stiffness: 170, damping: 16 }
      }
      aria-label={`${forever.yesLabel} ${challenge.attempts ? `(${challenge.attempts} of ${escapeCount}, try again)` : ''}`}
    >
      <motion.span
        key={bounce}
        className="flex h-full w-full items-center justify-center"
        animate={bounce && !reduced ? { scale: [1, 1.35, 0.82, 1.16, 0.96, 1], rotate: [0, -12, 10, -6, 3, 0], y: [0, -16, 0, -8, 0] } : {}}
        transition={{ duration: 0.9, ease: 'easeOut' }}
      >
        {forever.yesLabel}
      </motion.span>
    </motion.button>
  );

  return (
    <div ref={arenaRef} className="absolute inset-0 overflow-hidden">
      <AnimatePresence mode="wait">
        {phase === 'intro' && (
          <motion.div key="intro" className="scene" exit={{ opacity: 0 }} transition={{ duration: .2 }}>
            <SequencedText
              lines={forever.introLines}
              continueLabel="See the question"
              mode="replace"
              startDelay={900}
              interval={2100}
              hold={1300}
              lineClassName={(i) =>
                i === forever.introLines.length - 1
                  ? 'font-display text-2xl tracking-wider text-glow-gold sm:text-3xl px-4'
                  : 'font-serif text-2xl italic text-ivory/85 sm:text-3xl px-4'
              }
              onDone={() => {
                sfx('heartbeat');
                after(700, () => sfx('heartbeat'));
                setPhase('question');
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {(phase === 'question' || phase === 'no') && (
        <motion.div
          key="question"
          className="scene forever-question gap-4" inert={phase === 'no'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, scale: 1, filter: phase === 'no' ? 'grayscale(0.7) blur(2px)' : 'grayscale(0) blur(0px)' }}
          transition={{ duration: .24, ease: 'easeOut' }}
        >
          <div ref={questionRef} className="flex flex-col items-center gap-3">
            <motion.div
              key={`${cupid.mood}-${cupid.holding}-${challenge.attempts}`}
              animate={
                reduced
                  ? undefined
                  : cupid.holding === 'plate'
                    ? { rotate: [0, -10, 9, -6, 0], y: [0, -10, 0] }
                    : cupid.mood === 'mischief'
                      ? { rotate: [0, -6, 4, 0], scale: [1, 1.06, 1] }
                      : { rotate: 0, scale: 1 }
              }
              transition={{ duration: cupid.holding === 'plate' ? 0.9 : 0.6 }}
            >
              <Cupid mood={cupid.mood} holding={cupid.holding} size={118} />
            </motion.div>
            <h2 className="max-w-xl font-serif text-[1.65rem] font-semibold leading-snug text-ivory sm:text-4xl">“{forever.question}”</h2>
            <p className="max-w-md text-sm italic text-ivory/60">{forever.subtitle}</p>
            <div className="flex min-h-16 items-center px-4 text-center" aria-live="polite">
              <AnimatePresence mode="wait">
                {message && (
                  <motion.p
                    key={message}
                    className="font-serif text-xl italic text-glow-pink"
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6 }}
                  >
                    {message}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>

          <p className="min-h-5 text-sm text-gold" role="status">
            {challenge.attempts > 0 && (
              challenge.phase === 'final' ? 'One last question…' : `Tap YES again · ${challenge.attempts} of ${escapeCount}`
            )}
          </p>
          <div className="flex items-center justify-center gap-3">
            <div ref={slotRef} className="h-14 w-[min(36vw,144px)]">{stationary && yesButton}</div>
            <motion.button
              ref={noRef}
              type="button"
              onClick={onNo}
              className="h-14 w-[min(36vw,144px)] rounded-full border border-ivory/25 bg-ivory/5 text-lg font-medium text-ivory/90 backdrop-blur"
              whileTap={{ scale: 0.95 }}
            >
              {forever.noLabel}
            </motion.button>
          </div>
        </motion.div>
      )}

      {(phase === 'question' || phase === 'no') && !stationary && yesPos && yesButton}

      {trail && !reduced && <SparkleTrail key={trail.id} from={trail.from} to={trail.to} />}

      <AnimatePresence>
        {phase === 'no' && noReaction && (
          <NoReaction
            message={noReaction}
            onTryAgain={() => {
              setPhase('question');
              setNoReaction(null);
            }}
            onContinue={declineAndContinue}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phase === 'final' && <FinalQuestion onYes={onYes} onContinueWithout={declineAndContinue} />}
      </AnimatePresence>

      {phase === 'celebration' && <Celebration onDone={() => setPhase('transition')} />}

      <AnimatePresence>
        {phase === 'transition' && (
          <motion.div key="transition" className="scene z-30 bg-midnight/80" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.5 }}>
            <SequencedText
              lines={forever.transitionLines}
              continueLabel="Continue"
              startDelay={900}
              interval={2400}
              hold={1800}
              lineClassName={(i) => (i === 0 ? 'font-script text-5xl text-glow-pink' : 'font-serif text-2xl italic text-ivory/90 max-w-md')}
              onDone={onComplete}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SparkleTrail({ from, to }: { from: { x: number; y: number }; to: { x: number; y: number } }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-10" aria-hidden="true">
      {Array.from({ length: 18 }, (_, i) => {
        const k = i / 17;
        const left = from.x + 72 + (to.x - from.x) * k;
        const top = from.y + 28 + (to.y - from.y) * k;
        return i % 3 === 0 ? (
          <motion.svg
            key={i}
            viewBox="0 0 100 100"
            className="absolute h-4 w-4"
            style={{ left, top }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0, 1, 0], scale: [0, 1.3, 0], rotate: [0, 20] }}
            transition={{ delay: k * 0.4, duration: 1.2 }}
          >
            <path d={HEART_SVG_PATH} fill={i % 2 ? '#FFD700' : '#FF4D88'} />
          </motion.svg>
        ) : (
          <motion.span
            key={i}
            className="absolute h-2 w-2 rounded-full bg-gold"
            style={{ left, top, boxShadow: '0 0 12px #FFD700, 0 0 18px #FF4D88' }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0, 1, 0], scale: [0, 1.6, 0] }}
            transition={{ delay: k * 0.4, duration: 1.15 }}
          />
        );
      })}
    </div>
  );
}

function NoReaction({ message, onTryAgain, onContinue }: { message: string; onTryAgain: () => void; onContinue: () => void }) {
  const { forever } = personalization;
  const [mood, setMood] = useState<CupidMood>('shocked');
  const { after } = useTimers();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const box = dialog.current!;
    box.showModal();
    after(1100, () => setMood('cry'));
    return () => box.close();
  }, [after]);
  return (
    <dialog ref={dialog} onCancel={onTryAgain} aria-label="Cupid's reaction" className="reaction-dialog">
    <motion.div
      className="scene gap-5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <motion.svg
        viewBox="0 0 100 160"
        className="pointer-events-none absolute left-[12%] top-[10%] h-40 w-24 sm:left-[25%]"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.85, 0.2, 0.6, 0] }}
        transition={{ duration: 1.2, delay: 0.5 }}
        aria-hidden="true"
      >
        <path d="M60 0 L30 70 L52 70 L28 160 L80 55 L56 55 L76 0z" fill="#FFD700" style={{ filter: 'drop-shadow(0 0 12px #FFD700)' }} />
      </motion.svg>
      <motion.div initial={{ scale: 1 }} animate={{ scale: mood === 'cry' ? 1.35 : 1.1 }} transition={{ duration: 0.8 }}>
        <Cupid mood={mood} holding="heart" size={140} float={false} />
      </motion.div>
      <motion.p
        className="max-w-sm font-display text-2xl font-bold leading-snug text-glow-gold"
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: .1, type: 'spring', stiffness: 220, damping: 12 }}
      >
        {message}
      </motion.p>
        <motion.div className="flex flex-col items-center gap-3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <button type="button" className="btn-glow" onClick={onTryAgain} autoFocus>
            {forever.tryAgainLabel}
          </button>
          <button type="button" className="btn-ghost text-xs" onClick={onContinue}>
            {forever.skipToCelebrationLabel} →
          </button>
        </motion.div>
    </motion.div>
    </dialog>
  );
}

function FinalQuestion({ onYes, onContinueWithout }: { onYes: () => void; onContinueWithout: () => void }) {
  const { forever } = personalization;
  const [ready, setReady] = useState(false);
  return (
    <motion.div className="scene z-20 gap-7" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1 }}>
      <Cupid mood="love" holding="heart" size={110} />
      <SequencedText
        lines={forever.finalLines}
        startDelay={500}
        interval={1900}
        hold={600}
        lineClassName={(i) =>
          i === forever.finalLines.length - 1 ? 'font-serif text-2xl font-semibold text-ivory max-w-md sm:text-3xl' : 'font-script text-4xl text-glow-pink'
        }
        onDone={() => setReady(true)}
      />
      <div className="relative flex h-40 flex-col items-center justify-start gap-4">
        {ready && (
          <>
            <div className="relative">
              {Array.from({ length: 8 }, (_, i) => (
                <motion.svg
                  key={i}
                  viewBox="0 0 100 100"
                  className="pointer-events-none absolute h-5 w-5"
                  style={{ left: `${10 + ((i * 37) % 80)}%`, top: '50%' }}
                  animate={{ y: [-10, -70], opacity: [0, 1, 0], x: [(i % 2 ? -1 : 1) * 6, (i % 2 ? 1 : -1) * 10] }}
                  transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.3 }}
                  aria-hidden="true"
                >
                  <path d={HEART_SVG_PATH} fill={i % 2 ? '#FFD700' : '#FF4D88'} />
                </motion.svg>
              ))}
              <motion.button
                type="button"
                onClick={onYes}
                className="btn-glow !min-h-16 !px-8 text-lg font-semibold sm:text-xl"
                style={{ border: '2px solid #FFD700', boxShadow: '0 0 30px rgba(255,77,136,0.7), 0 0 60px rgba(255,215,0,0.45)' }}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: .28 }}
                autoFocus
              >
                {forever.finalYesLabel}
              </motion.button>
            </div>
            <button type="button" className="text-sm text-ivory/85 underline underline-offset-4" onClick={onContinueWithout}>
              {forever.continueWithoutLabel}
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
}

function Celebration({ onDone }: { onDone: () => void }) {
  const { forever } = personalization;
  const { sfx, playMusic } = useAudio();
  const { after } = useTimers();
  const reduced = useReducedMotion();
  const [step, setStep] = useState<'freeze' | 'boom' | 'party'>('freeze');
  const [fireworks, setFireworks] = useState(false);
  const [linesDone, setLinesDone] = useState(false);

  useEffect(() => {
    after(500, () => {
      setStep('boom');
      sfx('heartbeat');
      after(500, () => sfx('heartbeat'));
    });
    after(1400, () => {
      sfx('impact');
      heartConfetti({ y: 0.45, count: 160, spread: 180, scalar: 1.8 });
      celebrationConfetti();
      setFireworks(true);
      playMusic('romantic');
      setStep('party');
    });
  }, [after, sfx, playMusic]);

  useEffect(() => {
    if (!linesDone) return;
    after(2200, () => setFireworks(false));
    after(4200, onDone);
  }, [linesDone, after, onDone]);

  return (
    <div className="absolute inset-0 z-20">
      <motion.div
        className="absolute inset-0 bg-ivory"
        initial={{ opacity: 0 }}
        animate={{ opacity: step === 'freeze' ? 0.12 : 0 }}
        transition={{ duration: 0.25 }}
      />
      <Fireworks active={fireworks} heartShaped rate={1.6} />
      {step !== 'freeze' && (
        <motion.svg
          viewBox="0 0 100 100"
          className="pointer-events-none absolute left-1/2 top-[42%] h-40 w-40 -translate-x-1/2 -translate-y-1/2"
          initial={{ scale: 0.2, opacity: 1 }}
          animate={{ scale: reduced ? 1 : 9, opacity: 0 }}
          transition={{ duration: 2.4, ease: 'easeOut' }}
          style={{ filter: 'drop-shadow(0 0 30px #FF4D88)' }}
          aria-hidden="true"
        >
          <path d={HEART_SVG_PATH} fill="#FF4D88" />
        </motion.svg>
      )}
      {step === 'party' && (
        <>
          {!reduced && (
            <motion.div
              className="pointer-events-none absolute top-[12%]"
              initial={{ x: '-30vw', y: 0, rotate: -10 }}
              animate={{ x: '120vw', y: [0, -40, 20, -10], rotate: [-10, 8, -6, 4] }}
              transition={{ duration: 3.6, ease: 'easeInOut' }}
              aria-hidden="true"
            >
              <Cupid mood="celebrate" size={96} float={false} />
            </motion.div>
          )}
          <div className="scene gap-6">
            <div className="mt-[18vh]">
              <CoupleHug hug />
            </div>
            <SequencedText
              lines={forever.celebrationLines}
              startDelay={1600}
              interval={2400}
              hold={1200}
              lineClassName={(i) => (i === 0 ? 'font-display text-3xl font-bold text-glow-gold sm:text-4xl' : 'font-script text-4xl text-glow-pink sm:text-5xl')}
              onDone={() => setLinesDone(true)}
            />
          </div>
        </>
      )}
    </div>
  );
}
