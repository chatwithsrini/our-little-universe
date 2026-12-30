import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { useStage } from '../../state/StageManager';
import { StoryDialog } from './StoryDialog';

export function RestartButton() {
  const { restart, stageIndex } = useStage();
  const [confirming, setConfirming] = useState(false);
  if (stageIndex === 0) return <span/>;
  const close = () => setConfirming(false);
  return (
    <>
      <button type="button" className="story-icon" aria-label="Restart the experience" title="Restart story"
        aria-haspopup="dialog" onClick={() => setConfirming(true)}>
        <RotateCcw size={18}/>
      </button>
      {confirming && <StoryDialog title="Start over?" close={close}>
        <p>Starting again will clear your chapter progress in this tab.</p>
        <button type="button" className="btn-glow" onClick={close}>Keep my place</button>
        <button type="button" className="btn-ghost" onClick={() => { close(); restart(); }}>Restart story</button>
      </StoryDialog>}
    </>
  );
}
