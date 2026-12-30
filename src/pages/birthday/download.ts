import type { BirthdayCard } from '../../config/birthday';

async function embed(src: string) {
  if (src.startsWith('data:')) return src;
  const response = await fetch(src);
  const file = await response.blob();
  if (!response.ok || !/^(audio|image)\//.test(file.type)) throw new Error('Missing media');
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function fillTemplate(template: string, card: BirthdayCard, music?: string) {
  if (!template.includes('__CARD_DATA__')) throw new Error('Missing card template');
  const data = JSON.stringify({ card, music }).replaceAll('<', '\\u003c');
  return template.replace('__CARD_DATA__', () => data);
}

export async function download(card: BirthdayCard, track: string) {
  const [template, music, photos] = await Promise.all([
    fetch('/birthday-template.txt').then(response => response.text()),
    embed(track).catch(() => undefined),
    Promise.all(card.photos.map(async photo => ({ ...photo, src: await embed(photo.src) }))),
  ]);
  const html = fillTemplate(template, { ...card, photos }, music);
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `Happy Birthday ${card.name}.html`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
