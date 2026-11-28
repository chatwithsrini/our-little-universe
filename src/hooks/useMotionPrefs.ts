import { useEffect, useState } from 'react';
import { personalization } from '../config/personalization';

export type DeviceTier = 'low' | 'medium' | 'high';

function detectTier(): DeviceTier {
  if (typeof navigator === 'undefined') return 'medium';
  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  if (cores <= 4 || memory <= 2) return 'low';
  if (cores >= 8 && memory >= 6) return 'high';
  return 'medium';
}

const tier = detectTier();

/** Multiplier applied to particle counts. */
export function particleScale(): number {
  const density = personalization.gameplay.particleDensity;
  const level = density === 'auto' ? tier : density;
  const base = level === 'low' ? 0.45 : level === 'medium' ? 0.75 : 1;
  const intensity = personalization.gameplay.animationIntensity;
  const flair = intensity === 'low' ? 0.6 : intensity === 'medium' ? 0.8 : 1;
  const small = typeof window !== 'undefined' && window.innerWidth < 500 ? 0.8 : 1;
  return base * flair * small;
}

export function useReducedMotion(): boolean {
  const setting = personalization.gameplay.reducedMotion;
  const [prefers, setPrefers] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false,
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setPrefers(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  if (setting === 'always') return true;
  if (setting === 'never') return false;
  return prefers;
}
