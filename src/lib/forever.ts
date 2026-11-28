export interface YesChallengeState {
  attempts: number;
  phase: 'escaping' | 'final' | 'accepted';
}

export type YesChallengeResult = 'escaped' | 'became-final' | 'accepted' | 'ignored';

export const initialYesChallenge: YesChallengeState = { attempts: 0, phase: 'escaping' };

/**
 * The YES button escapes `escapeCount` times; the activation after the last
 * escape is the one that's accepted (the sixth when escapeCount is 5).
 */
export function activateYes(
  state: YesChallengeState,
  escapeCount: number,
): { state: YesChallengeState; result: YesChallengeResult } {
  if (state.phase === 'accepted') return { state, result: 'ignored' };
  if (state.phase === 'final') return { state: { ...state, phase: 'accepted' }, result: 'accepted' };
  const attempts = state.attempts + 1;
  if (attempts >= escapeCount) return { state: { attempts, phase: 'final' }, result: 'became-final' };
  return { state: { attempts, phase: 'escaping' }, result: 'escaped' };
}
