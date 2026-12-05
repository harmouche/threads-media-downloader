const RESOLVE_LIMIT = 20;
const DOWNLOAD_LIMIT = 40;
const WINDOW_SEC = 3600;

export { RESOLVE_LIMIT, DOWNLOAD_LIMIT, WINDOW_SEC };

type RateBucket = { count: number; windowStart: number };

function parseBucket(raw: string | null, now: number): RateBucket {
  if (!raw) return { count: 0, windowStart: now };
  try {
    const parsed = JSON.parse(raw) as RateBucket;
    if (now - parsed.windowStart < WINDOW_SEC) {
      return { count: parsed.count || 0, windowStart: parsed.windowStart || now };
    }
  } catch {
    /* reset */
  }
  return { count: 0, windowStart: now };
}

async function checkRateLimitKv(
  kv: KVNamespace,
  key: string,
  limit: number
): Promise<boolean> {
  const now = Math.floor(Date.now() / 1000);
  const raw = await kv.get(key);
  const bucket = parseBucket(raw, now);

  if (bucket.count >= limit) return false;

  await kv.put(
    key,
    JSON.stringify({ count: bucket.count + 1, windowStart: bucket.windowStart }),
    { expirationTtl: WINDOW_SEC + 60 }
  );
  return true;
}

/**
 * Best-effort edge rate limit via Cache API when KV is not bound.
 * Not perfectly atomic across PoPs, but stops casual spam without paid KV.
 */
async function checkRateLimitCache(key: string, limit: number): Promise<boolean> {
  const now = Math.floor(Date.now() / 1000);
  const windowId = Math.floor(now / WINDOW_SEC);
  const cacheKey = new Request(
    `https://downloadthreads.internal/rate/${encodeURIComponent(key)}/${windowId}`
  );
  const cache = caches.default;

  let count = 0;
  const hit = await cache.match(cacheKey);
  if (hit) {
    count = Number(await hit.text()) || 0;
  }
  if (count >= limit) return false;

  count += 1;
  await cache.put(
    cacheKey,
    new Response(String(count), {
      headers: {
        'Content-Type': 'text/plain',
        'Cache-Control': `public, max-age=${WINDOW_SEC + 60}`,
      },
    })
  );
  return true;
}

export async function checkRateLimit(
  kv: KVNamespace | undefined,
  key: string,
  limit: number
): Promise<boolean> {
  try {
    if (kv) return await checkRateLimitKv(kv, key, limit);
    return await checkRateLimitCache(key, limit);
  } catch (e) {
    console.log('rate_limit_error', e instanceof Error ? e.message : e);
    // Fail closed on rate-limit infrastructure errors in production paths.
    return false;
  }
}

export function clientIp(request: Request): string {
  return request.headers.get('CF-Connecting-IP') || 'unknown';
}

export function isInsecureDev(env: { ALLOW_INSECURE_DEV?: string }): boolean {
  return env.ALLOW_INSECURE_DEV === 'true' || env.ALLOW_INSECURE_DEV === '1';
}

/** Tighter in production; loftier locally so `npm run gate` can re-run. */
export function resolveLimitFor(env: { ALLOW_INSECURE_DEV?: string }): number {
  return isInsecureDev(env) ? 200 : RESOLVE_LIMIT;
}

export function downloadLimitFor(env: { ALLOW_INSECURE_DEV?: string }): number {
  return isInsecureDev(env) ? 400 : DOWNLOAD_LIMIT;
}

/**
 * Turnstile is required unless ALLOW_INSECURE_DEV is set (local gate only).
 */
export async function verifyTurnstile(
  secret: string | undefined,
  token: string | undefined,
  ip: string,
  env?: { ALLOW_INSECURE_DEV?: string }
): Promise<{ ok: boolean; reason?: string }> {
  const softDev = env ? isInsecureDev(env) : false;

  if (!secret) {
    if (softDev) return { ok: true, reason: 'dev_skip' };
    return { ok: false, reason: 'turnstile_not_configured' };
  }
  if (!token) return { ok: false, reason: 'missing_token' };

  const body = new URLSearchParams({
    secret,
    response: token,
    remoteip: ip,
  });

  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body,
    });
    const data = (await res.json()) as { success?: boolean };
    if (!data.success) return { ok: false, reason: 'verify_failed' };
    return { ok: true };
  } catch (e) {
    console.log('turnstile_verify_error', e instanceof Error ? e.message : e);
    return { ok: false, reason: 'verify_error' };
  }
}

export function jsonResponse(data: unknown, status = 200, request?: Request): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      ...(request ? corsHeaders(request) : {}),
    },
  });
}

export function errorResponse(
  message: string,
  status: number,
  request?: Request,
  code?: string
): Response {
  const body: { error: string; code?: string } = { error: message };
  if (code) body.code = code;
  return jsonResponse(body, status, request);
}

export function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get('Origin');
  const host = request.headers.get('Host');
  if (!host) return false;

  if (origin) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }

  // Some same-origin navigations omit Origin; accept matching Referer.
  const referer = request.headers.get('Referer');
  if (referer) {
    try {
      return new URL(referer).host === host;
    } catch {
      return false;
    }
  }

  return false;
}

/**
 * Block cross-site / non-browser resolve calls that omit a matching Origin or
 * Referer. Curl can still spoof Origin; Turnstile + IP rate limits cover that.
 */
export function rejectIfCrossOrigin(request: Request): Response | null {
  if (isSameOriginRequest(request)) return null;
  return errorResponse('Cross-origin requests are not allowed.', 403, request, 'forbidden_origin');
}

export function corsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get('Origin');
  const host = request.headers.get('Host');
  if (origin && host) {
    try {
      if (new URL(origin).host === host) {
        return {
          'Access-Control-Allow-Origin': origin,
          Vary: 'Origin',
        };
      }
    } catch {
      /* ignore */
    }
  }
  return {};
}
