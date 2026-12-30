import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { personalization } from '../config/personalization';
import type { MusicTrack, SoundEffect, VoiceoverKey } from '../types/config';
import { AudioEngine } from './engine';

interface AudioApi {
  unlocked: boolean;
  muted: boolean;
  musicEnabled: boolean;
  volume: number;
  unlock: () => void;
  playMusic: (track: MusicTrack) => void;
  stopMusic: () => void;
  sfx: (name: SoundEffect) => void;
  playVoiceover: (key: VoiceoverKey) => void;
  pauseForVideo: () => void;
  resumeAfterVideo: () => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  toggleMusic: () => void;
}

const AudioContextReact = createContext<AudioApi | null>(null);
const PREFS_KEY = 'our-little-universe:audio';

function readPrefs(): { volume: number; muted: boolean; musicEnabled: boolean } {
  const fallback = { volume: personalization.audio.defaultVolume, muted: false, musicEnabled: true };
  try {
    const raw = sessionStorage.getItem(PREFS_KEY);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

export function AudioManager({ children }: { children: ReactNode }) {
  const [initial] = useState(readPrefs);
  const engineRef = useRef<AudioEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new AudioEngine(personalization.audio, initial.volume);
    engineRef.current.setMuted(initial.muted);
    engineRef.current.setMusicEnabled(initial.musicEnabled);
  }
  const engine = engineRef.current;

  useEffect(() => () => engine.dispose(), [engine]);

  const [unlocked, setUnlocked] = useState(false);
  const [volume, setVolumeState] = useState(initial.volume);
  const [muted, setMuted] = useState(initial.muted);
  const [musicEnabled, setMusicEnabled] = useState(initial.musicEnabled);

  useEffect(() => {
    try {
      sessionStorage.setItem(PREFS_KEY, JSON.stringify({ volume, muted, musicEnabled }));
    } catch {
      /* private mode */
    }
  }, [volume, muted, musicEnabled]);

  const unlock = useCallback(() => {
    engine.unlock();
    engine.setVolume(volume);
    engine.setMuted(muted);
    engine.setMusicEnabled(musicEnabled);
    setUnlocked(true);
  }, [engine, volume, muted, musicEnabled]);

  // Any later gesture re-resumes a context the browser suspended.
  useEffect(() => {
    if (!unlocked) return;
    const resume = () => engine.unlock();
    window.addEventListener('pointerdown', resume, { passive: true });
    window.addEventListener('keydown', resume);
    return () => {
      window.removeEventListener('pointerdown', resume);
      window.removeEventListener('keydown', resume);
    };
  }, [engine, unlocked]);

  const stable = useMemo(
    () => ({
      playMusic: (t: MusicTrack) => engine.playMusic(t),
      stopMusic: () => engine.stopMusic(),
      sfx: (n: SoundEffect) => engine.sfx(n),
      playVoiceover: (k: VoiceoverKey) => engine.playVoiceover(k),
      pauseForVideo: () => engine.pauseForVideo(),
      resumeAfterVideo: () => engine.resumeAfterVideo(),
    }),
    [engine],
  );

  const api = useMemo<AudioApi>(
    () => ({
      ...stable,
      unlocked,
      muted,
      musicEnabled,
      volume,
      unlock,
      setVolume: (v) => {
        setVolumeState(v);
        engine.setVolume(v);
        if (v > 0 && muted) {
          setMuted(false);
          engine.setMuted(false);
        }
      },
      toggleMute: () => {
        setMuted((m) => {
          engine.setMuted(!m);
          return !m;
        });
      },
      toggleMusic: () => {
        setMusicEnabled((m) => {
          engine.setMusicEnabled(!m);
          return !m;
        });
      },
    }),
    [engine, stable, unlocked, muted, musicEnabled, volume, unlock],
  );

  return <AudioContextReact.Provider value={api}>{children}</AudioContextReact.Provider>;
}

export function useAudio(): AudioApi {
  const ctx = useContext(AudioContextReact);
  if (!ctx) throw new Error('useAudio must be used inside <AudioManager>');
  return ctx;
}

/** Switches the soundtrack when a scene mounts. */
export function useSceneMusic(track: MusicTrack | null) {
  const { playMusic } = useAudio();
  useEffect(() => {
    if (track) playMusic(track);
  }, [track, playMusic]);
}
