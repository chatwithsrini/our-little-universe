import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useAudio } from '../audio/AudioManager';
import { BabyFootprints, FamilySilhouette } from '../components/characters/FamilySilhouette';
import { Fireworks } from '../components/common/Fireworks';
import { personalization } from '../config/personalization';
import { useImageSrc } from '../hooks/useImageSrc';
import { useReducedMotion } from '../hooks/useMotionPrefs';
import { useTimers } from '../hooks/useTimers';
import { HEART_SVG_PATH } from '../lib/heart';
import { formatArrivalWindow } from '../lib/time';
import { useStage } from '../state/StageManager';

/**
 * From Two to Three — an ~8–10 second finale. The golden and pink stars from
 * the cosmic sequence return, and a tiny ivory star joins them. The final
 * message then stays on screen for as long as she wants.
 */
export function FamilyCinematicFinale() {
  const reduced = useReducedMotion();
  const [run, setRun] = useState(0);
  return <FinaleRun key={run} reduced={reduced} onReplay={() => setRun((r) => r + 1)} />;
}

type Beat = 'two' | 'three' | 'hearts' | 'family';

const STAR_COLORS = {
  gold: { core: '#FFF4E0', mid: '#FFD700', glow: 'rgba(255,215,0,0.75)' },
  pink: { core: '#FFF4E0', mid: '#FF4D88', glow: 'rgba(255,77,136,0.75)' },
  ivory: { core: '#ffffff', mid: '#FFF4E0', glow: 'rgba(255,244,224,0.85)' },
};

function Star({ color, size, x, asHeart }: { color: keyof typeof STAR_COLORS; size: number; x: number; asHeart: boolean }) {
  const c = STAR_COLORS[color];
  return (
    <motion.div
      className="absolute left-1/2 top-1/2"
      initial={false}
      animate={{ x: x - size / 2, y: -size / 2 }}
      transition={{ duration: 1.6, ease: 'easeInOut' }}
      style={{ width: size, height: size }}
    >
      <motion.div
        className="absolute inset-0 rounded-full"
        animate={{ opacity: asHeart ? 0 : 1, scale: [1, 1.12, 1] }}
        transition={{ opacity: { duration: 0.8 }, scale: { duration: 2.2, repeat: Infinity } }}
        style={{
          background: `radial-gradient(circle, ${c.core} 0%, ${c.mid} 35%, transparent 70%)`,
          boxShadow: `0 0 ${size}px ${c.glow}`,
        }}
      />
      <motion.svg
        viewBox="0 0 100 100"
        className="absolute inset-[-20%]"
        initial={{ opacity: 0, scale: 0.4 }}
        animate={asHeart ? { opacity: 1, scale: [1, 1.08, 1] } : { opacity: 0, scale: 0.4 }}
        transition={asHeart ? { opacity: { duration: 0.8 }, scale: { duration: 1.8, repeat: Infinity } } : { duration: 0.4 }}
        style={{ filter: `drop-shadow(0 0 ${size / 3}px ${c.glow})` }}
        aria-hidden="true"
      >
        <path d={HEART_SVG_PATH} fill={c.mid} />
      </motion.svg>
    </motion.div>
  );
}

