import { AnimatePresence, motion } from 'framer-motion';
import { Music, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { useAudio } from '../../audio/AudioManager';

/** Floating music toggle: play/pause soundtrack, mute, volume. */
export function MusicControl() {
  const { musicEnabled, muted, volume, toggleMusic, toggleMute, setVolume } = useAudio();
  const [open, setOpen] = useState(false);

  return (
    <div
      className="fixed z-50 flex flex-col items-end gap-2"
      style={{ right: 'max(env(safe-area-inset-right), 0.9rem)', bottom: 'max(env(safe-area-inset-bottom), 0.9rem)' }}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            className="glass flex flex-col gap-3 rounded-2xl p-3 text-ivory"
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
          >
            <button type="button" className="btn-ghost justify-start" onClick={toggleMusic}>
              {musicEnabled ? <Pause size={16} /> : <Play size={16} />}
              {musicEnabled ? 'Pause music' : 'Play music'}
            </button>
            <button type="button" className="btn-ghost justify-start" onClick={toggleMute}>
              {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              {muted ? 'Unmute all' : 'Mute all'}
            </button>
            <label className="flex items-center gap-2 px-1 text-xs text-ivory/70">
              <span className="sr-only">Volume</span>
              <VolumeX size={14} aria-hidden="true" />
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="w-32 accent-[#FF4D88]"
                aria-label="Volume"
              />
              <Volume2 size={14} aria-hidden="true" />
            </label>
          </motion.div>
        )}
      </AnimatePresence>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Music settings"
        aria-expanded={open}
        className="glass relative flex h-12 w-12 items-center justify-center rounded-full text-gold"
      >
        {muted || !musicEnabled ? (
          <VolumeX size={20} />
        ) : (
          <motion.span animate={{ rotate: [0, -8, 8, 0] }} transition={{ duration: 3, repeat: Infinity }}>
            <Music size={20} />
          </motion.span>
        )}
      </button>
    </div>
  );
}
