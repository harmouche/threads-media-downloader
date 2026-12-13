/**
 * Aggregate AI referral counts.
 * Binding: APP_KV (Cloudflare KV). Create it once if it is still commented out in wrangler.toml:
 *   npx wrangler kv namespace create APP_KV
 * Docs: https://developers.cloudflare.com/kv/get-started/
 * Then uncomment the [[kv_namespaces]] block and set the id.
 * Counts are bucket totals only. This route does not read or store post URLs, referrer paths, or IPs.
 */
import { corsHeaders, errorResponse, jsonResponse, rejectIfCrossOrigin } from '../../_lib/rate-limit';

const BUCKETS = [
  'chatgpt.com',
  'chat.openai.com',
  'perplexity.ai',
  'gemini.google.com',
  'copilot.microsoft.com',
  'claude.ai',
  'utm_source=openai',
  'utm_source=chatgpt.com',
  'other',
  'none',
] as const;

type Bucket = (typeof BUCKETS)[number];

type Counter = {
  count: number;
  createdOn: string;
  modifiedOn: string;
};

function isBucket(value: unknown): value is Bucket {
  return typeof value === 'string' && (BUCKETS as readonly string[]).includes(value);
}

function keyFor(bucket: string): string {
  return `aeo:referral:${bucket}`;
}

function log(event: string, fields: Record<string, string | number | boolean>) {
  console.log(JSON.stringify({ event, ...fields }));
}

export const onRequestOptions: PagesFunction<Env> = async ({ request }) => {
  const cors = corsHeaders(request);
  return new Response(null, {
    status: 204,
    headers: {
      ...cors,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
    },
  });
};

async function readCounter(kv: KVNamespace, bucket: string): Promise<Counter | null> {
  const raw = await kv.get(keyFor(bucket));
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Counter;
    return {
      count: Number(parsed.count) || 0,
      createdOn: typeof parsed.createdOn === 'string' ? parsed.createdOn : '',
      modifiedOn: typeof parsed.modifiedOn === 'string' ? parsed.modifiedOn : '',
    };
  } catch {
    log('aeo_referral_counter_corrupt', { bucket });
    return null;
  }
}

export const onRequestGet: PagesFunction<Env> = async ({ env, request }) => {
  const cross = rejectIfCrossOrigin(request);
  if (cross) return cross;
  if (!env.APP_KV) {
    log('aeo_referral_kv_unbound', { method: 'GET' });
    return jsonResponse({ ok: false, reason: 'kv_unbound', counts: null }, 200, request);
  }
  const counts: Record<string, Counter | null> = {};
  for (const bucket of BUCKETS) {
    counts[bucket] = await readCounter(env.APP_KV, bucket);
  }
  log('aeo_referral_read', { buckets: BUCKETS.length });
  return jsonResponse({ ok: true, counts }, 200, request);
};

export const onRequestPost: PagesFunction<Env> = async ({ env, request }) => {
  const cross = rejectIfCrossOrigin(request);
  if (cross) return cross;

  const length = Number(request.headers.get('content-length') || '0');
  if (length > 256) {
    log('aeo_referral_rejected', { reason: 'body_too_large' });
    return errorResponse('Body too large.', 400, request, 'bad_request');
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    log('aeo_referral_rejected', { reason: 'invalid_json' });
    return errorResponse('Invalid JSON.', 400, request, 'bad_request');
  }

  const bucket = body && typeof body === 'object' ? (body as { bucket?: unknown }).bucket : undefined;
  if (!isBucket(bucket)) {
    log('aeo_referral_rejected', { reason: 'bad_bucket' });
    return errorResponse('Unknown referral bucket.', 400, request, 'bad_request');
  }

  if (!env.APP_KV) {
    log('aeo_referral_kv_unbound', { method: 'POST', bucket });
    return jsonResponse({ ok: false, stored: false, reason: 'kv_unbound', bucket }, 200, request);
  }

  const now = new Date().toISOString();
  const current = (await readCounter(env.APP_KV, bucket)) || {
    count: 0,
    createdOn: now,
    modifiedOn: now,
  };
  const next: Counter = {
    count: current.count + 1,
    createdOn: current.createdOn || now,
    modifiedOn: now,
  };
  await env.APP_KV.put(keyFor(bucket), JSON.stringify(next));
  log('aeo_referral_increment', { bucket, count: next.count });
  return jsonResponse({ ok: true, stored: true, bucket, count: next.count }, 200, request);
};
