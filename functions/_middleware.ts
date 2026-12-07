/**
 * Host policy:
 * - www → apex 301 (canonical https://downloadthreads.com)
 * - money/legal *.html → extensionless 301 (Cloudflare already 308s; we prefer one canonical)
 * - *.pages.dev / localhost → X-Robots-Tag noindex
 */
type MiddlewareContext = {
  request: Request;
  next: () => Promise<Response>;
};

const KEEP_HTML = new Set([
  '/spike-api.html',
  '/404.html',
  '/google902653ba7e21ba76.html',
]);

export const onRequest = async (context: MiddlewareContext): Promise<Response> => {
  const host = (context.request.headers.get('host') || '').toLowerCase().split(':')[0];
  const url = new URL(context.request.url);

  if (host === 'www.downloadthreads.com') {
    url.hostname = 'downloadthreads.com';
    return Response.redirect(url.toString(), 301);
  }

  const path = url.pathname;
  if (path.endsWith('.html') && !KEEP_HTML.has(path)) {
    url.pathname = path.slice(0, -5) || '/';
    return Response.redirect(url.toString(), 301);
  }

  const response = await context.next();

  const isPreview =
    host.endsWith('.pages.dev') ||
    host === 'localhost' ||
    host === '127.0.0.1';

  if (!isPreview) {
    return response;
  }

  const headers = new Headers(response.headers);
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
};
