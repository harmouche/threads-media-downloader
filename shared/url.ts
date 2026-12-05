/** Canonical public Threads permalink shapes we accept after normalization. */
export const THREADS_URL_RE =
  /^https?:\/\/(www\.)?threads\.(com|net)\/(?:(?:@[\w.]+\/post|t)\/[\w-]+|share\/[\w/-]+)\/?/i;

const POST_OR_T_RE =
  /^https?:\/\/(www\.)?threads\.(com|net)\/(?:@[\w.]+\/post|t)\/[\w-]+\/?/i;

const SHARE_RE =
  /^https?:\/\/(www\.)?threads\.(com|net)\/share\/[\w/-]+\/?/i;

export function stripTracking(url: string): string {
  try {
    const u = new URL(url.trim());
    u.hash = '';
    // Keep path only; drop tracking query params.
    return `${u.origin}${u.pathname}`;
  } catch {
    return url.trim().split('?')[0].split('#')[0];
  }
}

export function normalizeThreadsUrl(url: string): string {
  let u = stripTracking(url).replace(/threads\.net/gi, 'threads.com');
  if (!u.endsWith('/')) u += '/';
  return u;
}

export function isShareThreadsUrl(url: string): boolean {
  return SHARE_RE.test(stripTracking(url));
}

export function isCanonicalThreadsUrl(url: string): boolean {
  return POST_OR_T_RE.test(stripTracking(url));
}

export function isValidThreadsUrl(url: string): boolean {
  const cleaned = stripTracking(url);
  return POST_OR_T_RE.test(cleaned) || SHARE_RE.test(cleaned);
}

export function extractPostId(postUrl: string): string {
  const m = postUrl.match(/\/(?:post|t)\/([^/?#]+)/i);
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
    // Some responses stay on /share/ but embed a canonical permalink in HTML.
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
