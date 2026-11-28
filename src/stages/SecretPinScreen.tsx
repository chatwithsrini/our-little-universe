import { AnimatePresence, motion, useAnimationControls } from 'framer-motion';
import { Delete, Lightbulb, Lock, LockOpen } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAudio } from '../audio/AudioManager';
import { SequencedText } from '../components/common/SequencedText';
import { personalization } from '../config/personalization';
import { useTimers } from '../hooks/useTimers';
import { goldSparkles } from '../lib/confetti';
import { pickDifferent } from '../lib/random';

interface Props {
  onComplete: () => void;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'hint', '0', 'del'] as const;

/**
 * A playful lock screen. This is a surprise mechanic, NOT security: the code
 * ships in the JavaScript bundle and anyone technical can read it.
 */
export function SecretPinScreen({ onComplete }: Props) {
  const { pin, person } = personalization;
  const code = pin.code.replace(/\D/g, '').slice(0, 4).padEnd(4, '0');
  const { sfx } = useAudio();
  const { after } = useTimers();
  const shake = useAnimationControls();
  const [entry, setEntry] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [fails, setFails] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const lastMsg = useRef<string | undefined>(undefined);
  const busy = useRef(false);
  const entryRef = useRef('');

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const submit = useCallback(
    (value: string) => {
      busy.current = true;
      if (value === code) {
        setUnlocked(true);
        sfx('unlock');
        goldSparkles(0.5, 0.3);
        return;
      }
      sfx('error');
      const msg = pickDifferent(pin.failureMessages, lastMsg.current);
      lastMsg.current = msg;
      setMessage(msg);
      setFails((f) => f + 1);
      void shake.start({ x: [0, -14, 14, -10, 10, -5, 5, 0], transition: { duration: 0.5 } });
      after(650, () => {
        entryRef.current = '';
        setEntry('');
        busy.current = false;
      });
    },
    [code, pin.failureMessages, sfx, shake, after],
  );

  const press = useCallback(
    (key: (typeof KEYS)[number]) => {
      if (unlocked || busy.current) return;
      if (key === 'hint') {
        setShowHint(true);
        sfx('sparkle');
        return;
      }
      if (key === 'del') {
        sfx('click');
        entryRef.current = entryRef.current.slice(0, -1);
        setEntry(entryRef.current);
        return;
      }
      if (entryRef.current.length >= 4) return;
      sfx('keypad');
      const next = entryRef.current + key;
      entryRef.current = next;
      setEntry(next);
      if (next.length === 4) {
        busy.current = true;
        after(220, () => submit(next));
      }
    },
    [unlocked, sfx, submit, after],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key as (typeof KEYS)[number]);
      else if (e.key === 'Backspace') press('del');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [press]);

  const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const date = now.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="scene scene-scroll gap-[min(1.25rem,2svh)] !pt-[max(env(safe-area-inset-top),2.75rem)]">
      <div className="mt-2 flex flex-col items-center">
        <p className="font-sans text-[min(3.75rem,8svh)] leading-none font-extralight tracking-tight text-ivory" aria-label={`Time ${time}`}>
          {time}
        </p>
        <p className="mt-1 text-sm tracking-wide text-ivory/60">{date}</p>
      </div>

      <motion.div
        className="relative flex h-[min(4rem,8svh)] w-[min(4rem,8svh)] items-center justify-center rounded-full gold-border"
        animate={unlocked ? { scale: [1, 1.25, 1], rotate: [0, -10, 0] } : { y: [0, -3, 0] }}
        transition={unlocked ? { duration: 0.8 } : { duration: 2.4, repeat: Infinity }}
        style={{ background: 'radial-gradient(circle, rgba(255,215,0,0.18), rgba(25,11,48,0.6))' }}
      >
        <AnimatePresence mode="wait">
          {unlocked ? (
            <motion.span key="open" initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }}>
              <LockOpen className="text-gold" size={28} />
            </motion.span>
          ) : (
            <motion.span key="closed" exit={{ scale: 0, rotate: 30 }}>
              <Lock className="text-gold" size={28} />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence mode="wait">
        {unlocked ? (
          <motion.div key="success" className="flex min-h-[9rem] flex-col items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <SequencedText
              lines={pin.successLines}
              interval={1700}
              hold={1800}
              lineClassName={(i) =>
                i === 2
                  ? 'font-script text-5xl text-glow-pink'
                  : 'font-serif text-2xl text-ivory/90'
              }
              onDone={onComplete}
            />
          </motion.div>
        ) : (
          <motion.div key="prompt" className="flex flex-col items-center gap-1 px-4" exit={{ opacity: 0 }}>
            {pin.introLines.map((line, i) => (
              <motion.p
                key={line}
                className={i === 2 ? 'mt-1 text-sm uppercase tracking-[0.25em] text-gold/90' : 'font-serif text-lg italic text-ivory/85'}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + i * 0.7 }}
              >
                {line}
              </motion.p>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex gap-4" aria-label={`${entry.length} of 4 digits entered`} role="status">
        {[0, 1, 2, 3].map((i) => {
          const filled = unlocked || i < entry.length;
          return (
            <motion.span
              key={i}
              className="h-3.5 w-3.5 rounded-full border border-gold/70"
              animate={{
                backgroundColor: filled ? '#FFD700' : 'rgba(255,215,0,0)',
                boxShadow: filled ? '0 0 14px rgba(255,215,0,0.9)' : '0 0 0 rgba(0,0,0,0)',
                scale: filled ? [1, 1.3, 1] : 1,
              }}
              transition={{ duration: 0.25, delay: unlocked ? i * 0.12 : 0 }}
            />
          );
        })}
      </div>

      <div className="flex h-[min(3rem,6svh)] items-center px-6">
        <AnimatePresence mode="wait">
          {message && !unlocked && (
            <motion.p
              key={message + fails}
              className="font-serif text-lg italic text-love"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              role="alert"
            >
              {message}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {!unlocked && (
        <motion.div className="grid grid-cols-3 gap-x-6 gap-y-[min(1rem,2svh)]" animate={shake}>
          {KEYS.map((key) => {
            if (key === 'hint') {
              return (
                <motion.button
                  key={key}
                  type="button"
                  onClick={() => press('hint')}
                  aria-label="Show hint"
                  className="flex h-[min(4.4rem,8.6svh)] w-[min(4.4rem,8.6svh)] items-center justify-center rounded-full text-gold/80"
                  animate={fails >= 2 && !showHint ? { scale: [1, 1.15, 1] } : {}}
                  transition={{ duration: 1.2, repeat: Infinity }}
                >
                  <Lightbulb size={22} />
                </motion.button>
              );
            }
            if (key === 'del') {
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => press('del')}
                  aria-label="Delete digit"
                  className="flex h-[min(4.4rem,8.6svh)] w-[min(4.4rem,8.6svh)] items-center justify-center rounded-full text-ivory/70"
                >
                  <Delete size={22} />
                </button>
              );
            }
            return (
              <motion.button
                key={key}
                type="button"
                onClick={() => press(key)}
                whileTap={{ scale: 0.9, backgroundColor: 'rgba(255,215,0,0.25)' }}
                className="glass flex h-[min(4.4rem,8.6svh)] w-[min(4.4rem,8.6svh)] items-center justify-center rounded-full text-2xl font-light text-ivory"
              >
                {key}
              </motion.button>
            );
          })}
        </motion.div>
      )}

      <AnimatePresence>
        {showHint && !unlocked && (
          <motion.p
            className="glass max-w-xs rounded-2xl px-4 py-3 font-serif text-base italic text-ivory/90"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            💡 {pin.hint}
          </motion.p>
        )}
      </AnimatePresence>

      {fails >= 4 && !unlocked && personalization.gameplay.allowSkip && (
        <motion.button
          type="button"
          className="mb-4 text-xs text-ivory/50 underline underline-offset-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => {
            setUnlocked(true);
            sfx('unlock');
          }}
        >
          It’s really me, {person.lovedOneNickname} — let me in 🥺
        </motion.button>
      )}
    </div>
  );
}
