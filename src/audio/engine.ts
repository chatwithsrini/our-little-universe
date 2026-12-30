import type { AudioConfig, MusicTrack, SoundEffect, VoiceoverKey } from '../types/config';
import { GenerativeTrack, playSynthEffect } from './synth';

interface ActiveTrack {
  name: MusicTrack;
  output: GainNode;
  stop: () => void;
}

const probeCache = new Map<string, Promise<boolean>>();

/** True when the URL serves real media (not a 404 or the SPA's index.html). */
export function probeMedia(url: string, kind: 'audio' | 'video'): Promise<boolean> {
  const key = `${kind}:${url}`;
  let cached = probeCache.get(key);
  if (!cached) {
    cached = fetch(url, { method: 'HEAD' })
      .then((res) => {
        const type = res.headers.get('content-type') ?? '';
        return res.ok && (type.startsWith(kind) || type === 'application/octet-stream' || type.includes('mp4'));
      })
      .catch(() => false);
    probeCache.set(key, cached);
  }
  return cached;
}

const FADE = 2.2;

/**
 * Plays soundtracks with crossfades and sound effects. All audio flows through
 * Web Audio gain nodes so volume and fades also work on iOS Safari.
 */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private current: ActiveTrack | null = null;
  private desired: MusicTrack | null = null;
  private requestId = 0;
  private buffers = new Map<string, Promise<AudioBuffer | null>>();
  private config: AudioConfig;
  private volume: number;
  private muted = false;
  private musicEnabled = true;
  private videoPaused = false;
  private voiceDucked = false;

  constructor(config: AudioConfig, volume: number) {
    this.config = config;
    this.volume = volume;
  }

  get unlocked() {
    return this.ctx !== null && this.ctx.state === 'running';
  }

  /** Must be called from a user gesture (tap / click / key). */
  unlock() {
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      const ctx = new Ctor();
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.ratio.value = 4;
      const master = ctx.createGain();
      const musicBus = ctx.createGain();
      const sfxBus = ctx.createGain();
      sfxBus.gain.value = 0.9;
      musicBus.connect(master);
      sfxBus.connect(master);
      master.connect(compressor).connect(ctx.destination);
      this.ctx = ctx;
      this.master = master;
      this.musicBus = musicBus;
      this.sfxBus = sfxBus;
      this.applyMaster(0);
      this.applyMusicBus(0);
      document.addEventListener('visibilitychange', this.onVisibility);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    if (this.desired && (!this.current || this.current.name !== this.desired)) {
      const track = this.desired;
      this.desired = null;
      this.playMusic(track);
    }
  }

  dispose() {
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.requestId++;
    this.current?.stop();
    this.current = this.desired = null;
    this.buffers.clear();
    if (this.ctx) void this.ctx.close();
    this.ctx = this.master = this.musicBus = this.sfxBus = null;
  }

  private onVisibility = () => {
    if (!this.ctx) return;
    if (document.hidden) void this.ctx.suspend();
    else void this.ctx.resume();
  };

  setVolume(volume: number) {
    this.volume = volume;
    this.applyMaster(0.15);
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    this.applyMaster(0.2);
  }

  setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    this.applyMusicBus(0.8);
  }

  pauseForVideo() {
    this.videoPaused = true;
    this.applyMusicBus(0.8);
  }

  resumeAfterVideo() {
    this.videoPaused = false;
    this.applyMusicBus(2);
  }

  private applyMaster(ramp: number) {
    if (!this.ctx || !this.master) return;
    const target = this.muted ? 0 : this.volume;
    const p = this.master.gain;
    p.cancelScheduledValues(this.ctx.currentTime);
    p.setValueAtTime(p.value, this.ctx.currentTime);
    p.linearRampToValueAtTime(target, this.ctx.currentTime + ramp);
  }

  private applyMusicBus(ramp: number) {
    if (!this.ctx || !this.musicBus) return;
    let target = this.musicEnabled && !this.videoPaused ? 0.8 : 0;
    if (this.voiceDucked) target *= 0.3;
    const p = this.musicBus.gain;
    p.cancelScheduledValues(this.ctx.currentTime);
    p.setValueAtTime(p.value, this.ctx.currentTime);
    p.linearRampToValueAtTime(target, this.ctx.currentTime + ramp);
  }

  playMusic(name: MusicTrack) {
    if (!this.ctx || !this.musicBus) {
      this.desired = name;
      return;
    }
    if (this.current?.name === name) return;
    const id = ++this.requestId;
    const src = this.config.music[name];
    const resolve = src ? probeMedia(src, 'audio') : Promise.resolve(false);
    void resolve.then((available) => {
      if (id !== this.requestId || !this.ctx || !this.musicBus) return;
      let next: ActiveTrack | null = null;
      if (available && src) next = this.createFileTrack(name, src);
      else if (this.config.generatedFallbackMusic) next = this.createGenerativeTrack(name);
      this.crossfadeTo(next);
    });
  }

  stopMusic() {
    this.requestId++;
    this.desired = null;
    if (this.ctx) this.crossfadeTo(null);
  }

  private crossfadeTo(next: ActiveTrack | null) {
    const ctx = this.ctx!;
    const now = ctx.currentTime;
    const prev = this.current;
    if (prev) {
      const g = prev.output.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      g.linearRampToValueAtTime(0, now + FADE);
      window.setTimeout(() => prev.stop(), FADE * 1000 + 200);
    }
    this.current = next;
    if (next) {
      const g = next.output.gain;
      g.setValueAtTime(0, now);
      g.linearRampToValueAtTime(1, now + FADE);
    }
  }

  private createGenerativeTrack(name: MusicTrack): ActiveTrack {
    const track = new GenerativeTrack(this.ctx!, this.musicBus!, name);
    track.start();
    return { name, output: track.output, stop: () => track.stop() };
  }

  private createFileTrack(name: MusicTrack, src: string): ActiveTrack {
    const ctx = this.ctx!;
    const el = new Audio();
    el.src = src;
    el.loop = true;
    el.preload = 'auto';
    el.crossOrigin = 'anonymous';
    const output = ctx.createGain();
    output.gain.value = 0;
    try {
      ctx.createMediaElementSource(el).connect(output);
    } catch {
      /* element already connected */
    }
    output.connect(this.musicBus!);
    void el.play().catch(() => {
      /* autoplay blocked: next unlock() resumes the context */
    });
    return {
      name,
      output,
      stop: () => {
        el.pause();
        el.removeAttribute('src');
        el.load();
        output.disconnect();
      },
    };
  }

  sfx(name: SoundEffect) {
    if (!this.ctx || !this.sfxBus || this.ctx.state !== 'running') return;
    const src = this.config.effects[name];
    if (!src) {
      playSynthEffect(this.ctx, this.sfxBus, name);
      return;
    }
    void this.loadBuffer(src).then((buffer) => {
      if (!this.ctx || !this.sfxBus) return;
      if (!buffer) {
        playSynthEffect(this.ctx, this.sfxBus, name);
        return;
      }
      const node = this.ctx.createBufferSource();
      node.buffer = buffer;
      node.connect(this.sfxBus);
      node.start();
    });
  }

  private loadBuffer(src: string) {
    let p = this.buffers.get(src);
    if (!p) {
      p = probeMedia(src, 'audio')
        .then((ok) => (ok ? fetch(src).then((r) => r.arrayBuffer()) : null))
        .then((data) => (data && this.ctx ? this.ctx.decodeAudioData(data) : null))
        .catch(() => null);
      this.buffers.set(src, p);
    }
    return p;
  }

  /** Plays an optional personal voice-over, softly ducking the music. */
  playVoiceover(key: VoiceoverKey) {
    const src = this.config.voiceovers[key];
    if (!src || !this.ctx || !this.master) return;
    void probeMedia(src, 'audio').then((ok) => {
      if (!ok || !this.ctx || !this.master) return;
      const el = new Audio(src);
      const gain = this.ctx.createGain();
      try {
        this.ctx.createMediaElementSource(el).connect(gain);
      } catch {
        return;
      }
      gain.connect(this.master);
      this.voiceDucked = true;
      this.applyMusicBus(0.6);
      const done = () => {
        this.voiceDucked = false;
        this.applyMusicBus(1.5);
        gain.disconnect();
      };
      el.addEventListener('ended', done, { once: true });
      el.addEventListener('error', done, { once: true });
      void el.play().catch(done);
    });
  }
}
