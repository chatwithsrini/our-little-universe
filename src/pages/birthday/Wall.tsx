import { ArrowUp, MessageCircleHeart } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Modal } from './Greeting';
import { Heart } from './Artwork';

type Wish = { id: string; sender: string; message: string };
type Mode = 'loading' | 'shared' | 'local' | 'error';

export function Wall({ name, draft }: { name: string; draft: boolean }) {
  const key = 'wishly:notes:' + (draft ? 'draft:' : 'site:') + name;
  const [notes, setNotes] = useState<Wish[]>([]);
  const [mode, setMode] = useState<Mode>('loading');
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [sender, setSender] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');
  const [attempt, setAttempt] = useState(0);
  const version = useRef(0);
  const wall = useRef<HTMLElement>(null);

  useEffect(() => {
    let cancelled = false;
    let localOnly = false;
    let visible = false;
    let pending = false;
    const controller = new AbortController();
    function local() {
      localOnly = true;
      const stored = JSON.parse(localStorage.getItem(key) || '[]');
      setNotes(Array.isArray(stored) ? stored : []);
      setMode('local');
    }
    async function refresh() {
      if (pending || localOnly) return;
      pending = true;
      const start = version.current;
      try {
        if (draft) return local();
        const response = await fetch('/api/wishes', { cache: 'no-store', signal: controller.signal });
        if (cancelled) return;
        // Vite may serve the function source. Static hosts return HTML or a 404.
        if (response.status === 404 || response.ok && !response.headers.get('content-type')?.includes('application/json')) return local();
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!Array.isArray(data.wishes)) throw new Error();
        if (!cancelled && version.current === start) {
          setNotes(data.wishes);
          setMode('shared');
        }
      } catch {
        if (!cancelled && version.current === start) setMode('error');
      } finally {
        pending = false;
      }
    }
    // Start once the wall approaches the viewport. Keep idle tabs off the network.
    const poll = () => { if (visible && !document.hidden) void refresh(); };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      poll();
    }, { root: wall.current?.closest('main'), rootMargin: '0px' });
    observer.observe(wall.current!);
    const interval = draft ? undefined : window.setInterval(poll, 30_000);
    document.addEventListener('visibilitychange', poll);
    return () => {
      cancelled = true;
      controller.abort();
      observer.disconnect();
      clearInterval(interval);
      document.removeEventListener('visibilitychange', poll);
    };
  }, [draft, key, attempt]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const input = { sender: sender.trim(), message: message.trim() };
    if (!input.sender || !input.message || sending) return;
    setSending(true);
    setStatus('');
    try {
      let wish: Wish;
      if (mode === 'shared') {
        const response = await fetch('/api/wishes', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input),
        });
        const data = await response.json();
        if (!response.ok || !data.wish) {
          setStatus(data.error || 'Couldn’t post your wish. Please try again.');
          return;
        }
        wish = data.wish;
      } else if (mode === 'local') {
        wish = { ...input, id: String(Date.now()) };
        localStorage.setItem(key, JSON.stringify([wish, ...notes].slice(0, 30)));
      } else throw new Error();
      version.current++;
      setNotes(current => [wish, ...current.filter(note => note.id !== wish.id)].slice(0, 30));
      setOpen(false);
      setSender('');
      setMessage('');
      setStatus(mode === 'local' ? 'Wish saved on this device.' : 'Your wish is on the wall!');
    } catch {
      setStatus('Couldn’t save your wish. Please try again.');
    } finally {
      setSending(false);
    }
  }

  return <section ref={wall} className="b-wall" aria-label="Wish wall" tabIndex={-1}>
    <h2>Wish wall <Heart/></h2>
    <p>{mode === 'loading' ? 'Gathering wishes…' : mode === 'error' ? 'The wish wall couldn’t be reached.'
      : notes.length ? `Birthday wishes for ${name}` : `Be the first to leave a birthday wish for ${name}.`}</p>
    {mode === 'local' && <small>These wishes stay in this browser.</small>}
    {mode === 'error' ? <button className="b-pill" onClick={() => { setMode('loading'); setAttempt(a => a + 1); }}>Try again</button>
      : <button className="b-primary" disabled={mode === 'loading'} aria-haspopup="dialog" onClick={() => { setStatus(''); setOpen(true); }}>
        <MessageCircleHeart/>Leave a wish
      </button>}
    {!open && status && <p role="status">{status}</p>}
    {notes.length > 0 && <div className="b-notes">
      {notes.map(wish => <article key={wish.id}><p>{wish.message}</p><strong>— {wish.sender}</strong></article>)}
    </div>}
    <button className="b-down" onClick={e => {
      const cover = e.currentTarget.closest('main')?.querySelector<HTMLElement>('.b-cover');
      cover?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      cover?.querySelector('button')?.focus({ preventScroll: true });
    }}>Back to top <ArrowUp/></button>
    {open && <Modal title="Leave a birthday wish" close={() => setOpen(false)}>
      <h2>For {name}</h2>
      <p>{mode === 'shared' ? 'Everyone visiting this page will see your wish.' : 'Your wish will only appear in this browser.'}</p>
      <form className="b-form" onSubmit={submit}>
        <label>Your name<input autoComplete="name" value={sender} required maxLength={40} onChange={e => setSender(e.target.value)}/></label>
        <label>Your birthday wish<textarea value={message} required maxLength={220} rows={4} onChange={e => setMessage(e.target.value)}/></label>
        <div className="b-row b-form-actions">
          <small>{message.length}/220</small>
          <button className="b-primary" disabled={!message.trim() || !sender.trim() || sending}>{sending ? 'Saving…' : 'Pin to wall'}</button>
        </div>
        {status && <span role="alert" className="b-error">{status}</span>}
      </form>
    </Modal>}
  </section>;
}
