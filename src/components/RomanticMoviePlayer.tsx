import { AnimatePresence, motion } from 'framer-motion';
import { Captions, Maximize, Pause, Play, RotateCcw, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAudio } from '../audio/AudioManager';
import { probeMedia } from '../audio/engine';
import { personalization } from '../config/personalization';
import { useImageSrc } from '../hooks/useImageSrc';
import { useReducedMotion } from '../hooks/useMotionPrefs';
import type { SlideConfig } from '../types/config';
import { SceneArt } from './SceneArt';

interface Props {
  /** Called when the movie (or slideshow) finishes or is skipped. */
  onEnded: () => void;
  /** True when a real video file is playing (so site music should pause). */
  onVideoMode: (playingVideo: boolean) => void;
}

type Mode = 'checking' | 'video' | 'slideshow';

/** Plays the uploaded AI movie, or a cinematic photo slideshow if there isn't one. */
export function RomanticMoviePlayer({ onEnded, onVideoMode }: Props) {
  const { video } = personalization.cinema;
  const [mode, setMode] = useState<Mode>('checking');

  useEffect(() => {
    let alive = true;
    if (!video.enabled) {
      setMode('slideshow');
      return;
    }
    const sources = [video.webm, video.mp4].filter(Boolean) as string[];
    void Promise.all(sources.map((s) => probeMedia(s, 'video'))).then((results) => {
      if (alive) setMode(results.some(Boolean) ? 'video' : 'slideshow');
    });
    return () => {
      alive = false;
    };
  }, [video]);

  useEffect(() => {
    if (mode !== 'checking') onVideoMode(mode === 'video');
  }, [mode, onVideoMode]);

  if (mode === 'checking') return <ReelLoader />;
  if (mode === 'video') return <VideoPlayer onEnded={onEnded} onError={() => setMode('slideshow')} />;
  return <FallbackSlideshow onEnded={onEnded} />;
}

function ReelLoader() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-4" role="status" aria-label="Loading the movie">
      <motion.div
        className="h-14 w-14 rounded-full border-4 border-gold/30 border-t-gold"
        animate={{ rotate: 360 }}
        transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
      />
      <p className="text-xs uppercase tracking-[0.3em] text-gold/70">Loading reel…</p>
    </div>
  );
}

// ───────────────────────────── Real video ─────────────────────────────

