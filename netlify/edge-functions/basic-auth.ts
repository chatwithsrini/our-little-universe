// Netlify Edge Function: optional HTTP Basic Auth for the whole site.
// Inactive unless BASIC_AUTH_USER and BASIC_AUTH_PASSWORD are set in Netlify.

declare const Netlify: { env: { get(name: string): string | undefined } };

export default async (request: Request, context: { next: () => Promise<Response> }) => {
  const user = Netlify.env.get('BASIC_AUTH_USER');
  const password = Netlify.env.get('BASIC_AUTH_PASSWORD');
  if (!user || !password) return context.next();

  const header = request.headers.get('authorization');
  if (header?.startsWith('Basic ')) {
    try {
      const decoded = atob(header.slice(6));
      const separator = decoded.indexOf(':');
      if (decoded.slice(0, separator) === user && decoded.slice(separator + 1) === password) {
        return context.next();
      }
    } catch {
      // malformed header falls through to the challenge
    }
  }

  return new Response('This little universe is private.', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Our Little Universe", charset="UTF-8"' },
  });
};
