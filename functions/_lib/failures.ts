/** Legitimate resolve misses, kept so the owner can study them. Not a public API. */

const FAIL_TTL_SEC = 60 * 60 * 24 * 30;

const STORED_CODES = new Set([
  'share_unresolved',
  'private',
  'deleted',
  'no_media',
  'resolve_failed',
]);

export type FailureRecord = {
  url: string;
  code: string;
  postId?: string;
  viaShare?: boolean;
  createdOn: string;
  createdBy: 'anonymous';
};

export async function recordResolveFailure(
  env: Env,
  input: { url: string; code: string; postId?: string; viaShare?: boolean }
): Promise<void> {
  const createdOn = new Date().toISOString();
  const record: FailureRecord = {
    url: input.url,
    code: input.code,
    postId: input.postId || undefined,
    viaShare: Boolean(input.viaShare),
    createdOn,
    createdBy: 'anonymous',
  };
  console.log('resolve failure', JSON.stringify(record));
  if (!STORED_CODES.has(input.code) || !env.APP_KV) return;
  try {
    const id = crypto.randomUUID();
    await env.APP_KV.put(`fail:${createdOn}:${id}`, JSON.stringify(record), {
      expirationTtl: FAIL_TTL_SEC,
    });
  } catch (e) {
    console.error('resolve failure store', e instanceof Error ? e.message : e);
  }
}
