import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, AudioLines, Gift, RotateCcw, Wind, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import type { BirthdayCard } from '../../config/birthday';
import { Cake, Crown, Decorations, Flourish, Heart, Smiley, Spark } from './Artwork';
import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/dm-sans';
import '@fontsource/caveat/latin-700.css';
import '@fontsource/satisfy/latin-400.css';
import '../BirthdayWish.css';

export function Modal({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog className="b-modal" aria-label={title} ref={ref} onCancel={close}
    onClick={event => { if (event.target === event.currentTarget) close(); }}>
    <div className="b-sheet">
      <button type="button" className="b-round b-close" aria-label="Close" onClick={close}><X/></button>
      {children}
    </div>
  </dialog>;
}

function Surprise({ card, close }: { card: BirthdayCard; close: () => void }) {
  const [lit, setLit] = useState(true);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!canvas.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const fire = confetti.create(canvas.current, { resize: true, disableForReducedMotion: true });
    const colors = ['#ff4281', '#ffcb2f', '#8a67ff', '#50c3a2', '#4d98ff'];
    for (const x of [0,1]) {
      void fire({ colors, origin: { x, y: 0.62 }, angle: x ? 128 : 52, particleCount: lit ? 44 : 120,
        spread: 85, startVelocity: lit ? 36 : 53, ticks: 240, gravity: 0.85 });
    }
    return () => fire.reset();
  }, [lit]);

  return <Modal title="Your birthday surprise" close={close}>
    <div className="b-surprise" aria-live="polite">
      <Cake lit={lit}/>
      {lit ? <>
        <h2>Make a wish!</h2>
        <p>Close your eyes, think of something wonderful, then blow out the candles.</p>
        <button className="b-primary" onClick={() => setLit(false)}><Wind/>Blow out the candles</button>
      </> : <>
        <h2>Dear {card.name},</h2>
        <p className="b-letter">{card.message}</p>
        <strong>Happy birthday! <Heart/></strong>
        <button className="b-pill" onClick={() => setLit(true)}><RotateCcw/>Relight candles</button>
      </>}
    </div>
    <canvas className="b-confetti" ref={canvas} aria-hidden="true"/>
  </Modal>;
}

function Music({ src }: { src: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [state, setState] = useState<'off' | 'on' | 'loading' | 'unavailable'>('off');
  useEffect(() => {
    const player = audio.current;
    return () => player?.pause();
  }, []);

  function toggle() {
    const player = audio.current!;
    if (!player.paused) return player.pause();
    setState('loading');
    player.volume = 0.5;
    void player.play().catch((error) => {
      if (error.name !== 'AbortError') setState('unavailable');
    });
  }
  return <>
    <audio ref={audio} preload="none" loop src={src} onPlaying={() => setState('on')} onPause={() => setState('off')}/>
    <button className="b-pill b-music" onClick={toggle} aria-label={`Music ${state}`} title={`Music ${state}`} aria-pressed={state === 'on'}>
      <AudioLines/><span>Music {state}</span>
    </button>
  </>;
}

function Gallery({ photos, name }: BirthdayCard) {
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [failed, setFailed] = useState<string[]>([]);
  const images = photos.filter(photo => !failed.includes(photo.src));
  const current = index < images.length ? index : 0;
  const photo = images[current];
  const touch = useRef({ x: 0, y: 0 });
  const [loaded, setLoaded] = useState('');
  const busy = photo && loaded !== photo.src;
  const move = (offset: number) => {
    if (images.length > 1) setIndex((current + offset + images.length) % images.length);
  };
  const alt = `${name}, photo ${current+1} of ${images.length}`;
  const controls = images.length > 1 && <div className="b-controls">
    <button className="b-round" onClick={() => move(-1)} aria-label="Previous photo"><ArrowLeft/></button>
    {images.length <= 8 ? <div className="b-dots" aria-hidden="true">
      {images.map((_,i) => <i className={current === i ? 'active' : ''} key={i}/>)}
    </div> : <span>{current + 1} / {images.length}</span>}
    <button className="b-round" onClick={() => move(1)} aria-label="Next photo"><ArrowRight/></button>
  </div>;
  return <section className="b-gallery" aria-label={`Photos of ${name}`} aria-roledescription="carousel"
    onTouchStart={e => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
    onTouchEnd={e => {
      const dx = e.changedTouches[0].clientX - touch.current.x;
      const dy = e.changedTouches[0].clientY - touch.current.y;
      if (Math.abs(dx) > Math.max(45, Math.abs(dy))) move(dx < 0 ? 1 : -1);
    }}
    onKeyDown={e => {
      if (e.key === 'ArrowLeft') move(-1);
      if (e.key === 'ArrowRight') move(1);
    }}>
    <figure className="b-print">
      {photo ? <button className="b-picture" aria-live="polite" aria-haspopup="dialog"
        aria-label={`View full photo of ${alt}`} aria-busy={busy} onClick={() => setExpanded(true)}>
        {busy && <span className="b-photo-loading" aria-hidden="true"><Cake/></span>}
        <img key={current} src={photo.src} alt={alt} onLoad={() => setLoaded(photo.src)}
          onError={() => setFailed(list => [...list, photo.src])}
          fetchPriority="high" style={{ objectPosition: photo.focus || '50% 35%' }}/>
      </button> : <div className="b-picture"><Cake/></div>}
      <figcaption>It’s your day! <Heart/></figcaption>
      <div className="b-tape" aria-hidden="true"/>
      <Smiley/>
      <svg className="b-rays" viewBox="0 0 86 84" aria-hidden="true">
        <path d="M10 35L21 4M31 49L64 18M43 72L81 66" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round"/>
      </svg>
    </figure>
    <span className="b-visually-hidden" role="status">{photo ? alt : 'Birthday cake'}</span>
    {controls}
    {expanded && photo && <Modal title="Full photo" close={() => setExpanded(false)}>
      <div className="b-viewer" aria-live="polite">
        <img key={current} src={photo.src} alt={alt}/>
        {controls}
      </div>
    </Modal>}
  </section>;
}

export function Greeting({ card, music, tools, showWall }: {
  card: BirthdayCard; music?: string; tools?: ReactNode; showWall?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const letters = Array.from(card.name).length;
  const nameSize = Math.max(0.46, Math.min(1, 6.5 / letters));
  return <section className={letters > 6 ? 'b-cover b-long' : 'b-cover'}>
    <Decorations/>
    <header className="b-header">
      <div className="b-logo"><Cake/>Wishly</div>
      <div className="b-tools">
        {music && <Music src={music}/>}
        {tools}
      </div>
    </header>
    <div className="b-hero">
      <div className="b-copy">
        <h1>
          <span className="b-happy"><Crown/>Happy<Spark/></span>{' '}
          <span>Birthday</span>{' '}
          <span className="b-name" style={{ fontSize: nameSize+'em' }}>{card.name}!
            <svg viewBox="0 0 330 26" preserveAspectRatio="none" aria-hidden="true">
              <path d="M4 23Q95 -7 325 8Q179 8 90 24" stroke="currentColor" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </span>
        </h1>
        <p>Wishing you a day filled with love, laughter, and all your favorite things.</p>
        <div className="b-action">
          <button className="b-primary" onClick={() => setOpen(true)} aria-haspopup="dialog"><Gift/>Open your surprise</button>
          <Flourish/>
        </div>
      </div>
      <Gallery key={card.name + card.photos[0]?.src} {...card}/>
    </div>
    {showWall && <button className="b-down" onClick={showWall}>Wish wall <ArrowDown/></button>}
    {open && <Surprise card={card} close={() => setOpen(false)}/>}
  </section>;
}