function VideoPlayer({ onEnded, onError }: { onEnded: () => void; onError: () => void }) {
  const { video } = personalization.cinema;
  const ref = useRef<HTMLVideoElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);
  const [buffering, setBuffering] = useState(true);
  const { muted: silent, volume, setVolume, toggleMute } = useAudio();
  const muted = silent || volume === 0;
  useEffect(() => {
    if (ref.current) ref.current.volume = volume;
  }, [volume]);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [subs, setSubs] = useState(true);
  const [ended, setEnded] = useState(false);
  const [aspect, setAspect] = useState(16 / 9);

  const play = useCallback(() => {
    const v = ref.current;
    if (!v) return;
    v.play()
      .then(() => setNeedsTap(false))
      .catch(() => setNeedsTap(true));
  }, []);

  useEffect(() => {
    play();
  }, [play]);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    for (let i = 0; i < v.textTracks.length; i++) v.textTracks[i].mode = subs ? 'showing' : 'hidden';
  }, [subs]);

  const toggleFullscreen = () => {
    const v = ref.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    const wrap = wrapRef.current;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (wrap?.requestFullscreen) {
      void wrap.requestFullscreen().catch(() => v?.webkitEnterFullscreen?.());
    } else {
      v?.webkitEnterFullscreen?.();
    }
  };

  return (
    <div ref={wrapRef} className="relative flex h-full w-full items-center justify-center bg-black">
      <video
        ref={ref}
        className="max-h-full max-w-full"
        style={{ aspectRatio: aspect }}
        poster={video.poster}
        playsInline
        preload="auto"
        muted={muted}
        onLoadedMetadata={(e) => {
          const v = e.currentTarget;
          if (v.videoWidth && v.videoHeight) setAspect(v.videoWidth / v.videoHeight);
          if (Number.isFinite(v.duration)) setDuration(v.duration);
          v.volume = volume;
        }}
        onWaiting={() => setBuffering(true)}
        onPlaying={() => {
          setBuffering(false);
          setPlaying(true);
          setEnded(false);
        }}
        onCanPlay={() => setBuffering(false)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          if (v.duration) setProgress(v.currentTime / v.duration);
        }}
        onEnded={() => {
          setEnded(true);
          setPlaying(false);
          onEnded();
        }}
        onError={onError}
      >
        {video.webm && <source src={video.webm} type="video/webm" />}
        <source src={video.mp4} type="video/mp4" />
        {video.subtitles && <track kind="subtitles" src={video.subtitles} srcLang="en" label={video.subtitlesLabel} default />}
      </video>

      {(buffering || needsTap) && (
        <button
          type="button"
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/40"
          onClick={play}
          aria-label="Play our movie"
        >
          {needsTap ? (
            <>
              <span className="btn-glow !h-20 !w-20 !rounded-full !p-0">
                <Play size={34} />
              </span>
              <span className="text-sm tracking-widest text-ivory/80">Play our movie</span>
            </>
          ) : (
            <ReelLoader />
          )}
        </button>
      )}

      <div className="movie-controls absolute inset-x-0 bottom-0 flex flex-col bg-gradient-to-t from-black/90 to-transparent px-2 pb-1">
        <input type="range" aria-label="Seek movie" className="w-full accent-[#ffcb9c]" disabled={!duration}
          aria-valuetext={`${Math.round(duration * progress)} of ${Math.round(duration)} seconds`}
          min={0} max={duration} step={0.1} value={duration * progress}
          onChange={event => {
            const seconds = Number(event.target.value);
            if (ref.current) ref.current.currentTime = seconds;
            setProgress(seconds / duration);
          }}/>
        <div className="flex items-center text-ivory">
          {ended ? (
            <button type="button" className="p-2" aria-label="Replay" onClick={() => { if (ref.current) ref.current.currentTime = 0; play(); }}>
              <RotateCcw size={20} />
            </button>
          ) : (
            <button type="button" className="p-2" aria-label={playing ? 'Pause' : 'Play'} onClick={() => (playing ? ref.current?.pause() : play())}>
              {playing ? <Pause size={20} /> : <Play size={20} />}
            </button>
          )}
          <button type="button" className="p-2" aria-label={muted ? 'Unmute' : 'Mute'} onClick={() => {
            if (!volume) setVolume(.5);
            else toggleMute();
          }}>
            {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            aria-label="Movie volume"
            className="movie-volume w-20 accent-[#ffcb9c]"
            onChange={e => setVolume(Number(e.target.value))}
          />
          <div className="flex-1" />
          {video.subtitles && (
            <button type="button" className={`p-2 ${subs ? 'text-gold' : ''}`} aria-label="Toggle subtitles" aria-pressed={subs} onClick={() => setSubs((s) => !s)}>
              <Captions size={20} />
            </button>
          )}
          <button type="button" className="p-2" aria-label="Fullscreen" onClick={toggleFullscreen}>
            <Maximize size={20} />
          </button>
          <button type="button" className="flex items-center gap-1 p-2 text-xs" onClick={onEnded}>
            Skip <SkipForward size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ───────────────────────────── Fallback slideshow ─────────────────────────────

const SLIDE_MS = 5600;

function Slide({ slide, index }: { slide: SlideConfig; index: number }) {
  const src = useImageSrc(slide.image, null);
  const reduced = useReducedMotion();
  const dir = index % 2 ? 1 : -1;
  return (
    <motion.div
      className="absolute inset-0 overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.2 }}
    >
      <motion.div
        className="absolute inset-[-6%]"
        initial={{ scale: 1.02, x: 0 }}
        animate={reduced ? {} : { scale: 1.14, x: dir * 18 }}
        transition={{ duration: SLIDE_MS / 1000 + 1.2, ease: 'linear' }}
      >
        {src ? (
          <img src={src} alt="" className="h-full w-full object-cover" />
        ) : (
          <SceneArt scene={slide.scene} />
        )}
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/40" />
      <div className="absolute inset-x-0 bottom-[14%] flex flex-col items-center gap-1 px-6 text-center">
        {slide.lines.map((line, i) => (
          <motion.p
            key={line}
            className="text-balance font-serif text-[clamp(1.25rem,5.6vw,1.875rem)] italic text-ivory drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
            initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ delay: 0.7 + i * 1.3, duration: 1 }}
          >
            {line}
          </motion.p>
        ))}
      </div>
    </motion.div>
  );
}

function FallbackSlideshow({ onEnded }: { onEnded: () => void }) {
  const { cinema } = personalization;
  const slides = cinema.fallbackSlides;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = slides.length + 1;
  const finishedRef = useRef(false);

  useEffect(() => {
    if (i >= total) {
      if (!finishedRef.current) {
        finishedRef.current = true;
        onEnded();
      }
      return;
    }
    if (paused) return;
    const id = window.setTimeout(() => setI((n) => n + 1), i === slides.length ? 6000 : SLIDE_MS);
    return () => window.clearTimeout(id);
  }, [i, paused, total, slides.length, onEnded]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      <AnimatePresence>
        {i < slides.length && <Slide key={i} slide={slides[i]} index={i} />}
        {i >= slides.length && (
          <motion.div
            key="tbc"
            className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.4 }}
          >
            <p className="text-gold-gradient font-display text-3xl font-bold tracking-[0.15em] sm:text-4xl">{cinema.toBeContinued}</p>
            <motion.p
              className="max-w-sm font-serif text-xl italic text-ivory/85"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.6, duration: 1.2 }}
            >
              {cinema.toBeContinuedLine}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute inset-x-0 top-0 flex gap-1 p-3">
        {Array.from({ length: total }, (_, k) => (
          <div key={k} className="h-0.5 flex-1 overflow-hidden rounded bg-ivory/20">
            <div className={`h-full bg-gold ${k < i ? 'w-full' : 'w-0'}`} />
          </div>
        ))}
      </div>
      <div className="absolute bottom-3 right-3 flex gap-2">
        <button type="button" className="btn-ghost !px-3 text-xs" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}>
          {paused ? <Play size={14} /> : <Pause size={14} />}
        </button>
        <button type="button" className="btn-ghost !px-3 text-xs" onClick={() => setI(total)}>
          Skip <SkipForward size={14} />
        </button>
      </div>
    </div>
  );
}
