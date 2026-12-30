import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from '../hooks/useMotionPrefs';
import { personalization } from '../config/personalization';
import type { StageId } from '../types/config';

export const STAGES: StageId[] = [
  'cupid',
  'pin',
  'cosmic',
  'birthday',
  'puzzle',
  'cinema',
  'letter',
  'forever',
  'finale',
];

export type ForeverAnswer = 'yes' | 'declined' | null;

interface PersistedState {
  stageIndex: number;
  furthest: number;
  foreverAnswer: ForeverAnswer;
  /** Increments on restart so every scene remounts with fresh state. */
  run: number;
}

interface StageApi {
  stage: StageId;
  stageIndex: number;
  furthest: number;
  run: number;
  foreverAnswer: ForeverAnswer;
  /** A transition phrase currently covering the screen, if any. */
  transitionPhrase: string | null;
  hasProgress: boolean;
  completeStage: (from: StageId) => void;
  setForeverAnswer: (answer: ForeverAnswer) => void;
  restart: () => void;
  /** Called when the loading screen is dismissed. */
  beginJourney: () => void;
}

const STORAGE_KEY = 'our-little-universe:progress:v2';
const initialState: PersistedState = { stageIndex: 0, furthest: 0, foreverAnswer: null, run: 0 };

function load(): PersistedState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const stageIndex = Math.min(STAGES.length - 1, Math.max(0, Math.trunc(Number(parsed.stageIndex)) || 0));
    return {
      stageIndex,
      furthest: Math.max(stageIndex, Number(parsed.furthest) || 0),
      foreverAnswer: parsed.foreverAnswer === 'yes' || parsed.foreverAnswer === 'declined' ? parsed.foreverAnswer : null,
      run: Number(parsed.run) || 0,
    };
  } catch {
    return initialState;
  }
}

const StageContext = createContext<StageApi | null>(null);
const PHRASE_MS = 1800;

export function StageManager({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(load);
  const [transitionPhrase, setTransitionPhrase] = useState<string | null>(null);
  const hasProgress = state.stageIndex > 0;
  const reduced = useReducedMotion();

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable (private mode) — progress just isn't saved */
    }
  }, [state]);

  const phraseTimer = useRef<number | null>(null);
  useEffect(() => () => {
    if (phraseTimer.current !== null) window.clearTimeout(phraseTimer.current);
  }, []);
  const showPhrase = useCallback((phrase: string | undefined) => {
    if (!phrase || reduced) return;
    if (phraseTimer.current !== null) window.clearTimeout(phraseTimer.current);
    setTransitionPhrase(phrase);
    phraseTimer.current = window.setTimeout(() => setTransitionPhrase(null), PHRASE_MS);
  }, [reduced]);

  const completeStage = useCallback(
    (from: StageId) => {
      if (STAGES[state.stageIndex] !== from || state.stageIndex >= STAGES.length - 1) return;
      showPhrase(personalization.gameplay.transitionPhrases[STAGES[state.stageIndex + 1]]);
      setState((s) => {
        // Ignore duplicate completions from a scene that already advanced.
        if (STAGES[s.stageIndex] !== from || s.stageIndex >= STAGES.length - 1) return s;
        const next = s.stageIndex + 1;
        return { ...s, stageIndex: next, furthest: Math.max(s.furthest, next) };
      });
    },
    [showPhrase, state.stageIndex],
  );

  const setForeverAnswer = useCallback((answer: ForeverAnswer) => {
    setState((s) => ({ ...s, foreverAnswer: answer }));
  }, []);

  const restart = useCallback(() => {
    setState((s) => ({ ...initialState, run: s.run + 1 }));
    showPhrase(personalization.gameplay.transitionPhrases.cupid);
  }, [showPhrase]);

  const beginJourney = useCallback(() => {
    if (state.stageIndex === 0) showPhrase(personalization.gameplay.transitionPhrases.cupid);
  }, [state.stageIndex, showPhrase]);

  const api = useMemo<StageApi>(
    () => ({
      stage: STAGES[state.stageIndex],
      stageIndex: state.stageIndex,
      furthest: state.furthest,
      run: state.run,
      foreverAnswer: state.foreverAnswer,
      transitionPhrase,
      hasProgress,
      completeStage,
      setForeverAnswer,
      restart,
      beginJourney,
    }),
    [state, transitionPhrase, hasProgress, completeStage, setForeverAnswer, restart, beginJourney],
  );

  return <StageContext.Provider value={api}>{children}</StageContext.Provider>;
}

export function useStage(): StageApi {
  const ctx = useContext(StageContext);
  if (!ctx) throw new Error('useStage must be used inside <StageManager>');
  return ctx;
}
