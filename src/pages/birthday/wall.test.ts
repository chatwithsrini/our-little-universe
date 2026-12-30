import { beforeEach, describe, expect, it, vi } from 'vitest';

const storage = vi.hoisted(() => ({
  list: vi.fn(async (_query: { prefix: string }) => ({ blobs: [], hasMore: false })),
  put: vi.fn(),
  get: vi.fn(),
}));
vi.mock('@vercel/blob', () => storage);

async function wallFor(name: string) {
  vi.resetModules();
  vi.doMock('../../config/birthday.js', () => ({ birthday: { name } }));
  return import('../../../api/wishes');
}

describe('published birthday walls', () => {
  beforeEach(() => vi.clearAllMocks());

  it('keeps existing wishes on the original card', async () => {
    const wall = await wallFor('Balaji');
    const response = await wall.GET();
    expect(response.status).toBe(200);
    expect(storage.list.mock.calls[0][0].prefix).toBe('birthday-wishes/');
  });

  it('writes to the same recipient-specific location it reads from', async () => {
    const wall = await wallFor('மீனா');
    await wall.GET();
    const prefix = storage.list.mock.calls[0][0].prefix;
    expect(prefix).toMatch(/^birthday-cards\/[A-Za-z0-9_-]+\/$/);
    const response = await wall.POST(new Request('https://example.org/api/wishes', {
      method: 'POST',
      body: JSON.stringify({ sender: 'Alex', message: 'Have a wonderful day!', name: 'Someone else' }),
    }));
    expect(response.status).toBe(201);
    expect(storage.put.mock.calls[0][0].startsWith(prefix)).toBe(true);
    const another = await wallFor('Alex');
    await another.GET();
    expect(storage.list.mock.calls.at(-1)![0].prefix).not.toBe(prefix);
  });
});
