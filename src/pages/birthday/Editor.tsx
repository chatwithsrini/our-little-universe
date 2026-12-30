import { useRef, useState } from 'react';
import { ImagePlus, Undo2, X } from 'lucide-react';
import { birthday, type BirthdayCard } from '../../config/birthday';
import { Modal } from './Greeting';

const storageKey = 'wishly:draft:' + birthday.name;
const maxPhotos = 8;

export function loadDraft(): BirthdayCard {
  try {
    const card = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (typeof card?.name === 'string' && card.name.trim() && typeof card.message === 'string' && card.message.trim()
      && Array.isArray(card.photos) && card.photos.length > 0 && card.photos.length <= maxPhotos
      && card.photos.every((photo: { src?: string }) => typeof photo?.src === 'string' && photo.src.trim())) return card;
  } catch { /* Storage may be disabled. The published card still works. */ }
  return birthday;
}

export function saveDraft(value: BirthdayCard) {
  if (value === birthday) localStorage.removeItem(storageKey);
  else localStorage.setItem(storageKey, JSON.stringify(value));
}

async function preparePhoto(file: File) {
  const image = new Image();
  image.src = URL.createObjectURL(file);
  try {
    await image.decode();
    const scale = Math.min(1, 1280 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, image.naturalWidth * scale);
    canvas.height = Math.max(1, image.naturalHeight * scale);
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#fff8ec';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return { src: canvas.toDataURL('image/jpeg', 0.83) };
  } finally {
    URL.revokeObjectURL(image.src);
  }
}

type Props = { card: BirthdayCard; close: () => void; apply: (value: BirthdayCard) => void };

export function Editor({ card, close, apply }: Props) {
  const [name, setName] = useState(card.name);
  const [message, setMessage] = useState(card.message);
  const [photos, setPhotos] = useState(card.photos);
  const [processing, setProcessing] = useState(false);
  const [previous, setPrevious] = useState<BirthdayCard['photos'] | null>(null);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const replace = useRef(false);

  function updatePhotos(next: BirthdayCard['photos']) {
    setPrevious(photos);
    setPhotos(next);
    setError('');
  }

  async function add(files: File[]) {
    if (!files.length) return;
    const existing = replace.current ? [] : photos;
    if (existing.length + files.length > maxPhotos) {
      setError(`Choose up to ${maxPhotos - existing.length} more photos.`);
      return;
    }
    setError('');
    setProcessing(true);
    try {
      const next = [...existing];
      for (const [index, file] of files.entries()) {
        setProgress(`Preparing photo ${index + 1} of ${files.length}…`);
        next.push(await preparePhoto(file));
      }
      updatePhotos(next);
    } catch {
      setError('A photo couldn’t be opened. Try a JPEG, PNG or WebP image.');
    } finally {
      setProcessing(false);
    }
  }

  function save(value: BirthdayCard) {
    try {
      saveDraft(value);
      apply(value);
    } catch {
      setError('Couldn’t save on this device. Check browser storage or try fewer photos.');
    }
  }

  return <Modal title="Personalize your card" close={close}>
    <h2>Personalize</h2>
    <p>Changes stay in this browser. Download your finished card to send it to someone.</p>
    <form className="b-form" onSubmit={event => {
      event.preventDefault();
      save({ name: name.trim(), message: message.trim(), photos });
    }}>
      <label>Birthday name
        <input required maxLength={48} value={name} onChange={e => setName(e.target.value)}/>
      </label>
      <div>
        <div className="b-row"><strong>Photos · {photos.length}/{maxPhotos}</strong>
          <button type="button" className="b-text" disabled={processing} onClick={() => {
            replace.current = true;
            input.current?.click();
          }}><ImagePlus/>Replace all</button>
        </div>
        <div className="b-thumbs">
          {photos.map((photo, index) => <div key={index}>
            <button type="button" className="b-cover-choice" aria-label={index ? `Use photo ${index+1} as cover` : 'Cover photo'}
              aria-pressed={index === 0} disabled={processing}
              onClick={() => { if (index) updatePhotos([photo, ...photos.filter((_,i) => i !== index)]); }}>
              <img src={photo.src} alt="" style={{ objectPosition: photo.focus }}/>
            </button>
            <button type="button" className="b-remove" aria-label={`Remove photo ${index+1}`} disabled={processing}
              onClick={() => updatePhotos(photos.filter((_,i) => i !== index))}><X/></button>
          </div>)}
          {photos.length < maxPhotos && <button type="button" className="b-add" disabled={processing} aria-label="Add photos"
            onClick={() => { replace.current = false; input.current?.click(); }}><ImagePlus/></button>}
        </div>
        <input type="file" hidden multiple ref={input} aria-label="Upload photos" accept="image/jpeg,image/png,image/webp"
          onChange={event => {
            void add(Array.from(event.target.files || []));
            event.target.value = '';
          }}/>
        <div className="b-row">
          <small role="status">{processing ? progress : !photos.length ? 'Add a cover photo.' : 'Tap a photo to make it the cover.'}</small>
          {previous && !processing && <button type="button" className="b-text" onClick={() => {
            setPhotos(previous);
            setPrevious(null);
            setError('');
          }}><Undo2/>Undo</button>}
        </div>
      </div>
      <label>
        <span className="b-row">Surprise message <small aria-hidden="true">{message.length}/600</small></span>
        <textarea required rows={3} value={message} maxLength={600} onChange={e => setMessage(e.target.value)}/>
      </label>
      {error && <span className="b-error" role="alert">{error}</span>}
      <div className="b-row b-form-actions">
        {card !== birthday && <button type="button" className="b-text" disabled={processing} onClick={() => save(birthday)}>Reset card</button>}
        <button type="submit" className="b-primary" disabled={processing || !photos.length || !name.trim() || !message.trim()}>Save changes</button>
      </div>
    </form>
  </Modal>;
}
