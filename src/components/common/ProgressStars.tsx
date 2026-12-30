import { STAGES, useStage } from '../../state/StageManager';
import type { StageId } from '../../types/config';

export const chapterNames: Record<StageId, string> = {
  cupid: 'Cupid’s arrow', pin: 'Our secret', cosmic: 'Two stars',
  birthday: 'Your birthday', puzzle: 'Pieces of us', cinema: 'Our cinema',
  letter: 'A letter for you', forever: 'One question', finale: 'Our next chapter',
};

export function ProgressStars() {
  const { stage, stageIndex } = useStage();
  return (
    <div className="chapter-progress" role="status">
      <span>{chapterNames[stage]} <b>{stageIndex + 1} / {STAGES.length}</b></span>
      <div aria-hidden="true">
        {STAGES.map((id, i) => <i key={id} className={i <= stageIndex ? 'lit' : ''} />)}
      </div>
    </div>
  );
}
