import { SkipForward } from 'lucide-react';
import { personalization } from '../../config/personalization';

interface Props {
  onSkip: () => void;
  label?: string;
}

export function SkipButton({ onSkip, label = 'Skip' }: Props) {
  if (!personalization.gameplay.allowSkip) return null;
  return (
    <button type="button" onClick={onSkip} className="btn-ghost">
      {label}
      <SkipForward size={15} aria-hidden="true" />
    </button>
  );
}
