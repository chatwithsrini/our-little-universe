import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAudio, useSceneMusic } from '../audio/AudioManager';
import { CinemaCoupleSilhouette } from '../components/characters/Couple';
import { CinemaTicket } from '../components/CinemaTicket';
import { GlowButton } from '../components/common/GlowButton';
import { SequencedText } from '../components/common/SequencedText';
import { SkipButton } from '../components/common/SkipButton';
import { RomanticMoviePlayer } from '../components/RomanticMoviePlayer';
import { personalization } from '../config/personalization';
import { useTimers } from '../hooks/useTimers';

interface Props {
  onComplete: () => void;
}

type Phase = 'entrance' | 'countdown' | 'intro' | 'movie' | 'dark' | 'after';

/** The private premiere: entrance → 3·2·1 → studio logo → movie → afterglow. */
export function CinemaEntrance({ onComplete }: Props) {
  const { cinema } = personalization;
  const [phase, setPhase] = useState<Phase>('entrance');
  const [entranceDone, setEntranceDone] = useState(false);
  const [afterDone, setAfterDone] = useState(false);
  const { pauseForVideo, resumeAfterVideo, sfx } = useAudio();
  const { after } = useTimers();
  const videoMode = useRef(false);
  useSceneMusic('cinema');

  useEffect(() => () => resumeAfterVideo(), [resumeAfterVideo]);

  const dimmed = phase !== 'entrance';
  const goIntro = useCallback(() => setPhase('intro'), []);
  const goMovie = useCallback(() => setPhase('movie'), []);

  const onMovieEnded = useCallback(() => {
    if (videoMode.current) resumeAfterVideo();
    setPhase('dark');
    after(2000, () => setPhase('after'));
  }, [after, resumeAfterVideo]);

  const onVideoMode = useCallback(
    (playing: boolean) => {
      videoMode.current = playing;
      if (playing) pauseForVideo();
    },
    [pauseForVideo],
  );

  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Theatre */}
      <motion.div className="absolute inset-0" animate={{ opacity: dimmed ? 0.25 : 1 }} transition={{ duration: 2.4 }} aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0d0614] via-burgundy to-midnight" />
        {[18, 50, 82].map((x, i) => (
          <motion.div
            key={x}
            className="absolute top-0 h-[70%] w-40 -translate-x-1/2 origin-top"
            style={{
              left: `${x}%`,
              background: 'linear-gradient(to bottom, rgba(255,215,0,0.22), rgba(255,215,0,0))',
              clipPath: 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)',
              filter: 'blur(6px)',
            }}
            animate={{ rotate: [(i - 1) * 6, (i - 1) * 6 + 4, (i - 1) * 6] }}
            transition={{ duration: 7 + i, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
        <div className="absolute inset-x-0 bottom-0 h-[26%]">
          {[0, 1, 2].map((row) => (
            <div key={row} className="absolute inset-x-0 flex justify-center gap-1.5" style={{ bottom: `${row * 30}%`, opacity: 1 - row * 0.25 }}>
              {Array.from({ length: 9 + row * 2 }, (_, k) => (
                <div key={k} className="h-10 w-9 rounded-t-xl bg-gradient-to-b from-[#5a1028] to-[#22040e] shadow-[inset_0_2px_0_rgba(255,255,255,0.08)] sm:w-12" />
              ))}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Velvet curtains framing the portrait screen on wider displays */}
      {(['left', 'right'] as const).map((side) => (
        <motion.div
          key={side}
          className={`pointer-events-none absolute inset-y-0 hidden w-[16vw] sm:block ${side === 'left' ? 'left-0' : 'right-0'}`}
          style={{
            background: 'repeating-linear-gradient(90deg, #4a0b1e 0 18px, #2a0410 18px 30px, #5c1026 30px 44px)',
            maskImage: `linear-gradient(to ${side === 'left' ? 'right' : 'left'}, #000 55%, transparent)`,
            WebkitMaskImage: `linear-gradient(to ${side === 'left' ? 'right' : 'left'}, #000 55%, transparent)`,
          }}
          animate={{ opacity: dimmed ? 0.35 : 0.8 }}
          transition={{ duration: 2.4 }}
          aria-hidden="true"
        />
      ))}

      {phase !== 'movie' && phase !== 'dark' && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[2%] mx-auto h-20 w-48 opacity-90" aria-hidden="true">
          <CinemaCoupleSilhouette />
        </div>
      )}

      {/* Entrance: the ticket and the premiere lines */}
      <AnimatePresence>
        {phase === 'entrance' && (
          <motion.div key="entrance" className="scene scene-scroll" exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.6 }}>
            <div className="my-auto flex flex-col items-center gap-5 pb-24">
              <motion.div initial={{ opacity: 0, y: 24, rotateX: 25 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ duration: 1.1, ease: 'easeOut' }}>
                <CinemaTicket compact />
              </motion.div>
              <SequencedText
                lines={cinema.entranceLines}
                startDelay={900}
                interval={1900}
                lineClassName={(i) => (i === 2 ? 'font-script text-3xl text-glow-pink' : 'font-serif text-xl italic text-ivory/90')}
                onDone={() => setEntranceDone(true)}
              />
              <div className="flex min-h-14 items-center">
                {entranceDone && (
                  <GlowButton
                    onClick={() => {
                      sfx('whoosh');
                      setPhase('countdown');
                    }}
                  >
                    🍿 {cinema.takeSeatButton}
                  </GlowButton>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Portrait screen */}
      {phase !== 'entrance' && (
        <div className="absolute inset-x-0 flex justify-center" style={{ top: 'max(env(safe-area-inset-top), 3rem)' }}>
          <motion.div
            className="relative rounded-[18px] p-[5px]"
            style={{
              height: 'min(74svh, 860px, calc(92vw * 16 / 9))',
              aspectRatio: '9 / 16',
              background: 'linear-gradient(160deg, #fff2a8, #c99700 30%, #FFD700 55%, #8a6400 80%, #fff2a8)',
            }}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{
              opacity: 1,
              scale: 1,
              boxShadow: '0 0 60px rgba(255,215,0,0.28), 0 0 140px rgba(255,244,224,0.14), 0 30px 80px rgba(0,0,0,0.7)',
            }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          >
            <span className="absolute -top-3 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full border border-gold/60 bg-[#210812] px-3 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-gold shadow-[0_0_14px_rgba(255,215,0,0.45)]">
              ★ Now Showing ★
            </span>
            <div className="relative h-full w-full overflow-hidden rounded-[13px] bg-black">
              <AnimatePresence mode="wait">
                {phase === 'countdown' && <Countdown key="c" onDone={goIntro} />}
                {phase === 'intro' && <StudioIntro key="i" onDone={goMovie} />}
                {phase === 'movie' && (
                  <motion.div key="m" className="h-full w-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <RomanticMoviePlayer onEnded={onMovieEnded} onVideoMode={onVideoMode} />
                  </motion.div>
                )}
              </AnimatePresence>
              <div
                className="pointer-events-none absolute inset-0"
                style={{ background: 'radial-gradient(ellipse at center, rgba(255,244,224,0.05), transparent 70%)' }}
              />
            </div>
          </motion.div>
        </div>
      )}

      <AnimatePresence>
        {phase === 'after' && (
          <motion.div
            className="scene z-10 gap-8 bg-midnight/90"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.4 }}
          >
            <SequencedText
              lines={cinema.afterLines}
              interval={2600}
              lineClassName={(i) => (i === 1 ? 'font-script text-4xl text-glow-pink sm:text-5xl' : 'font-serif text-2xl italic text-ivory/90')}
              onDone={() => setAfterDone(true)}
            />
            <div className="flex h-28 flex-col items-center gap-4">
              {afterDone && (
                <>
                  <GlowButton onClick={onComplete}>{cinema.button} ✦</GlowButton>
                  <button
                    type="button"
                    className="btn-ghost text-xs"
                    onClick={() => {
                      setAfterDone(false);
                      setPhase('movie');
                    }}
                  >
                    ↺ Watch our movie again
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Countdown({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(3);
  const { after } = useTimers();
  const { sfx } = useAudio();
  useEffect(() => {
    if (n === 0) {
      onDone();
      return;
    }
    sfx('heartbeat');
    after(1100, () => setN(n - 1));
  }, [n, after, onDone, sfx]);
  return (
    <motion.div className="relative flex h-full items-center justify-center bg-[#1a1410]" exit={{ opacity: 0 }}>
      <svg viewBox="0 0 100 100" className="absolute w-[85%]" aria-hidden="true">
        <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,244,224,0.35)" strokeWidth="1" />
        <circle cx="50" cy="50" r="36" fill="none" stroke="rgba(255,244,224,0.25)" strokeWidth="1" />
        <line x1="50" y1="0" x2="50" y2="100" stroke="rgba(255,244,224,0.2)" />
        <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(255,244,224,0.2)" />
        <motion.circle
          key={n}
          cx="50"
          cy="50"
          r="40"
          fill="none"
          stroke="#FFD700"
          strokeWidth="4"
          strokeDasharray="251"
          initial={{ strokeDashoffset: 251 }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: 1.05, ease: 'linear' }}
          transform="rotate(-90 50 50)"
          opacity="0.5"
        />
      </svg>
      <AnimatePresence mode="wait">
        <motion.span
          key={n}
          className="font-display text-7xl font-bold text-ivory"
          initial={{ opacity: 0, scale: 1.4 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.7 }}
          transition={{ duration: 0.4 }}
        >
          {n > 0 ? n : ''}
        </motion.span>
      </AnimatePresence>
    </motion.div>
  );
}

function StudioIntro({ onDone }: { onDone: () => void }) {
  const { cinema, person } = personalization;
  const { after } = useTimers();
  const [step, setStep] = useState(0);
  useEffect(() => {
    after(2800, () => setStep(1));
    after(6200, () => setStep(2));
    after(10200, onDone);
  }, [after, onDone]);
  return (
    <motion.div className="relative flex h-full flex-col items-center justify-center bg-black px-4 text-center" exit={{ opacity: 0 }}>
      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div key="s0" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.2 }}>
            <p className="text-gold-gradient font-display text-xl font-bold tracking-[0.2em] sm:text-2xl">{cinema.productionName}</p>
            <p className="mt-3 font-serif text-lg italic text-ivory/70">{cinema.presents}</p>
          </motion.div>
        )}
        {step === 1 && (
          <motion.div key="s1" initial={{ opacity: 0, letterSpacing: '0.6em' }} animate={{ opacity: 1, letterSpacing: '0.15em' }} exit={{ opacity: 0 }} transition={{ duration: 1.6 }}>
            <p className="text-gold-gradient font-display text-4xl font-bold sm:text-5xl">{cinema.title}</p>
            <p className="mt-3 font-script text-2xl text-glow-pink sm:text-3xl">{cinema.tagline}</p>
          </motion.div>
        )}
        {step === 2 && (
          <motion.div key="s2" className="flex flex-col items-center gap-1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.2 }}>
            <p className="text-xs uppercase tracking-[0.4em] text-gold/70">Starring</p>
            <p className="font-serif text-2xl text-ivory sm:text-3xl">{person.lovedOneFullName}</p>
            <p className="font-script text-xl text-ivory/60">and</p>
            <p className="font-serif text-2xl text-ivory sm:text-3xl">{person.yourName}</p>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="absolute bottom-2 right-2">
        <SkipButton onSkip={onDone} delay={1} />
      </div>
    </motion.div>
  );
}
