import { Music, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { useAudio } from '../../audio/AudioManager';
import { StoryDialog } from './StoryDialog';

export function MusicControl() {
  const { musicEnabled, muted, volume, toggleMusic, toggleMute, setVolume } = useAudio();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="story-icon" onClick={() => setOpen(true)}
        aria-haspopup="dialog" aria-label="Music settings" title="Music settings">
        {muted || !volume || !musicEnabled ? <VolumeX size={20}/> : <Music size={20}/>}
      </button>
      {open && <StoryDialog title="Story sound" close={() => setOpen(false)}>
        <label>
          Volume <span>{muted ? 0 : Math.round(volume * 100)}%</span>
          <input type="range" min={0} max={1} step={0.05} value={muted ? 0 : volume}
            onChange={e => setVolume(Number(e.target.value))} aria-label="Volume"/>
        </label>
        <button type="button" className="btn-ghost" onClick={toggleMusic}>
          {musicEnabled ? <Pause size={17}/> : <Play size={17}/>}
          {musicEnabled ? 'Turn music off' : 'Turn music on'}
        </button>
        <button type="button" className="btn-ghost" onClick={() => {
          if (volume === 0) setVolume(0.5);
          else toggleMute();
        }}>
          {muted || !volume ? <Volume2 size={17}/> : <VolumeX size={17}/>}
          {muted || !volume ? 'Unmute story' : 'Mute story'}
        </button>
      </StoryDialog>}
    </>
  );
}
