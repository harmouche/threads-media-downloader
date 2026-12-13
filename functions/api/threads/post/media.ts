import { signProxyAuth } from '../../../_lib/proxy-auth';
import {
  buildEmbedUrlFromPermalink,
  fetchOEmbedServer,
  permalinkFromOEmbedHtml,
} from '../../../_lib/oembed';
import {
  collectAllCdnUrls,
  resolveMediaFromPages,
} from '../../../_lib/parse';
import type { ResolveResponse } from '../../../_lib/types';
import {
  checkRateLimit,
  clientIp,
  corsHeaders,
  errorResponse,
  jsonResponse,
  rejectIfCrossOrigin,
  resolveLimitFor,
  verifyTurnstile,
} from '../../../_lib/rate-limit';
import { recordResolveFailure } from '../../../_lib/failures';
import {
  classifyThreadsUrl,
  extractPostId,
  isCanonicalThreadsUrl,
  isShareThreadsUrl,
  normalizeThreadsUrl,
  resolveShareRedirect,
} from '../../../_lib/url';

function buildEmbedUrlFromPostUrl(postUrl: string): string {
  const base = postUrl.replace(/\/$/, '');
  return `${base}/embed/`;
}

function mapOembedError(msg: string): { message: string; code: string } {
  if (/not authorized to see|private/i.test(msg)) {
    return { message: 'The thread you entered is private.', code: 'private' };
  }
  if (/does not exist|not found|invalid thread/i.test(msg)) {
    return { message: 'The thread is invalid, deleted, or private.', code: 'deleted' };
  }
  return {
    message: msg
      .replace(/Sorry, that page does not exist./i, 'Invalid Thread')
      .replace(/Sorry, you are not authorized to see this status./i, 'The thread you entered is private.')
      .replace(/No status found with that ID./i, 'Invalid Thread.')
      .replace(/Not Found/i, 'The thread is invalid, deleted, or private.'),
    code: 'resolve_failed',
  };
}

async function canonicalizeInputUrl(rawUrl: string): Promise<
  | { ok: true; postUrl: string; postId: string; viaShare: boolean }
  | { ok: false; message: string; code: string; status: number }
> {
  const kind = classifyThreadsUrl(rawUrl);
  if (kind !== 'post' && kind !== 'share') {
    return {
      ok: false,
      status: 400,
      code: 'invalid_url',
      message: 'Invalid URL. Use threads.com/@user/post/CODE, threads.com/t/CODE, or a public share link.',
    };
  }

  let postUrl = normalizeThreadsUrl(rawUrl);
  let viaShare = false;

  if (isShareThreadsUrl(postUrl) || !isCanonicalThreadsUrl(postUrl)) {
    console.log('resolve share redirect start', postUrl);
    const resolved = await resolveShareRedirect(postUrl);
    if (!resolved) {
      return {
        ok: false,
        status: 404,
        code: 'share_unresolved',
        message: 'Could not resolve that share link to a public post.',
      };
    }
    postUrl = resolved;
    viaShare = true;
    console.log('resolve share redirect ok', postUrl);
  }

  const postId = extractPostId(postUrl);
  if (!postId) {
    return {
      ok: false,
      status: 400,
      code: 'invalid_url',
      message: 'Could not extract post id.',
    };
  }

  return { ok: true, postUrl, postId, viaShare };
}

function keepFailure(
  context: { env: Env; waitUntil?: (promise: Promise<unknown>) => void },
  input: { url: string; code: string; postId?: string; viaShare?: boolean }
) {
  const task = recordResolveFailure(context.env, input);
  try {
    if (context.waitUntil) context.waitUntil(task);
  } catch (e) {
    console.error('resolve failure wait', e instanceof Error ? e.message : e);
  }
}

