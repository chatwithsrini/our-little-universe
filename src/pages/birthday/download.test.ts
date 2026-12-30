import { describe, expect, it } from 'vitest';
import { fillTemplate } from './download';

describe('offline birthday card', () => {
  const card = {
    name: 'Alex & 李',
    message: 'Enjoy </script><script>alert(1)</script> $& $$ __CARD_DATA__',
    photos: [{ src: 'data:image/jpeg;base64,YWJj' }],
  };

  it('round-trips names, pictures, music, and arbitrary message text as inert JSON', () => {
    const data = fillTemplate('__CARD_DATA__', card, 'data:audio/mpeg;base64,YWJj');
    expect(data).not.toContain('<');
    expect(JSON.parse(data)).toEqual({ card, music: 'data:audio/mpeg;base64,YWJj' });
  });

  it('allows a card without music', () => {
    expect(JSON.parse(fillTemplate('__CARD_DATA__', card))).toEqual({ card });
  });

  it('rejects fallback pages from a server without a template', () => {
    expect(() => fillTemplate('<html></html>', card)).toThrow('Missing card template');
  });
});
