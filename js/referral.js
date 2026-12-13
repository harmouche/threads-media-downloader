/**
 * AI referral buckets for a successful download.
 * Stores the bucket name only. Never stores the Threads URL, the referrer path, or an IP.
 */

export const REFERRAL_BUCKETS = [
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
];

const STORAGE_KEY = 'dt_ref_bucket';

export function classifyReferral(referrer, utmSource) {
  const utm = String(utmSource || '').trim().toLowerCase();
  if (utm === 'openai') return 'utm_source=openai';
  if (utm === 'chatgpt.com') return 'utm_source=chatgpt.com';

  let host = '';
  if (referrer) {
    try {
      host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, '');
    } catch {
      host = '';
    }
  }

  const named = [
    'chatgpt.com',
    'chat.openai.com',
    'perplexity.ai',
    'gemini.google.com',
    'copilot.microsoft.com',
    'claude.ai',
  ];
  if (named.includes(host)) return host;
  if (!host && !utm) return 'none';
  return 'other';
}

export function captureReferralBucket() {
  if (typeof sessionStorage === 'undefined' || typeof location === 'undefined') return 'none';
  try {
    const existing = sessionStorage.getItem(STORAGE_KEY);
    if (existing && REFERRAL_BUCKETS.includes(existing)) return existing;
    const utm = new URLSearchParams(location.search).get('utm_source');
    const referrer = typeof document !== 'undefined' ? document.referrer : '';
    const bucket = classifyReferral(referrer, utm);
    sessionStorage.setItem(STORAGE_KEY, bucket);
    return bucket;
  } catch (err) {
    console.warn('aeo_referral_capture_failed', err && err.name ? err.name : 'error');
    return 'none';
  }
}

export function recordSuccessfulDownload() {
  const bucket = captureReferralBucket();
  const safe = REFERRAL_BUCKETS.includes(bucket) ? bucket : 'other';
  fetch('/api/aeo/referral', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    keepalive: true,
    body: JSON.stringify({ bucket: safe }),
  })
    .then((res) => {
      if (!res.ok) console.warn('aeo_referral_http', res.status);
    })
    .catch(() => {
      console.warn('aeo_referral_network');
    });
}
