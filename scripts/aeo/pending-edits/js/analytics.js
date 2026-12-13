import { captureReferralBucket } from './referral.js';

/**
 * GA4 helpers. Loads gtag only when window.__GA_MEASUREMENT_ID is a non-empty G- id.
 * Set the id in each public page (see DEPLOY.md). Leave empty for local/dev.
 */

function measurementId() {
  const id = typeof window !== 'undefined' ? window.__GA_MEASUREMENT_ID : '';
  return typeof id === 'string' ? id.trim() : '';
}

export function initAnalytics() {
  captureReferralBucket();
  const id = measurementId();
  if (!id || !id.startsWith('G-')) return;
  if (window.__gaInitialized) return;
  window.__gaInitialized = true;

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;
  gtag('js', new Date());
  // Privacy-friendly defaults: no Google signals / ads personalization in config.
  gtag('config', id, {
    anonymize_ip: true,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);
}

/**
 * @param {string} name
 * @param {Record<string, string | number | boolean | undefined>} [params]
 */
export function trackEvent(name, params = {}) {
  const id = measurementId();
  if (!id || typeof window.gtag !== 'function') return;
  const clean = {};
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') clean[k] = v;
  }
  window.gtag('event', name, clean);
}