function FinaleRun({ reduced, onReplay }: { reduced: boolean; onReplay: () => void }) {
  const { finale } = personalization;
  const { foreverAnswer } = useStage();
  const { sfx, playMusic, playVoiceover } = useAudio();
  const { after } = useTimers();
  const k = Math.max(0.6, Math.min(1.5, finale.durationSeconds / 10));
  const [beat, setBeat] = useState<Beat>(reduced ? 'family' : 'two');
  const [fireworks, setFireworks] = useState(false);
  const illustration = useImageSrc(finale.illustration, null);
  const arrival = formatArrivalWindow(finale.arrivalStart, finale.arrivalEnd);
  const signatureRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    playMusic('letter');
    if (reduced) {
      playMusic('finale');
      return;
    }
    after(2000 * k, () => setBeat('three'));
    after(2300 * k, () => sfx('heartbeat'));
    after(3100 * k, () => sfx('heartbeat'));
    after(3500 * k, () => setBeat('hearts'));
    after(5000 * k, () => {
      setBeat('family');
      playMusic('finale');
      playVoiceover('finale');
    });
    after(5600 * k, () => setFireworks(true));
    after(16000 * k, () => setFireworks(false));
  }, [after, k, playMusic, playVoiceover, reduced, sfx]);

  const d = (s: number) => (reduced ? 0 : s * k);

  useEffect(() => {
    if (beat !== 'family') return;
    after((reduced ? 0 : 4800 * k) + 900, () =>
      signatureRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' }),
    );
  }, [beat, after, k, reduced]);
  const lines: { text: string; className: string; at: number }[] = [
    { text: finale.heading, className: 'text-gold-gradient font-display text-[1.9rem] font-bold leading-tight sm:text-5xl', at: 0.9 },
    { text: finale.line2026, className: 'font-serif text-xl text-ivory/90 sm:text-2xl', at: 1.7 },
    { text: finale.line2027, className: 'font-serif text-xl font-semibold text-glow-pink sm:text-2xl', at: 2.4 },
    { text: `“${finale.nextBirthdayLine}”`, className: 'font-serif text-lg italic text-ivory/90 sm:text-xl max-w-md', at: 3.1 },
    { text: `${finale.comingSoonPrefix} · ${arrival}`, className: 'mt-1 text-xs uppercase tracking-[0.35em] text-gold/90', at: 3.7 },
    { text: finale.adventureLine, className: 'font-serif text-lg italic text-ivory/80', at: 4.1 },
  ];

  const sweep = beat === 'two' ? 0 : 1;

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-[#05030c] via-royal/60 to-midnight" aria-hidden="true" />
      <Fireworks active={fireworks} gentle heartShaped rate={0.55} colors={['#FF4D88', '#FFD700', '#FFF4E0']} />

      <div className="scene scene-scroll">
        <div className="my-auto flex w-full flex-col items-center gap-5 py-4">
          <div className="relative w-full max-w-md" style={{ height: 'min(36svh, 330px)' }}>
            <AnimatePresence>
              {beat !== 'family' && (
                <motion.div
                  key="stars"
                  className="absolute inset-0"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, scale: 0.6, y: -40 }}
                  transition={{ duration: 1.2 }}
                >
                  <Star color="gold" size={46} x={sweep ? -62 : -95} asHeart={beat === 'hearts'} />
                  <Star color="pink" size={46} x={sweep ? 62 : 95} asHeart={beat === 'hearts'} />
                  <AnimatePresence>
                    {beat !== 'two' && (
                      <motion.div key="baby" initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, ease: 'easeOut' }}>
                        <Star color="ivory" size={22} x={0} asHeart={beat === 'hearts'} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                  {beat === 'hearts' && (
                    <div className="absolute inset-x-0 bottom-[8%] flex justify-center">
                      <BabyFootprints />
                    </div>
                  )}
                </motion.div>
              )}
              {beat === 'family' && (
                <motion.div
                  key="family"
                  className="absolute inset-0"
                  initial={{ opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: reduced ? 0.6 : 1.8, ease: 'easeOut' }}
                >
                  {illustration ? (
                    <img src={illustration} alt="Our little family — an imagined moment" className="h-full w-full object-contain [mask-image:radial-gradient(circle_closest-side,#000_86%,transparent_100%)]" />
                  ) : (
                    <FamilySilhouette />
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex min-h-[4rem] w-full flex-col items-center gap-2 px-2">
            <AnimatePresence mode="wait">
              {beat === 'two' && (
                <motion.p
                  key="l1"
                  className="font-serif text-2xl italic text-ivory/90 sm:text-3xl"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.8, delay: 0.3 }}
                >
                  {finale.thisYearLine}
                </motion.p>
              )}
              {(beat === 'three' || beat === 'hearts') && (
                <motion.p
                  key="l2"
                  className="font-script text-4xl text-glow-pink sm:text-5xl"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.8, delay: 0.4 }}
                >
                  {finale.nextYearLine}
                </motion.p>
              )}
              {beat === 'family' && (
                <motion.div key="final" className="flex flex-col items-center gap-2.5 text-center" initial={{ opacity: 1 }}>
                  {lines.map((l) => (
                    <motion.p
                      key={l.text}
                      className={l.className}
                      initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      transition={{ delay: d(l.at), duration: reduced ? 0.4 : 1.1 }}
                    >
                      {l.text}
                    </motion.p>
                  ))}
                  <motion.div
                    ref={signatureRef}
                    className="mt-3 flex scroll-mb-16 flex-col items-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: d(4.8), duration: 1.2 }}
                  >
                    <p className="font-serif text-base italic text-ivory/70">{finale.signatureLead}</p>
                    <p className="font-script text-4xl text-glow-gold">{finale.signature}</p>
                    {foreverAnswer === 'yes' && (
                      <p className="mt-2 text-xs tracking-wide text-ivory/50">{finale.promiseAcceptedLine} ♥</p>
                    )}
                  </motion.div>
                  <motion.button
                    type="button"
                    className="btn-ghost mt-6 text-xs"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.7 }}
                    transition={{ delay: d(6.5) + 1 }}
                    onClick={onReplay}
                  >
                    <RotateCcw size={13} /> Watch this moment again
                  </motion.button>
                  <div className="h-14" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
