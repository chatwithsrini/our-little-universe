import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircleHeart, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { celebrationConfetti, goldSparkles } from '../lib/confetti';
import { useReducedMotion } from '../hooks/useMotionPrefs';
import './BirthdayWish.css';

const wishes = [
  { number: '01', title: 'More moments worth celebrating', detail: 'The kind that make ordinary days feel a little brighter.' },
  { number: '02', title: 'Big ideas and brilliant wins', detail: 'May the year ahead bring fresh inspiration and room to shine.' },
  { number: '03', title: 'A little more joy, every day', detail: 'And plenty of laughter to share along the way.' },
];

const photos = [
  { src: '/images/birthday/web-20251107_171807.jpg', alt: 'Balaji enjoying a moment on a colorful peacock inspired bench', shape: 'portrait', focus: 'center 35%' },
  { src: '/images/birthday/web-20251107_171823.jpg', alt: 'Balaji sitting beneath a vivid peacock mural', shape: 'portrait', focus: 'center 38%' },
  { src: '/images/birthday/web-20251107_171833.jpg', alt: 'Balaji relaxing on a beautifully decorated bench', shape: 'landscape', focus: 'center' },
  { src: '/images/birthday/side-stand.jpeg', alt: 'Balaji standing outdoors', shape: 'portrait', focus: 'center 15%' },
];

type GuestWish = { id: string; sender: string; message: string };

