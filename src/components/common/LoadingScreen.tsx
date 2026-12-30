import { ArrowRight, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAudio } from '../../audio/AudioManager';
import { personalization } from '../../config/personalization';
import { STAGES, useStage } from '../../state/StageManager';
import { chapterNames } from './ProgressStars';

/** A star chart, drawn in the same coordinate space at every screen size. */
function Moon() {
  return (
    <svg className="story-moon" viewBox="0 0 360 190" aria-hidden="true">
      <defs>
        <linearGradient id="moonlight" x2=".5" y2="1">
          <stop stopColor="#fffcee"/><stop offset=".53" stopColor="#ffdf9d"/><stop offset="1" stopColor="#f0a27a"/>
        </linearGradient>
        <path id="glint" d="M0-13Q1-1 9 0Q1 1 0 13Q-1 1-9 0Q-1-1 0-13Z" fill="#fff3c6"/>
      </defs>
      <g stroke="#ffcf96" strokeWidth=".7" fill="none">
        <circle cx="180" cy="95" r="89" opacity=".28" strokeDasharray="1 5"/>
        <circle cx="180" cy="95" r="76" opacity=".24"/>
        <ellipse cx="180" cy="95" rx="157" ry="43" transform="rotate(-16 180 95)" opacity=".58"/>
        <path d="M17 74L56 61L77 92M272 101L299 133L345 122" opacity=".5"/>
      </g>
      <path d="M204 38A62 62 0 1 0 241 111A52 52 0 0 1 204 38" fill="url(#moonlight)"/>
      <g fill="#ffda99">{[[17,74],[56,61],[77,92],[272,101],[299,133],[345,122],[114,56],[160,171],[259,58]].map(([cx,cy]) =>
        <circle key={cx} cx={cx} cy={cy} r="2"/>)}</g>
      <use href="#glint" x="195" y="83"/>
      <use href="#glint" x="323" y="45"/>
      <use href="#glint" x="44" y="145"/>
      <use href="#glint" transform="translate(224 64) scale(.52)"/>
      <use href="#glint" transform="translate(105 56) scale(.6)"/>
      <use href="#glint" transform="translate(277 147) scale(.6)"/>
    </svg>
  );
}

export function LoadingScreen({ onBegin }: { onBegin: () => void }) {
  const { stage, stageIndex, hasProgress } = useStage();
  const { muted, toggleMute, volume, setVolume } = useAudio();
  const { loading, person } = personalization;
  return (
    <motion.div className="scene story-cover z-[70]" exit={{ opacity: 0 }} transition={{ duration: .22 }}>
      <Moon/>
      <p className="dedication">For {person.lovedOneFullName}</p>
      <h1>Our Little<br/><em>Universe</em></h1>
      <p className="story-subtitle">{hasProgress
        ? `Chapter ${stageIndex + 1} of ${STAGES.length} · ${chapterNames[stage]}`
        : loading.line}</p>
      <button type="button" className="btn-glow" onClick={onBegin}>
        {hasProgress ? loading.resumeButton : loading.beginButton}<ArrowRight size={19}/>
      </button>
      <button type="button" className="cover-sound" aria-pressed={!muted && volume > 0}
        onClick={() => volume ? toggleMute() : setVolume(.5)}>
        {muted || !volume ? <VolumeX size={17}/> : <Volume2 size={17}/>}
        Sound {muted || !volume ? 'off' : 'on'}
      </button>
    </motion.div>
  );
}
