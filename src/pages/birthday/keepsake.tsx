// Standalone entry. No editor, story config, guestbook, or network dependency.
import { createRoot } from 'react-dom/client';
import type { BirthdayCard } from '../../config/birthday';
import { Greeting } from './Greeting';

const data: { card: BirthdayCard; music?: string } = JSON.parse(document.getElementById('card-data')!.textContent!);
document.title = `Happy Birthday, ${data.card.name}!`;
createRoot(document.getElementById('root')!).render(
  <main className="birthday-wish"><Greeting card={data.card} music={data.music}/></main>,
);
