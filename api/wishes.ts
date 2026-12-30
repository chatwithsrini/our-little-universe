import { get, list, put } from '@vercel/blob';
import { randomUUID } from 'node:crypto';
import { birthday } from '../src/config/birthday.js';

// Keep the original guestbook intact. A new recipient gets a separate store prefix.
const PREFIX = birthday.name === 'Balaji'
  ? 'birthday-wishes/'
  : `birthday-cards/${Buffer.from(birthday.name).toString('base64url')}/`;
const MAX_STORED_WISHES = 300;
const MAX_DISPLAYED_WISHES = 30;
const responseHeaders = {
  'Cache-Control': 'no-store',
  'Content-Type': 'application/json; charset=utf-8',
  'X-Content-Type-Options': 'nosniff',
};

type Wish = { id: string; sender: string; message: string; createdAt: string };

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: responseHeaders });
}

function isWish(value: unknown): value is Omit<Wish, 'id'> {
  if (!value || typeof value !== 'object') return false;
  const wish = value as Partial<Wish>;
  return typeof wish.sender === 'string'
    && typeof wish.message === 'string'
    && typeof wish.createdAt === 'string';
}

async function readWishes(): Promise<Wish[]> {
  const page = await list({ prefix: PREFIX, limit: MAX_STORED_WISHES + 1 });
  const recent = page.blobs
    .sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime())
    .slice(0, MAX_DISPLAYED_WISHES);

  const wishes = await Promise.all(recent.map(async (blob): Promise<Wish | null> => {
    try {
      const result = await get(blob.pathname, { access: 'private' });
      if (!result || result.statusCode !== 200) return null;
      const saved: unknown = await new Response(result.stream).json();
      return isWish(saved) ? { ...saved, id: blob.pathname } : null;
    } catch {
      return null;
    }
  }));

  return wishes.filter((wish): wish is Wish => wish !== null);
}

export async function GET(): Promise<Response> {
  try {
    return json({ wishes: await readWishes() });
  } catch {
    return json({ error: 'The shared wish wall is waiting for its Vercel Blob store to be connected.' }, 503);
  }
}

export async function POST(request: Request): Promise<Response> {
  if (Number(request.headers.get('content-length') ?? 0) > 4096) {
    return json({ error: 'That wish is too long to post.' }, 413);
  }

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return json({ error: 'Please enter a name and a birthday wish.' }, 400);
  }

  if (!input || typeof input !== 'object') {
    return json({ error: 'Please enter a name and a birthday wish.' }, 400);
  }

  const { sender, message } = input as { sender?: unknown; message?: unknown };
  if (typeof sender !== 'string' || typeof message !== 'string') {
    return json({ error: 'Please enter a name and a birthday wish.' }, 400);
  }

  const cleanSender = sender.trim();
  const cleanMessage = message.trim();
  if (!cleanSender || cleanSender.length > 40 || !cleanMessage || cleanMessage.length > 220) {
    return json({ error: 'Names can be up to 40 characters and wishes up to 220.' }, 400);
  }

  try {
    const page = await list({ prefix: PREFIX, limit: MAX_STORED_WISHES + 1 });
    if (page.blobs.length >= MAX_STORED_WISHES || page.hasMore) {
      return json({ error: 'The birthday wall has reached its wish limit.' }, 429);
    }

    const wish: Omit<Wish, 'id'> = {
      sender: cleanSender,
      message: cleanMessage,
      createdAt: new Date().toISOString(),
    };
    const pathname = `${PREFIX}${Date.now()}-${randomUUID()}.json`;
    await put(pathname, JSON.stringify(wish), {
      access: 'private',
      contentType: 'application/json',
    });

    return json({ wish: { ...wish, id: pathname } }, 201);
  } catch {
    return json({ error: 'The shared wish wall is not connected yet. Please try again later.' }, 503);
  }
}
