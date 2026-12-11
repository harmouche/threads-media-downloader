/**
 * Host policy:
 * - secret and shell probes → empty 404 (never the app shell)
 * - www → apex 301 (canonical https://downloadthreads.com)
 * - money/legal *.html → extensionless 301 (Cloudflare already 308s; we prefer one canonical)
 * - *.pages.dev / localhost → X-Robots-Tag noindex
 *
 * On 2026-12-05, before 404.html existed, Pages answered unknown paths with
 * index.html and status 200. LeakIX recorded that for /@vite/env and
 * /actuator/env. The body was HTML, not an env file. This check does not
 * depend on 404.html staying in place.
 */
type MiddlewareContext = {
  request: Request;
  next: () => Promise<Response>;
};

const PROBE_PATH =
  /(?:^|\/)\.(?:env|git|aws|ssh|npmrc|docker)(?:[./]|$)|(?:^|\/)(?:actuator|@vite)(?:\/|$)|wp-config|wp-login\.php|xmlrpc\.php|(?:^|\/)alfa\.php$|\.(?:php|bak|sql|pem|key|swp|save)$/i;

function isSensitiveProbe(pathname: string): boolean {
  let path = pathname;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    return true;
  }
  if (path.includes('..') || path.includes('\0')) return true;
  return PROBE_PATH.test(path);
}

function probeNotFound(pathname: string): Response {
  console.log('probe_blocked', pathname.slice(0, 180));
  return new Response(null, {
    status: 404,
    headers: {
      'Cache-Control': 'no-store',
      'Content-Length': '0',
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow',
      'Referrer-Policy': 'no-referrer',
    },
  });
}

const KEEP_HTML = new Set([
  '/spike-api.html',
  '/404.html',
  '/google902653ba7e21ba76.html',
]);

export const onRequest = async (context: MiddlewareContext): Promise<Response> => {
  const host = (context.request.headers.get('host') || '').toLowerCase().split(':')[0];
  const url = new URL(context.request.url);

  if (isSensitiveProbe(url.pathname)) {
    return probeNotFound(url.pathname);
  }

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
