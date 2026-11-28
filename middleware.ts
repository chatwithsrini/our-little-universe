// Vercel Routing Middleware: optional HTTP Basic Auth for the whole site,
// including photos and videos. Inactive unless BASIC_AUTH_USER and
// BASIC_AUTH_PASSWORD are set in the Vercel project's environment variables.

export const config = { matcher: '/(.*)' };

declare const process: { env: Record<string, string | undefined> };

export default function middleware(request: Request): Response | undefined {
  const user = process.env.BASIC_AUTH_USER;
  const password = process.env.BASIC_AUTH_PASSWORD;
  if (!user || !password) return undefined;

  const header = request.headers.get('authorization');
  if (header?.startsWith('Basic ')) {
    try {
      const decoded = atob(header.slice(6));
      const separator = decoded.indexOf(':');
      if (decoded.slice(0, separator) === user && decoded.slice(separator + 1) === password) {
        return undefined;
      }
    } catch {
      // malformed header falls through to the challenge
    }
  }

  return new Response('This little universe is private.', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Our Little Universe", charset="UTF-8"' },
  });
}
