import type { MusicTrack, SoundEffect } from '../types/config';

const midiToFreq = (m: number) => 440 * 2 ** ((m - 69) / 12);

function tone(
  ctx: AudioContext,
  out: AudioNode,
  opts: {
    freq: number;
    to?: number;
    start?: number;
    dur: number;
    type?: OscillatorType;
    gain?: number;
    attack?: number;
    vibrato?: number;
  },
) {
  const t = ctx.currentTime + (opts.start ?? 0);
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = opts.type ?? 'sine';
  osc.frequency.setValueAtTime(opts.freq, t);
  if (opts.to) osc.frequency.exponentialRampToValueAtTime(Math.max(1, opts.to), t + opts.dur);
  const peak = opts.gain ?? 0.2;
  const attack = opts.attack ?? 0.005;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + opts.dur);
  if (opts.vibrato) {
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 6;
    lfoGain.gain.value = opts.vibrato;
    lfo.connect(lfoGain).connect(osc.frequency);
    lfo.start(t);
    lfo.stop(t + opts.dur + 0.05);
  }
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + opts.dur + 0.05);
}

let noiseBuffer: AudioBuffer | null = null;
function getNoise(ctx: AudioContext) {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  noiseBuffer = buffer;
  return buffer;
}

function noise(
  ctx: AudioContext,
  out: AudioNode,
  opts: {
    start?: number;
    dur: number;
    gain?: number;
    filter?: BiquadFilterType;
    freq?: number;
    freqTo?: number;
    q?: number;
    attack?: number;
  },
) {
  const t = ctx.currentTime + (opts.start ?? 0);
  const src = ctx.createBufferSource();
  src.buffer = getNoise(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = opts.filter ?? 'lowpass';
  filter.frequency.setValueAtTime(opts.freq ?? 1000, t);
  if (opts.freqTo) filter.frequency.exponentialRampToValueAtTime(opts.freqTo, t + opts.dur);
  filter.Q.value = opts.q ?? 1;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(opts.gain ?? 0.1, t + (opts.attack ?? 0.01));
  g.gain.exponentialRampToValueAtTime(0.0001, t + opts.dur);
  src.connect(filter).connect(g).connect(out);
  src.start(t, Math.random());
  src.stop(t + opts.dur + 0.05);
}

/** Gentle, procedurally generated sound effects (no files required). */
export function playSynthEffect(ctx: AudioContext, out: AudioNode, name: SoundEffect) {
  switch (name) {
    case 'click':
      tone(ctx, out, { freq: 1200, dur: 0.06, gain: 0.08 });
      break;
    case 'keypad':
      tone(ctx, out, { freq: 880, dur: 0.09, type: 'triangle', gain: 0.1 });
      tone(ctx, out, { freq: 1760, dur: 0.05, gain: 0.03 });
      break;
    case 'bowDraw':
      noise(ctx, out, { dur: 0.35, gain: 0.05, filter: 'bandpass', freq: 400, freqTo: 1400, q: 8, attack: 0.1 });
      break;
    case 'bowRelease':
      tone(ctx, out, { freq: 240, to: 110, dur: 0.25, type: 'triangle', gain: 0.14 });
      noise(ctx, out, { dur: 0.35, gain: 0.08, filter: 'bandpass', freq: 2500, freqTo: 600, q: 2 });
      break;
    case 'whoosh':
      noise(ctx, out, { dur: 0.7, gain: 0.09, filter: 'bandpass', freq: 300, freqTo: 2400, q: 1.5, attack: 0.25 });
      break;
    case 'pop':
      tone(ctx, out, { freq: 700, to: 140, dur: 0.14, gain: 0.22 });
      noise(ctx, out, { dur: 0.08, gain: 0.18, filter: 'highpass', freq: 1500 });
      break;
    case 'fail':
      [392, 370, 349].forEach((f, i) =>
        tone(ctx, out, { freq: f, start: i * 0.28, dur: 0.26, type: 'sawtooth', gain: 0.045, attack: 0.03 }),
      );
      tone(ctx, out, { freq: 330, start: 0.84, dur: 0.7, type: 'sawtooth', gain: 0.045, attack: 0.03, vibrato: 8 });
      break;
    case 'error':
      tone(ctx, out, { freq: 196, dur: 0.12, type: 'triangle', gain: 0.12 });
      tone(ctx, out, { freq: 165, start: 0.14, dur: 0.18, type: 'triangle', gain: 0.12 });
      break;
    case 'unlock':
      [84, 88, 91, 96].forEach((m, i) =>
        tone(ctx, out, { freq: midiToFreq(m), start: i * 0.09, dur: 0.9, type: 'triangle', gain: 0.08 }),
      );
      noise(ctx, out, { start: 0.3, dur: 0.8, gain: 0.03, filter: 'highpass', freq: 6000, attack: 0.2 });
      break;
    case 'heartbeat':
      tone(ctx, out, { freq: 75, to: 45, dur: 0.16, gain: 0.55, attack: 0.01 });
      tone(ctx, out, { freq: 68, to: 40, start: 0.24, dur: 0.14, gain: 0.4, attack: 0.01 });
      break;
    case 'impact':
      tone(ctx, out, { freq: 95, to: 30, dur: 1.4, gain: 0.4, attack: 0.01 });
      noise(ctx, out, { dur: 1.2, gain: 0.12, filter: 'lowpass', freq: 600, freqTo: 80 });
      break;
    case 'sparkle':
      for (let i = 0; i < 6; i++) {
        tone(ctx, out, { freq: 2000 + Math.random() * 2400, start: i * 0.06, dur: 0.25, gain: 0.03 });
      }
      break;
    case 'celebrate':
      [72, 76, 79, 84].forEach((m, i) =>
        tone(ctx, out, { freq: midiToFreq(m), start: i * 0.11, dur: 0.5, type: 'triangle', gain: 0.08 }),
      );
      [72, 76, 79, 84, 88].forEach((m) =>
        tone(ctx, out, { freq: midiToFreq(m), start: 0.5, dur: 1.6, type: 'triangle', gain: 0.045, attack: 0.05 }),
      );
      break;
    case 'puzzlePlace':
      tone(ctx, out, { freq: midiToFreq(84 + Math.floor(Math.random() * 3) * 2), dur: 0.5, gain: 0.08 });
      tone(ctx, out, { freq: midiToFreq(91), start: 0.05, dur: 0.4, gain: 0.03 });
      break;
    case 'puzzleComplete':
      [72, 76, 79, 83, 84, 88].forEach((m, i) =>
        tone(ctx, out, { freq: midiToFreq(m), start: i * 0.08, dur: 1.2, type: 'triangle', gain: 0.06 }),
      );
      break;
    case 'scratch':
      noise(ctx, out, { dur: 0.07, gain: 0.035, filter: 'highpass', freq: 2500 });
      break;
    case 'envelope':
      noise(ctx, out, { dur: 0.45, gain: 0.06, filter: 'bandpass', freq: 1800, freqTo: 900, q: 0.7, attack: 0.08 });
      break;
    case 'seal':
      noise(ctx, out, { dur: 0.05, gain: 0.25, filter: 'highpass', freq: 1200 });
      tone(ctx, out, { freq: 320, to: 90, dur: 0.1, gain: 0.12 });
      break;
    case 'recordScratch':
      noise(ctx, out, { dur: 0.18, gain: 0.18, filter: 'bandpass', freq: 2400, freqTo: 400, q: 3 });
      noise(ctx, out, { start: 0.16, dur: 0.22, gain: 0.15, filter: 'bandpass', freq: 500, freqTo: 2200, q: 3 });
      break;
    case 'boing':
      tone(ctx, out, { freq: 180, to: 520, dur: 0.18, gain: 0.1 });
      tone(ctx, out, { freq: 520, to: 260, start: 0.16, dur: 0.3, gain: 0.08, vibrato: 30 });
      break;
    case 'firework':
      noise(ctx, out, { dur: 0.9, gain: 0.09, filter: 'lowpass', freq: 900, freqTo: 120 });
      for (let i = 0; i < 5; i++) {
        noise(ctx, out, { start: 0.25 + Math.random() * 0.5, dur: 0.04, gain: 0.04, filter: 'highpass', freq: 4000 });
      }
      break;
  }
}

// ─────────────────────── Generative background music ───────────────────────

interface Mood {
  bpm: number;
  beatsPerChord: number;
  chords: number[][];
  padGain: number;
  padWave: OscillatorType;
  padCutoff: number;
  arp: { density: number; octave: number; gain: number; decay: number } | null;
  bass: boolean;
  pulse?: boolean;
  melody?: [number | null, number][];
}

const C = [48, 55, 60, 64];
const F = [41, 53, 57, 60];
const G = [43, 50, 55, 59];

const MOODS: Record<MusicTrack, Mood> = {
  opening: {
    bpm: 66,
    beatsPerChord: 8,
    chords: [[48, 55, 59, 64], [45, 52, 55, 60], [41, 48, 52, 57], [43, 50, 55, 62]],
    padGain: 0.05,
    padWave: 'triangle',
    padCutoff: 1400,
    arp: { density: 0.5, octave: 24, gain: 0.035, decay: 1.4 },
    bass: true,
  },
  cosmic: {
    bpm: 52,
    beatsPerChord: 8,
    chords: [[38, 45, 53, 57, 64], [34, 46, 50, 57], [36, 48, 52, 57], [43, 50, 58, 62]],
    padGain: 0.055,
    padWave: 'sawtooth',
    padCutoff: 900,
    arp: { density: 0.25, octave: 24, gain: 0.03, decay: 2.2 },
    bass: true,
  },
  birthday: {
    bpm: 96,
    beatsPerChord: 4,
    chords: [[41, 53, 57, 60], [40, 52, 55, 60], [38, 50, 53, 57], [34, 50, 53, 58]],
    padGain: 0.04,
    padWave: 'triangle',
    padCutoff: 2000,
    arp: { density: 0.8, octave: 12, gain: 0.04, decay: 0.7 },
    bass: true,
  },
  cinema: {
    bpm: 60,
    beatsPerChord: 8,
    chords: [[45, 52, 57, 60], [41, 53, 57, 60], [36, 52, 55, 60], [43, 50, 55, 59]],
    padGain: 0.055,
    padWave: 'sawtooth',
    padCutoff: 1100,
    arp: { density: 0.35, octave: 12, gain: 0.035, decay: 1.8 },
    bass: true,
  },
  letter: {
    bpm: 62,
    beatsPerChord: 8,
    chords: [[48, 55, 59, 64], [45, 52, 55, 60], [41, 48, 52, 57], [43, 50, 53, 59]],
    padGain: 0.025,
    padWave: 'sine',
    padCutoff: 900,
    arp: { density: 0.7, octave: 12, gain: 0.05, decay: 2.4 },
    bass: true,
  },
  suspense: {
    bpm: 72,
    beatsPerChord: 8,
    chords: [[45, 52, 57], [45, 52, 57], [41, 48, 53], [40, 47, 52, 56]],
    padGain: 0.05,
    padWave: 'sawtooth',
    padCutoff: 600,
    arp: null,
    bass: false,
    pulse: true,
  },
  romantic: {
    bpm: 70,
    beatsPerChord: 8,
    chords: [[38, 50, 54, 57], [37, 49, 52, 57], [35, 47, 50, 54], [31, 47, 50, 55]],
    padGain: 0.05,
    padWave: 'triangle',
    padCutoff: 1600,
    arp: { density: 0.6, octave: 24, gain: 0.035, decay: 1.6 },
    bass: true,
  },
  finale: {
    bpm: 84,
    beatsPerChord: 4,
    // "Twinkle, Twinkle, Little Star" (traditional, public domain) as a music box
    chords: [C, F, F, G, C, G, C, G, C, F, F, G],
    padGain: 0.025,
    padWave: 'sine',
    padCutoff: 900,
    arp: null,
    bass: true,
    melody: [
      [72, 1], [72, 1], [79, 1], [79, 1], [81, 1], [81, 1], [79, 2],
      [77, 1], [77, 1], [76, 1], [76, 1], [74, 1], [74, 1], [72, 2],
      [79, 1], [79, 1], [77, 1], [77, 1], [76, 1], [76, 1], [74, 2],
      [79, 1], [79, 1], [77, 1], [77, 1], [76, 1], [76, 1], [74, 2],
      [72, 1], [72, 1], [79, 1], [79, 1], [81, 1], [81, 1], [79, 2],
      [77, 1], [77, 1], [76, 1], [76, 1], [74, 1], [74, 1], [72, 2],
    ],
  },
};

export class GenerativeTrack {
  readonly output: GainNode;
  private ctx: AudioContext;
  private mood: Mood;
  private timer: number | null = null;
  private nextBeatTime = 0;
  private beat = 0;
  private melodyIndex = 0;
  private melodyNextTime = 0;
  private nodes = new Set<AudioScheduledSourceNode>();
  private filter: BiquadFilterNode;

  constructor(ctx: AudioContext, destination: AudioNode, track: MusicTrack) {
    this.ctx = ctx;
    this.mood = MOODS[track];
    this.output = ctx.createGain();
    this.output.gain.value = 0;
    this.filter = ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = this.mood.padCutoff;
    this.filter.connect(this.output);
    this.output.connect(destination);
  }

  start() {
    this.nextBeatTime = this.ctx.currentTime + 0.1;
    this.melodyNextTime = this.nextBeatTime;
    this.timer = window.setInterval(() => this.schedule(), 120);
    this.schedule();
  }

  stop() {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
    this.nodes.forEach((n) => {
      try {
        n.stop();
      } catch {
        /* already stopped */
      }
    });
    this.nodes.clear();
    this.output.disconnect();
  }

  private track(node: AudioScheduledSourceNode) {
    this.nodes.add(node);
    node.onended = () => this.nodes.delete(node);
  }

  private schedule() {
    const beatDur = 60 / this.mood.bpm;
    const horizon = this.ctx.currentTime + 0.4;
    while (this.nextBeatTime < horizon) {
      this.scheduleBeat(this.nextBeatTime, beatDur);
      this.nextBeatTime += beatDur;
      this.beat++;
    }
    if (this.mood.melody) {
      while (this.melodyNextTime < horizon) {
        const [note, beats] = this.mood.melody[this.melodyIndex];
        if (note !== null) this.musicBox(note, this.melodyNextTime);
        this.melodyNextTime += beats * beatDur;
        this.melodyIndex = (this.melodyIndex + 1) % this.mood.melody.length;
      }
    }
  }

  private scheduleBeat(time: number, beatDur: number) {
    const { beatsPerChord, chords } = this.mood;
    const chordIndex = Math.floor(this.beat / beatsPerChord) % chords.length;
    const chord = chords[chordIndex];
    const beatInChord = this.beat % beatsPerChord;

    if (beatInChord === 0) {
      const chordDur = beatsPerChord * beatDur;
      chord.forEach((note, i) => this.pad(note, time, chordDur, i));
      if (this.mood.bass) this.pluck(chord[0] - 12, time, chordDur * 0.9, 0.06, 'sine');
    }
    if (this.mood.pulse) {
      this.pluck(chord[0] - 12, time, 0.25, beatInChord % 2 === 0 ? 0.09 : 0.05, 'sine');
    }
    const arp = this.mood.arp;
    if (arp) {
      for (let half = 0; half < 2; half++) {
        if (Math.random() > arp.density) continue;
        const step = (beatInChord * 2 + half) % chord.length;
        const tones = chord.slice(1);
        const note = tones[step % tones.length] + arp.octave;
        this.pluck(note, time + half * (beatDur / 2), arp.decay, arp.gain, 'triangle');
      }
    }
  }

  private pad(note: number, time: number, dur: number, index: number) {
    const ctx = this.ctx;
    const g = ctx.createGain();
    const attack = Math.min(1.5, dur * 0.3);
    const release = 1.8;
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(this.mood.padGain, time + attack);
    g.gain.setValueAtTime(this.mood.padGain, time + dur);
    g.gain.linearRampToValueAtTime(0.0001, time + dur + release);
    g.connect(this.filter);
    [-6, 6].forEach((detune) => {
      const osc = ctx.createOscillator();
      osc.type = this.mood.padWave;
      osc.frequency.value = midiToFreq(note);
      osc.detune.value = detune + index;
      osc.connect(g);
      osc.start(time);
      osc.stop(time + dur + release + 0.1);
      this.track(osc);
    });
  }

  private pluck(note: number, time: number, decay: number, gain: number, type: OscillatorType) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = midiToFreq(note);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.exponentialRampToValueAtTime(gain, time + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, time + decay);
    osc.connect(g).connect(this.output);
    osc.start(time);
    osc.stop(time + decay + 0.05);
    this.track(osc);
  }

  private musicBox(note: number, time: number) {
    this.pluck(note, time, 1.6, 0.06, 'sine');
    this.pluck(note + 12, time, 0.6, 0.015, 'sine');
  }
}
