export type Difficulty = 'easy' | 'normal' | 'hard';
export type PuzzleSize = 2 | 3 | 4;
export type Level = 'low' | 'medium' | 'high';
export type MusicTrack =
  | 'opening'
  | 'cosmic'
  | 'birthday'
  | 'cinema'
  | 'letter'
  | 'suspense'
  | 'romantic'
  | 'finale';

export type SoundEffect =
  | 'click'
  | 'bowDraw'
  | 'bowRelease'
  | 'pop'
  | 'fail'
  | 'keypad'
  | 'error'
  | 'unlock'
  | 'heartbeat'
  | 'impact'
  | 'whoosh'
  | 'sparkle'
  | 'celebrate'
  | 'puzzlePlace'
  | 'puzzleComplete'
  | 'scratch'
  | 'envelope'
  | 'seal'
  | 'recordScratch'
  | 'boing'
  | 'firework';

export type VoiceoverKey = 'opening' | 'birthday' | 'letter' | 'finale';

export interface PersonDetails {
  lovedOneFullName: string;
  lovedOneNickname: string;
  yourName: string;
  /** ISO local date-time, e.g. "1998-12-03T06:30" (time is optional). */
  lovedOneDateOfBirth: string;
  anniversaryDate: string;
  birthdayYear: number;
  nextBirthdayYear: number;
}

export interface CupidConfig {
  openingLines: string[];
  title: string;
  instructions: string[];
  failureMessages: string[];
  successLines: string[];
  beginButton: string;
  difficulty: Difficulty;
  /** Optional image to replace the built-in animated Cupid illustration. */
  image: string | null;
}

export interface PinConfig {
  /** Four digits. Playful only — this is NOT real security. */
  code: string;
  hint: string;
  introLines: string[];
  failureMessages: string[];
  successLines: string[];
}

export interface CosmicConfig {
  universeLines: string[];
  soulsLines: string[];
  meetingLines: string[];
  portalPrompt: string;
}

export interface BirthdayConfig {
  heading: string;
  introLines: string[];
  counterLabels: {
    years: string;
    months: string;
    days: string;
    hours: string;
    minutes: string;
    seconds: string;
  };
  makeWishButton: string;
  cakeLines: string[];
  candleCount: number;
  wishLines: string[];
  nextButton: string;
}

export interface PuzzleItem {
  id: string;
  enabled: boolean;
  title: string;
  /** Your photo. If it fails to load, the fallback illustration is used. */
  image: string;
  fallback: string;
  caption: string;
}

export interface PuzzleConfig {
  title: string;
  introLines: string[];
  defaultSize: PuzzleSize;
  /** Show the 2×2 / 3×3 / 4×4 picker; when false, defaultSize is always used. */
  allowSizeChoice: boolean;
  items: PuzzleItem[];
  finaleLines: string[];
}

export interface TicketConfig {
  admit: string;
  badge: string;
  movieTitle: string;
  tagline: string;
  /** Poster artwork at the top of the ticket; hidden if it fails to load. */
  poster: string | null;
  /** null = her birthday, e.g. "Sun · 29 Nov 2026". */
  date: string | null;
  showtime: string;
  screen: string;
  row: string;
  seat: string;
  genre: string;
  duration: string;
  ticketNumber: string;
  readyLine: string;
  button: string;
}

export interface SlideConfig {
  image: string | null;
  scene: 'city' | 'meet' | 'love' | 'adventure' | 'sunrise' | 'fireworks';
  lines: string[];
}

export interface CinemaConfig {
  entranceLines: string[];
  takeSeatButton: string;
  productionName: string;
  presents: string;
  title: string;
  tagline: string;
  video: {
    enabled: boolean;
    mp4: string;
    webm: string | null;
    poster: string;
    /** Optional WebVTT subtitles, e.g. "/videos/our-love-story.vtt". */
    subtitles: string | null;
    subtitlesLabel: string;
  };
  fallbackSlides: SlideConfig[];
  toBeContinued: string;
  toBeContinuedLine: string;
  afterLines: string[];
  button: string;
}

export interface LetterConfig {
  introLines: string[];
  envelopeTo: string;
  envelopeFrom: string;
  /** Paragraphs separated by blank lines. */
  body: string;
  signatureLead: string;
  signature: string;
  postscript: string[];
  typewriterCharsPerSecond: number;
  button: string;
}

export interface ForeverConfig {
  introLines: string[];
  question: string;
  subtitle: string;
  yesLabel: string;
  noLabel: string;
  /** One message per escape. Length defines nothing — see gameplay.yesEscapeCount. */
  yesEscapeMessages: string[];
  finalLines: string[];
  finalYesLabel: string;
  continueWithoutLabel: string;
  noReactions: string[];
  tryAgainLabel: string;
  skipToCelebrationLabel: string;
  celebrationLines: string[];
  transitionLines: string[];
}

export interface FinaleConfig {
  durationSeconds: number;
  thisYearLine: string;
  nextYearLine: string;
  heading: string;
  line2026: string;
  line2027: string;
  nextBirthdayLine: string;
  comingSoonPrefix: string;
  adventureLine: string;
  signatureLead: string;
  signature: string;
  promiseAcceptedLine: string;
  babyNickname: string;
  /** "YYYY-MM" */
  arrivalStart: string;
  arrivalEnd: string;
  /** Optional illustration; the built-in silhouette is used if missing. */
  illustration: string | null;
}

export interface AudioConfig {
  /** When a music file is missing, play a gentle generated soundtrack instead. */
  generatedFallbackMusic: boolean;
  defaultVolume: number;
  music: Record<MusicTrack, string | null>;
  /** Optional files; built-in synthesized effects are used when null or missing. */
  effects: Partial<Record<SoundEffect, string | null>>;
  voiceovers: Partial<Record<VoiceoverKey, string | null>>;
}

export interface GameplayConfig {
  yesEscapeCount: number;
  particleDensity: Level | 'auto';
  animationIntensity: Level;
  /** 'auto' follows the device's "reduce motion" setting. */
  reducedMotion: 'auto' | 'always' | 'never';
  allowSkip: boolean;
  enableMicrophone: boolean;
  showProgressStars: boolean;
  transitionPhrases: Partial<Record<StageId, string>>;
}

export type StageId =
  | 'cupid'
  | 'pin'
  | 'cosmic'
  | 'birthday'
  | 'puzzle'
  | 'cinema'
  | 'letter'
  | 'forever'
  | 'finale';

export interface PersonalizationConfig {
  person: PersonDetails;
  loading: { line: string; beginButton: string; resumeButton: string };
  cupid: CupidConfig;
  pin: PinConfig;
  cosmic: CosmicConfig;
  birthday: BirthdayConfig;
  puzzles: PuzzleConfig;
  ticket: TicketConfig;
  cinema: CinemaConfig;
  letter: LetterConfig;
  forever: ForeverConfig;
  finale: FinaleConfig;
  audio: AudioConfig;
  gameplay: GameplayConfig;
}