async function resolvePost(postUrl: string, postId: string) {
  let embedUrl = buildEmbedUrlFromPostUrl(postUrl);
  let oembedUsed = false;
  let oembedPrivate = false;
  let oembedNotFound = false;

  try {
    const oembed = await fetchOEmbedServer(postUrl);
    const permalink = permalinkFromOEmbedHtml(oembed.html);
    if (permalink) {
      embedUrl = buildEmbedUrlFromPermalink(permalink);
      oembedUsed = true;
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : '';
    if (/not authorized to see|private/i.test(msg) && !/does not exist|not found/i.test(msg)) {
      oembedPrivate = true;
    }
    if (/does not exist|not found/i.test(msg)) {
      oembedNotFound = true;
    }
    console.log('oembed skip', postId, msg);
  }

  if (oembedPrivate) {
    throw Object.assign(new Error('The thread you entered is private.'), {
      status: 404,
      code: 'private',
    });
  }

  const parsed = await resolveMediaFromPages(postUrl, embedUrl, postId);
  return { parsed, oembedUsed, oembedPrivate, oembedNotFound };
}

export const onRequestOptions: PagesFunction<Env> = async ({ request }) => {
  const cors = corsHeaders(request);
  return new Response(null, {
    status: 204,
    headers: {
      ...cors,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
    },
  });
};

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  const crossOrigin = rejectIfCrossOrigin(request);
  if (crossOrigin) return crossOrigin;

  const ip = clientIp(request);

  if (!env.PROXY_HMAC_SECRET) {
    console.error('media: PROXY_HMAC_SECRET not configured');
    return errorResponse('Server misconfigured.', 500, request, 'misconfigured');
  }

  const resolveLimit = resolveLimitFor(env);
  const allowed = await checkRateLimit(env.APP_KV, `resolve:${ip}`, resolveLimit);
  if (!allowed) {
    console.log('resolve rate_limited', JSON.stringify({ ip, limit: resolveLimit }));
    return errorResponse('Too many requests. Try again later.', 429, request, 'rate_limit');
  }

  let body: { url?: string; captchaToken?: string };
  try {
    body = await request.json();
  } catch {
    return errorResponse('Invalid JSON body.', 400, request, 'bad_request');
  }

  const turnstile = await verifyTurnstile(
    env.TURNSTILE_SECRET_KEY,
    body.captchaToken,
    ip,
    env
  );
  if (!turnstile.ok) {
    console.log('resolve captcha_failed', JSON.stringify({ ip, reason: turnstile.reason }));
    if (turnstile.reason === 'turnstile_not_configured') {
      return errorResponse(
        'Captcha is not configured on the server.',
        503,
        request,
        'misconfigured'
      );
    }
    return errorResponse('Captcha verification failed.', 403, request, 'captcha');
  }

  const rawUrl = (body.url || '').trim();
  if (!rawUrl) return errorResponse('Missing url.', 400, request, 'bad_request');

  const canon = await canonicalizeInputUrl(rawUrl);
  if (!canon.ok) {
    console.log('resolve canonicalize_fail', JSON.stringify({ code: canon.code, rawUrl }));
    if (canon.code === 'share_unresolved') {
      keepFailure(context, { url: normalizeThreadsUrl(rawUrl), code: canon.code, viaShare: true });
    }
    return errorResponse(canon.message, canon.status, request, canon.code);
  }

  const { postUrl, postId, viaShare } = canon;

  try {
    const { parsed, oembedUsed, oembedPrivate, oembedNotFound } = await resolvePost(postUrl, postId);

    if (parsed.rawVariantCount === 0) {
      const code = oembedPrivate
        ? 'private'
        : oembedUsed
          ? 'no_media'
          : oembedNotFound
            ? 'deleted'
            : 'resolve_failed';
      const msg =
        code === 'private'
          ? 'The thread you entered is private.'
          : code === 'no_media'
            ? 'No video or image found in this post.'
            : code === 'deleted'
              ? 'The thread is invalid, deleted, or private.'
              : 'Could not read media from this post.';
      console.log('resolve empty', JSON.stringify({ postId, code, oembedUsed, oembedNotFound, viaShare }));
      keepFailure(context, { url: postUrl, code, postId, viaShare });
      return errorResponse(msg, code === 'resolve_failed' ? 500 : 404, request, code);
    }

    const cdnUrls = collectAllCdnUrls(parsed.media);
    const proxy_auth = await signProxyAuth(env.PROXY_HMAC_SECRET, postId, cdnUrls);

    const response: ResolveResponse = {
      meta: { thread_id: postId, post_url: postUrl },
      proxy_auth,
      media: parsed.media,
    };

    if (!env.TURNSTILE_SECRET_KEY) {
      response.parserDebug = {
        source: parsed.parserSource,
        rawVariantCount: parsed.rawVariantCount,
      };
    }

    console.log(
      'resolve ok',
      JSON.stringify({
        postId,
        variants: parsed.rawVariantCount,
        source: parsed.parserSource,
        viaShare,
        videos: parsed.media.videos.length,
        images: parsed.media.images.length,
      })
    );

    return jsonResponse(response, 200, request);
  } catch (e) {
    const raw = e instanceof Error ? e.message : 'Resolve failed';
    const status = (e as Error & { status?: number }).status || 500;
    const explicitCode = (e as Error & { code?: string }).code;
    const mapped = mapOembedError(raw);
    const code = explicitCode || mapped.code;
    console.log('resolve fail', JSON.stringify({ postId, code, msg: raw, viaShare }));
    keepFailure(context, { url: postUrl, code, postId, viaShare });
    return errorResponse(
      explicitCode === 'private' ? raw : mapped.message,
      status >= 400 && status < 600 ? status : 500,
      request,
      code
    );
  }
};
