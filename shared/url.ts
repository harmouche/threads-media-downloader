/** Canonical public Threads permalink shapes we accept after normalization. */
const HOST = '(?:www\\.)?threads\\.(?:com|net)';

export const THREADS_URL_RE = new RegExp(
  `^https?:\\/\\/${HOST}\\/(?:(?:@[\\w.]+\\/post|t)\\/[\\w-]+|share\\/[\\w/-]+)\\/?$`,
  'i'
);

const POST_OR_T_RE = new RegExp(
  `^https?:\\/\\/${HOST}\\/(?:@[\\w.]+\\/post|t)\\/[\\w-]+\\/?$`,
  'i'
);

const SHARE_RE = new RegExp(`^https?:\\/\\/${HOST}\\/share\\/[\\w/-]+\\/?$`, 'i');

const THREADS_HOST_RE = new RegExp(`^https?:\\/\\/${HOST}(?:[/?#]|$)`, 'i');

export type ThreadsLinkKind = 'empty' | 'not_threads' | 'profile' | 'post' | 'share';

/** Add https when someone pastes threads.com/... without a scheme. */
export function withThreadsScheme(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return trimmed;
  return `https://${trimmed.replace(/^\/\//, '')}`;
}

export function stripTracking(url: string): string {
  const prepared = withThreadsScheme(url);
  try {
    const u = new URL(prepared);
    u.hash = '';
    return `${u.origin}${u.pathname}`;
  } catch {
    return prepared.split('?')[0].split('#')[0];
  }
}

export function normalizeThreadsUrl(url: string): string {
  let u = stripTracking(url).replace(/threads\.net/gi, 'threads.com');
  if (u && !u.endsWith('/')) u += '/';
  return u;
}

export function classifyThreadsUrl(raw: string): ThreadsLinkKind {
  if (!raw.trim()) return 'empty';
  const cleaned = stripTracking(raw);
  if (POST_OR_T_RE.test(cleaned)) return 'post';
  if (SHARE_RE.test(cleaned)) return 'share';
  if (THREADS_HOST_RE.test(cleaned)) return 'profile';
  return 'not_threads';
}

export function isShareThreadsUrl(url: string): boolean {
  return SHARE_RE.test(stripTracking(url));
}

export function isCanonicalThreadsUrl(url: string): boolean {
  return POST_OR_T_RE.test(stripTracking(url));
}

export function isValidThreadsUrl(url: string): boolean {
  const kind = classifyThreadsUrl(url);
  return kind === 'post' || kind === 'share';
}

export function extractPostId(postUrl: string): string {
  const m = postUrl.match(/\/(?:post|t)\/([^/?#]+)\/?$/i);
  return m ? m[1] : '';
}

/**
 * Follow Threads share redirects to a canonical /@user/post/ or /t/ URL.
 * Share links often only redirect for mobile-like user agents.
 */
export async function resolveShareRedirect(shareUrl: string): Promise<string | null> {
  const normalized = normalizeThreadsUrl(shareUrl);
  try {
    const res = await fetch(normalized, {
      method: 'GET',
      redirect: 'follow',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
        Accept: 'text/html,application/xhtml+xml',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });
    const finalUrl = normalizeThreadsUrl(res.url || normalized);
    if (isCanonicalThreadsUrl(finalUrl) && extractPostId(finalUrl)) {
      return finalUrl;
    }
    const html = await res.text();
    const permalink =
      html.match(/https?:\/\/(?:www\.)?threads\.(?:com|net)\/(?:@[\w.]+\/post|t)\/[\w-]+/i)?.[0] ||
      html.match(/data-text-post-permalink="(https?:\/\/[^"]+)"/i)?.[1];
    if (permalink) {
      const canon = normalizeThreadsUrl(permalink);
      if (isCanonicalThreadsUrl(canon) && extractPostId(canon)) return canon;
    }
  } catch (e) {
    console.log('share redirect failed', e instanceof Error ? e.message : e);
  }
  return null;
}
