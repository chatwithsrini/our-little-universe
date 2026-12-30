import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';

export function StoryDialog({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const box = ref.current!;
    box.showModal();
    return () => box.close();
  }, []);
  return (
    <dialog ref={ref} aria-label={title} className="story-dialog" onCancel={close}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div>
        <button type="button" className="story-icon" onClick={close} aria-label="Close"><X size={20}/></button>
        <h2>{title}</h2>
        {children}
      </div>
    </dialog>
  );
}
