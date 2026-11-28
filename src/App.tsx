import { AnimatePresence, MotionConfig } from 'framer-motion';
import { lazy, Suspense, useCallback, useEffect, useState, type ComponentType } from 'react';
import { AudioManager, useAudio } from './audio/AudioManager';
import { CinematicTransition, TransitionPhrase } from './components/common/CinematicTransition';
import { LoadingScreen } from './components/common/LoadingScreen';
import { MusicControl } from './components/common/MusicControl';
import { ParticleBackground, type ParticleOptions } from './components/common/ParticleBackground';
import { ProgressStars } from './components/common/ProgressStars';
import { RestartButton } from './components/common/RestartButton';
import { SceneErrorBoundary } from './components/common/SceneErrorBoundary';
import { personalization } from './config/personalization';
import { preloadImages } from './hooks/useImageSrc';
import { useReducedMotion } from './hooks/useMotionPrefs';
import { CupidArcheryGame } from './stages/CupidArcheryGame';
import { STAGES, StageManager, useStage } from './state/StageManager';
import type { StageId } from './types/config';

const BACKGROUNDS: Record<StageId, ParticleOptions | null> = {
  cupid: { stars: 160, gold: 40, fireflies: 14 },
  pin: { stars: 120, gold: 30, fireflies: 6 },
  cosmic: null,
  birthday: { stars: 90, gold: 50, fireflies: 10, hearts: 10, petals: 6 },
  puzzle: { stars: 110, gold: 30, fireflies: 8, hearts: 4 },
  cinema: { stars: 40, gold: 24, fireflies: 0, shootingStars: false, intensity: 0.6 },
  letter: { stars: 70, gold: 18, fireflies: 6, petals: 5, shootingStars: false, intensity: 0.55 },
  forever: { stars: 130, gold: 30, fireflies: 8, hearts: 6 },
  finale: { stars: 200, gold: 45, fireflies: 12, hearts: 0, shootingStars: true },
};

const STAGE_ASSETS: Partial<Record<StageId, (string | null)[]>> = {
  puzzle: personalization.puzzles.items.flatMap((p) => (p.enabled ? [p.image, p.fallback] : [])),
  cinema: [personalization.cinema.video.poster, ...personalization.cinema.fallbackSlides.map((s) => s.image)],
  finale: [personalization.finale.illustration],
};

type SceneProps = { onComplete: () => void };

// Chapters after the first are split into their own chunks and prefetched one
// scene ahead, so the first screen loads fast on phones.
const loaders: Record<Exclude<StageId, 'cupid'>, () => Promise<ComponentType<SceneProps>>> = {
  pin: () => import('./stages/SecretPinScreen').then((m) => m.SecretPinScreen),
  cosmic: () => import('./stages/CosmicDestinySequence').then((m) => m.CosmicDestinySequence),
  birthday: () => import('./stages/BirthdayCelebration').then((m) => m.BirthdayCelebration),
  puzzle: () => import('./stages/PhotoPuzzleGame').then((m) => m.PhotoPuzzleGame),
  cinema: () => import('./stages/CinemaEntrance').then((m) => m.CinemaEntrance),
  letter: () => import('./stages/AnimatedLoveLetter').then((m) => m.AnimatedLoveLetter),
  forever: () => import('./stages/ForeverChallenge').then((m) => m.ForeverChallenge),
  finale: () => import('./stages/FamilyCinematicFinale').then((m) => m.FamilyCinematicFinale as ComponentType<SceneProps>),
};

const LazyScenes = Object.fromEntries(
  Object.entries(loaders).map(([id, load]) => [id, lazy(() => load().then((C) => ({ default: C })))]),
) as unknown as Record<keyof typeof loaders, ComponentType<SceneProps>>;

function prefetchStage(id: StageId | undefined) {
  if (id && id !== 'cupid') void loaders[id]().catch(() => {});
}

function Stage({ id, onComplete }: { id: StageId; onComplete: () => void }) {
  if (id === 'cupid') return <CupidArcheryGame onComplete={onComplete} />;
  const Scene = LazyScenes[id];
  return (
    <Suspense fallback={<div className="absolute inset-0" />}>
      <Scene onComplete={onComplete} />
    </Suspense>
  );
}

function Experience() {
  const { stage, stageIndex, run, completeStage, transitionPhrase, hasProgress, beginJourney } = useStage();
  const { unlock } = useAudio();
  const [started, setStarted] = useState(false);
  const background = BACKGROUNDS[stage];

  const preload = useCallback(async () => {
    prefetchStage(STAGES[stageIndex]);
    preloadImages(STAGE_ASSETS[STAGES[stageIndex]] ?? []);
    await Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 3000))]);
  }, [stageIndex]);

  useEffect(() => {
    const next = STAGES[stageIndex + 1];
    prefetchStage(next);
    if (next) preloadImages(STAGE_ASSETS[next] ?? []);
  }, [stageIndex]);

  const begin = () => {
    unlock();
    beginJourney();
    setStarted(true);
  };

  const showChrome = started && !transitionPhrase;

  return (
    <div className="fixed inset-0 overflow-hidden bg-midnight">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="nebula" style={{ opacity: stage === 'letter' ? 0.45 : 1 }} />
      </div>
      {started && background && <ParticleBackground key={stage} {...background} />}

      <main className="absolute inset-0" aria-live="off">
        {started && !transitionPhrase && (
          <CinematicTransition sceneKey={`${run}-${stage}`}>
            <SceneErrorBoundary onSkip={() => completeStage(stage)}>
              <Stage id={stage} onComplete={() => completeStage(stage)} />
            </SceneErrorBoundary>
          </CinematicTransition>
        )}
      </main>

      {showChrome && personalization.gameplay.showProgressStars && stage !== 'cosmic' && <ProgressStars />}
      {started && <MusicControl />}
      {showChrome && <RestartButton />}
      <TransitionPhrase phrase={started ? transitionPhrase : null} />

      <AnimatePresence>
        {!started && <LoadingScreen key="loading" resume={hasProgress} onBegin={begin} preload={preload} />}
      </AnimatePresence>
    </div>
  );
}

function MotionRoot() {
  const reduced = useReducedMotion();
  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
      <Experience />
    </MotionConfig>
  );
}

export default function App() {
  return (
    <AudioManager>
      <StageManager>
        <MotionRoot />
      </StageManager>
    </AudioManager>
  );
}