export default function BirthdayWish() {
  const [opened, setOpened] = useState(false);
  const [wishMade, setWishMade] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [guestWishes, setGuestWishes] = useState<GuestWish[]>([]);
  const [guestLoading, setGuestLoading] = useState(false);
  const [guestSubmitting, setGuestSubmitting] = useState(false);
  const [wishFormOpen, setWishFormOpen] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestMessage, setGuestMessage] = useState('');
  const [guestLoadError, setGuestLoadError] = useState('');
  const [guestStatus, setGuestStatus] = useState('');
  const reducedMotion = useReducedMotion();
  const guestbookRef = useRef<HTMLElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const makeWishButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousTitle = document.title;
    const iconLink = document.querySelector<HTMLLinkElement>('link[rel~="icon"]');
    const previousIcon = iconLink?.getAttribute('href');
    document.title = 'Happy Birthday - Balaji';
    if (iconLink) iconLink.href = '/birthday-favicon.svg';
    return () => {
      document.title = previousTitle;
      if (iconLink && previousIcon) iconLink.href = previousIcon;
    };
  }, []);

  useEffect(() => {
    if (!opened) return;
    let cancelled = false;

    const refreshGuestWishes = async (showLoading = false) => {
      if (showLoading) setGuestLoading(true);
      try {
        const response = await fetch('/api/wishes', { cache: 'no-store' });
        const result = await response.json().catch(() => ({})) as { wishes?: GuestWish[]; error?: string };
        if (!response.ok) throw new Error(result.error ?? 'The shared wish wall could not be loaded.');
        if (!cancelled) {
          setGuestWishes(result.wishes ?? []);
          setGuestLoadError('');
        }
      } catch (error) {
        if (!cancelled) {
          setGuestLoadError(error instanceof Error ? error.message : 'The shared wish wall could not be loaded.');
        }
      } finally {
        if (!cancelled && showLoading) setGuestLoading(false);
      }
    };

    void refreshGuestWishes(true);
    const refreshTimer = window.setInterval(() => { void refreshGuestWishes(); }, 30_000);

    return () => {
      cancelled = true;
      window.clearInterval(refreshTimer);
    };
  }, [opened]);

  useEffect(() => {
    if (!wishFormOpen) return;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const firstField = dialogRef.current?.querySelector<HTMLElement>('input, textarea');
    firstField?.focus();

    const keepFocusInside = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setWishFormOpen(false);
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), textarea:not(:disabled)');
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    document.addEventListener('keydown', keepFocusInside);
    return () => {
      document.removeEventListener('keydown', keepFocusInside);
      if (previouslyFocused?.isConnected) previouslyFocused.focus();
    };
  }, [wishFormOpen]);

  const openWish = () => {
    setOpened(true);
    if (!reducedMotion) celebrationConfetti();
  };

  const makeWish = () => {
    setWishMade(true);
    if (!reducedMotion) goldSparkles(0.5, 0.72);
  };

  const postGuestWish = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const sender = guestName.trim();
    const message = guestMessage.trim();
    if (!sender || !message) return;

    setGuestSubmitting(true);
    setGuestStatus('Posting your wish...');
    try {
      const response = await fetch('/api/wishes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sender, message }),
      });
      const result = await response.json().catch(() => ({})) as { wish?: GuestWish; error?: string };
      if (!response.ok || !result.wish) throw new Error(result.error ?? 'Your wish could not be posted. Please try again.');

      setGuestWishes((current) => [result.wish!, ...current].slice(0, 30));
      setGuestName('');
      setGuestMessage('');
      setGuestStatus('Your wish is on the wall for everyone to see.');
      setWishFormOpen(false);
      window.setTimeout(() => guestbookRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' }), 280);
    } catch (error) {
      setGuestStatus(error instanceof Error ? error.message : 'Your wish could not be posted. Please try again.');
    } finally {
      setGuestSubmitting(false);
    }
  };

  return (
    <main className={`birthday-wish${opened ? ' is-open' : ''}`}>
      <div className="birthday-wish__sky" aria-hidden="true">
        <div className="birthday-wish__aurora" />
        <div className="birthday-wish__orbit birthday-wish__orbit--one" />
        <div className="birthday-wish__orbit birthday-wish__orbit--two" />
        <div className="birthday-wish__stars" />
        <span className="birthday-wish__spark birthday-wish__spark--a">✦</span>
        <span className="birthday-wish__spark birthday-wish__spark--b">✧</span>
        <span className="birthday-wish__spark birthday-wish__spark--c">✦</span>
        <span className="birthday-wish__spark birthday-wish__spark--d">✧</span>
      </div>

      <div className="birthday-wish__frame">
        <header className="birthday-wish__masthead">
          <span className="birthday-wish__seal" aria-hidden="true">✳</span>
          <span>A little celebration, made just for you</span>
          <span className="birthday-wish__seal" aria-hidden="true">✳</span>
        </header>

        <AnimatePresence mode="wait">
          {!opened ? (
            <motion.section
              key="invitation"
              className="birthday-wish__invitation"
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -16, scale: 0.98 }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              aria-labelledby="birthday-invitation-title"
            >
              <div className="birthday-wish__eyebrow"><span /> TODAY DESERVES A LITTLE EXTRA SPARKLE <span /></div>
              <div className="birthday-wish__prelude-layout">
                <div className="birthday-wish__prelude-copy">
                  <p className="birthday-wish__pretitle">A birthday premiere for</p>
                  <h1 id="birthday-invitation-title" className="birthday-wish__invitation-title">
                    the one and only<br /><em>Balaji</em>
                  </h1>
                  <p className="birthday-wish__invitation-copy">The lights are up. The confetti is ready.<br />This moment is all yours.</p>
                  <button className="birthday-wish__button" type="button" onClick={openWish}>
                    <span>Open your birthday celebration</span><b aria-hidden="true">✦</b>
                  </button>
                  <p className="birthday-wish__hint">A little something to make your day shine</p>
                </div>
                <div className="birthday-wish__prelude-photos" aria-label="A few favorite moments of Balaji">
                  <div className="birthday-wish__prelude-backdrop" />
                  {photos.map((photo, index) => {
                    const rotations = [-5, 4, 3, -4];
                    return (
                      <motion.figure
                        key={photo.src}
                        className={`birthday-wish__collage-card birthday-wish__collage-card--${index + 1}`}
                        initial={reducedMotion ? false : { opacity: 0, y: 22, scale: 0.84 }}
                        animate={{ opacity: 1, y: 0, scale: 1, rotate: rotations[index] }}
                        transition={{ duration: 0.72, delay: reducedMotion ? 0 : 0.18 + index * 0.14, ease: [0.2, 0.8, 0.2, 1] }}
                      >
                        <img src={photo.src} alt={photo.alt} style={{ objectPosition: photo.focus }} loading="eager" decoding="async" />
                        <figcaption><span>0{index + 1}</span><i>✦</i></figcaption>
                      </motion.figure>
                    );
                  })}
                  <span className="birthday-wish__photo-spark birthday-wish__photo-spark--one">✦</span>
                  <span className="birthday-wish__photo-spark birthday-wish__photo-spark--two">✧</span>
                </div>
              </div>
            </motion.section>
          ) : (
            <motion.section
              key="celebration"
              className="birthday-wish__celebration"
              initial={reducedMotion ? false : { opacity: 0, y: 26, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.85, ease: [0.2, 0.8, 0.2, 1] }}
              aria-labelledby="birthday-title"
              aria-live="polite"
            >
              <div className="birthday-wish__eyebrow"><span /> A TOAST TO YOU <span /></div>
              <div className="birthday-wish__hero-layout">
                <div className="birthday-wish__gallery">
                  <div className={`birthday-wish__hero-photo birthday-wish__hero-photo--${photos[photoIndex].shape}`}>
                    <img key={photos[photoIndex].src} src={photos[photoIndex].src} alt={photos[photoIndex].alt} style={{ objectPosition: photos[photoIndex].focus }} fetchPriority="high" decoding="async" />
                    <span className="birthday-wish__photo-frame" aria-hidden="true" />
                    <span className="birthday-wish__photo-caption">A MOMENT IN THE SPOTLIGHT <i>✦</i></span>
                  </div>
                  <div className="birthday-wish__gallery-controls" aria-label="Birthday photo gallery">
                    <button type="button" aria-label="Previous photo" onClick={() => setPhotoIndex((photoIndex + photos.length - 1) % photos.length)}>‹</button>
                    <span><b>0{photoIndex + 1}</b> / 0{photos.length}</span>
                    <button type="button" aria-label="Next photo" onClick={() => setPhotoIndex((photoIndex + 1) % photos.length)}>›</button>
                  </div>
                  <div className="birthday-wish__thumbnails">
                    {photos.map((photo, index) => (
                      <button
                        type="button"
                        key={photo.src}
                        className={index === photoIndex ? 'is-active' : ''}
                        aria-label={`Show photo ${index + 1}`}
                        aria-pressed={index === photoIndex}
                        onClick={() => setPhotoIndex(index)}
                      >
                        <img src={photo.src} alt="" loading="lazy" decoding="async" />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="birthday-wish__title-wrap">
                  <span className="birthday-wish__title-halo" aria-hidden="true" />
                  <p className="birthday-wish__pretitle">Today, the whole day gets to celebrate</p>
                  <h1 id="birthday-title" className="birthday-wish__title">
                    <span>Happy</span><em>Birthday</em>
                  </h1>
                  <p className="birthday-wish__name">BALAJI</p>
                  <div className="birthday-wish__title-rule"><i /> <span>✦</span> <i /></div>
                  <p className="birthday-wish__subtitle">to someone who makes every day a little brighter</p>
                  <p className="birthday-wish__message">
                    Wishing you a year filled with good things: <strong>work worth being proud of,</strong>
                    {' '}people who make you smile, and plenty of reasons to celebrate.
                  </p>
                </div>
              </div>

              <div className="birthday-wish__wish-grid" aria-label="Birthday wishes">
                {wishes.map((wish, index) => (
                  <motion.article
                    className="birthday-wish__wish-card"
                    key={wish.number}
                    initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: reducedMotion ? 0 : 0.25 + index * 0.12, duration: 0.5 }}
                  >
                    <span className="birthday-wish__wish-number">{wish.number}</span>
                    <h2>{wish.title}</h2>
                    <p>{wish.detail}</p>
                  </motion.article>
                ))}
              </div>

              <section className="birthday-wish__guestbook" aria-labelledby="birthday-guestbook-title" ref={guestbookRef}>
                <div className="birthday-wish__guestbook-heading">
                  <p className="birthday-wish__guestbook-kicker">A FEW WORDS FROM YOUR PEOPLE <span>· {guestWishes.length} notes</span></p>
                  <h2 id="birthday-guestbook-title">The birthday <em>wall</em></h2>
                  <p>Little notes, big love. Leave a wish for Balaji and see it join the celebration.</p>
                </div>
                <div className="birthday-wish__guestbook-wall" aria-label="Posted birthday wishes" aria-live="polite">
                  {guestLoading ? (
                    <p className="birthday-wish__guestbook-empty">Gathering birthday wishes...</p>
                  ) : guestLoadError ? (
                    <p className="birthday-wish__guestbook-empty">{guestLoadError}</p>
                  ) : guestWishes.length === 0 ? (
                    <p className="birthday-wish__guestbook-empty">The wall is waiting for its first wish. Tap “Make a wish” to pin yours.</p>
                  ) : (
                    <AnimatePresence initial={false}>
                      {guestWishes.map((wish, index) => (
                        <motion.article
                          className={`birthday-wish__guest-wish birthday-wish__guest-wish--${index % 4}`}
                          key={wish.id}
                          layout
                          initial={reducedMotion ? false : { opacity: 0, y: -20, scale: 0.82, rotate: index % 2 ? 8 : -8 }}
                          animate={{ opacity: 1, y: 0, scale: 1, rotate: [-1.5, 1.2, -0.8, 1.7][index % 4] }}
                          exit={reducedMotion ? undefined : { opacity: 0, scale: 0.85 }}
                          transition={{ type: 'spring', stiffness: 240, damping: 20, delay: reducedMotion ? 0 : Math.min(index * 0.06, 0.45) }}
                        >
                          <span className="birthday-wish__guest-wish-pin" aria-hidden="true">✦</span>
                          <span className="birthday-wish__guest-wish-label">A WISH FOR BALAJI</span>
                          <p>{wish.message}</p>
                          <footer>— {wish.sender}</footer>
                        </motion.article>
                      ))}
                    </AnimatePresence>
                  )}
                </div>
                {guestStatus && !wishFormOpen && <p className="birthday-wish__guestbook-status" role="status">{guestStatus}</p>}
              </section>

              <div className="birthday-wish__closing">
                <div className="birthday-wish__cake" aria-hidden="true">
                  <span className={wishMade ? 'birthday-wish__flame is-out' : 'birthday-wish__flame'} />
                  <span className="birthday-wish__candle" />
                  <span className="birthday-wish__cake-top" />
                  <span className="birthday-wish__cake-base" />
                  <span className="birthday-wish__cake-plate" />
                </div>
                <div>
                  <p className="birthday-wish__closing-script">Make a wish...</p>
                  <p className="birthday-wish__closing-note">May the year ahead be your best one yet.</p>
                </div>
                <button
                  className={`birthday-wish__wish-button${wishMade ? ' is-made' : ''}`}
                  type="button"
                  onClick={makeWish}
                  disabled={wishMade}
                >
                  {wishMade ? 'Your wish is on its way ✨' : 'Make your birthday wish'}
                </button>
              </div>
              <footer className="birthday-wish__footer">With warmest wishes <span>✦</span> Have a brilliant birthday</footer>
            </motion.section>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {opened && (
          <motion.button
            ref={makeWishButtonRef}
            className="birthday-wish__fab"
            type="button"
            onClick={() => { setGuestStatus(''); setWishFormOpen(true); }}
            initial={reducedMotion ? false : { opacity: 0, y: 20, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: 15, scale: 0.85 }}
            transition={{ delay: reducedMotion ? 0 : 0.6, type: 'spring', stiffness: 240, damping: 18 }}
            aria-label="Make a wish for Balaji"
            aria-haspopup="dialog"
            aria-expanded={wishFormOpen}
          >
            <MessageCircleHeart aria-hidden="true" />
            <span>Make a wish</span>
            <b aria-hidden="true">✦</b>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {wishFormOpen && (
          <motion.div
            className="birthday-wish__wish-modal"
            role="presentation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => { if (event.target === event.currentTarget) setWishFormOpen(false); }}
          >
            <motion.section
              className="birthday-wish__wish-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="birthday-wish-dialog-title"
              ref={dialogRef}
              initial={reducedMotion ? false : { opacity: 0, y: 72, scale: 0.97, rotate: -1.5 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: 18, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 260, damping: 23 }}
            >
              <button className="birthday-wish__dialog-close" type="button" aria-label="Close wish form" onClick={() => setWishFormOpen(false)}>
                <X aria-hidden="true" />
              </button>
              <p className="birthday-wish__guestbook-kicker">PIN A LITTLE HAPPINESS</p>
              <h2 id="birthday-wish-dialog-title">Write your <em>wish</em></h2>
              <p className="birthday-wish__dialog-intro">Your note will appear on Balaji’s birthday wall for everyone to see.</p>
              <form className="birthday-wish__guestbook-form" onSubmit={postGuestWish}>
                <label>
                  <span>Your name</span>
                  <input
                    autoComplete="name"
                    maxLength={40}
                    name="sender"
                    onChange={(event) => setGuestName(event.target.value)}
                    placeholder="Who’s sending the good wishes?"
                    required
                    value={guestName}
                  />
                </label>
                <label>
                  <span>Your birthday message</span>
                  <textarea
                    maxLength={220}
                    name="message"
                    onChange={(event) => setGuestMessage(event.target.value)}
                    placeholder="Write a wish for the year ahead..."
                    required
                    rows={4}
                    value={guestMessage}
                  />
                </label>
                <div className="birthday-wish__guestbook-submit">
                  <span>{guestMessage.length}/220</span>
                  <button className="birthday-wish__wish-button" type="submit" disabled={guestSubmitting}>
                    {guestSubmitting ? 'Pinning your wish...' : 'Pin it to the wall'} <span aria-hidden="true">✦</span>
                  </button>
                </div>
                <p className="birthday-wish__guestbook-status" role="status">{guestStatus}</p>
              </form>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
