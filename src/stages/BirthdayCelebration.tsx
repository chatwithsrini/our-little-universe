import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useAudio, useSceneMusic } from '../audio/AudioManager';
import { Fireworks } from '../components/common/Fireworks';
import { GlowButton } from '../components/common/GlowButton';
import { SequencedText } from '../components/common/SequencedText';
import { InteractiveBirthdayCake } from '../components/InteractiveBirthdayCake';
import { LifetimeCounters } from '../components/LifetimeCounters';
import { personalization } from '../config/personalization';
import { useTimers } from '../hooks/useTimers';
import { celebrationConfetti } from '../lib/confetti';

interface Props {
  onComplete: () => void;
}

type Scene = 'greeting' | 'cake' | 'wish';

export function BirthdayCelebration({ onComplete }: Props) {
  const { birthday } = personalization;
  const [scene, setScene] = useState<Scene>('greeting');
  const [greetingReady, setGreetingReady] = useState(false);
  const [wishDone, setWishDone] = useState(false);
  const [fireworks, setFireworks] = useState(true);
  const { sfx, playVoiceover } = useAudio();
  const { after } = useTimers();
  useSceneMusic('birthday');

  useEffect(() => {
    celebrationConfetti();
    sfx('celebrate');
    playVoiceover('birthday');
    after(9000, () => setFireworks(false));
  }, [sfx, after, playVoiceover]);

  const onBlownOut = () => {
    setScene('wish');
    setFireworks(true);
    celebrationConfetti();
    sfx('celebrate');
    after(10000, () => setFireworks(false));
  };

  return (
    <div className="absolute inset-0">
      <Fireworks active={fireworks} rate={1.4} />
      <FallingPetals />
      <AnimatePresence mode="wait">
        {scene === 'greeting' && (
          <motion.div key="greeting" className="scene scene-scroll gap-6" exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
            <motion.h1
              className="text-gold-gradient mt-4 font-display text-[2rem] font-bold leading-tight sm:text-5xl"
              initial={{ opacity: 0, scale: 0.8, filter: 'blur(10px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              transition={{ duration: 1.6, ease: 'easeOut' }}
            >
              {birthday.heading}
            </motion.h1>
            <SequencedText
              lines={birthday.introLines}
              startDelay={1600}
              interval={2400}
              hold={600}
              lineClassName="font-serif text-xl italic text-ivory/90 sm:text-2xl max-w-lg"
              onDone={() => setGreetingReady(true)}
            />
            {greetingReady && (
              <>
                <LifetimeCounters />
                <div className="pb-16">
                  <GlowButton onClick={() => setScene('cake')} delay={1.2}>
                    {birthday.makeWishButton}
                  </GlowButton>
                </div>
              </>
            )}
          </motion.div>
        )}

        {scene === 'cake' && (
          <motion.div key="cake" className="scene scene-scroll gap-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }}>
            <SequencedText
              lines={birthday.cakeLines}
              interval={1500}
              className="mt-2"
              lineClassName={(i) => (i === 1 ? 'font-script text-4xl text-glow-pink' : 'font-serif text-xl italic text-ivory/85')}
            />
            <InteractiveBirthdayCake onBlownOut={onBlownOut} />
          </motion.div>
        )}

        {scene === 'wish' && (
          <motion.div key="wish" className="scene gap-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
            <SequencedText
              lines={birthday.wishLines}
              startDelay={1200}
              interval={3000}
              lineClassName="font-serif text-2xl italic text-ivory/95 sm:text-3xl max-w-lg"
              onDone={() => setWishDone(true)}
            />
            <div className="h-16">{wishDone && <GlowButton onClick={onComplete}>{birthday.nextButton} ✦</GlowButton>}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FallingPetals() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <span
          key={i}
          className="absolute top-0 block h-3 w-2.5 rounded-[60%_10%_60%_10%] bg-gradient-to-br from-love to-[#9e0f45] opacity-0 motion-reduce:hidden"
          style={{
            left: `${(i * 37) % 100}%`,
            animation: `petal-fall ${9 + (i % 5) * 2}s linear ${i * 1.1}s infinite`,
          }}
        />
      ))}
    </div>
  );
}
