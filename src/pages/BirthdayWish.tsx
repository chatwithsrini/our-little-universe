import { Download, LoaderCircle, Pencil } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { birthday } from '../config/birthday';
import { Editor, loadDraft, saveDraft } from './birthday/Editor';
import { Greeting } from './birthday/Greeting';
import { Wall } from './birthday/Wall';
import { download } from './birthday/download';

const music = '/audio/music/birthday-music.mp3';

export default function BirthdayWish() {
  const [card, setCard] = useState(loadDraft);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [resetDraft, setResetDraft] = useState<typeof card | null>(null);
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    document.title = `Happy Birthday, ${card.name}!`;
  }, [card.name]);

  useEffect(() => {
    if (!notice || busy) return;
    const timer = setTimeout(() => { setNotice(''); setResetDraft(null); }, resetDraft ? 10000 : 4500);
    return () => clearTimeout(timer);
  }, [notice, resetDraft, busy]);

  async function saveFile() {
    setResetDraft(null);
    setBusy(true);
    setNotice('Preparing your card…');
    try {
      await download(card, music);
      setNotice('Card ready! Send the HTML file to open in a browser.');
    } catch {
      setNotice('Couldn’t download the card. Check the photos and try again.');
    } finally {
      setBusy(false);
    }
  }

  function showWall() {
    const wall = root.current?.querySelector<HTMLElement>('.b-wall');
    wall?.focus({ preventScroll: true });
    wall?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  const draft = card !== birthday;
  return <main className="birthday-wish" ref={root}>
    <Greeting card={card} music={music} showWall={showWall} tools={<>
      <button className="b-pill b-edit" aria-haspopup="dialog" aria-label="Personalize" onClick={() => setEditing(true)}>
        <Pencil/><span>Personalize</span>
      </button>
      <button className="b-round" title="Download interactive card" aria-label="Download interactive card" disabled={busy} onClick={saveFile}>
        {busy ? <LoaderCircle/> : <Download/>}
      </button>
    </>}/>
    <Wall key={String(draft) + card.name} name={card.name} draft={draft}/>
    {editing && <Editor card={card} close={() => setEditing(false)} apply={next => {
      setResetDraft(next === birthday ? card : null);
      setCard(next);
      setEditing(false);
      setNotice(next === birthday ? 'Original card restored.' : 'Saved on this device. Download your card to send it.');
    }}/>}
    {notice && <div className="b-notice" role="status">{notice}
      {resetDraft && <button onClick={() => {
        try {
          saveDraft(resetDraft);
          setCard(resetDraft);
          setNotice('Your edits are back.');
        } catch {
          setNotice('Couldn’t restore the saved card. Check browser storage.');
        }
        setResetDraft(null);
      }}>Undo</button>}
    </div>}
  </main>;
}
