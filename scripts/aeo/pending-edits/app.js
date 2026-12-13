import {
  downloadVariant,
  resolvePostViaApi,
  saveBlob,
} from './lib/threads-downloader.esm.js';
import { initAnalytics, trackEvent } from './js/analytics.js';
import { recordSuccessfulDownload } from './js/referral.js';

const $ = (id) => document.getElementById(id);

let session = null;
let busy = false;
let turnstileWidgetId = null;
let captchaToken = '';
let siteKey = '';
let progressTimers = [];

async function loadAppConfig() {
  const cfg = await (window.__appConfigPromise || Promise.resolve({ turnstileSiteKey: '' }));
  siteKey = cfg.turnstileSiteKey || window.TURNSTILE_SITE_KEY || '';
}

function showError(msg) {
  const el = $('error');
  el.textContent = msg || '';
  el.classList.toggle('on', Boolean(msg));
}

function clearProgressTimers() {
  for (const t of progressTimers) clearTimeout(t);
  progressTimers = [];
}

function setProgress(on, label = 'Resolving media…', width = 12) {
  const wrap = $('progress');
  const bar = $('progressBar');
  const lab = $('progressLabel');
  wrap.classList.toggle('on', on);
  if (!on) {
    clearProgressTimers();
    bar.style.width = '0%';
    return;
  }
  lab.textContent = label;
  bar.style.width = `${width}%`;
}

function animateProgress() {
  clearProgressTimers();
  const steps = [
    [18, 'Checking link…', 200],
    [42, 'Fetching post…', 700],
    [68, 'Extracting media…', 1400],
    [88, 'Preparing downloads…', 2400],
    [96, 'Almost done…', 4000],
  ];
  for (const [width, label, delay] of steps) {
    progressTimers.push(setTimeout(() => setProgress(true, label, width), delay));
  }
}

function setLoading(on) {
  $('loadBtn').disabled = on;
  $('postUrl').disabled = on;
  $('pasteBtn').disabled = on;
  $('skeleton').classList.toggle('on', on);
  if (on) {
    $('results').style.display = 'none';
    setProgress(true, 'Resolving media…', 10);
    animateProgress();
  } else {
    setProgress(false);
  }
}

function updatePasteButton() {
  const has = Boolean($('postUrl').value.trim());
  $('pasteBtn').textContent = has ? 'Clear' : 'Paste';
}

async function onPasteClick() {
  const input = $('postUrl');
  if (input.value.trim()) {
    input.value = '';
    updatePasteButton();
    input.focus();
    return;
  }
  if (!window.isSecureContext || !navigator.clipboard?.readText) {
    showError('Clipboard paste needs HTTPS. Paste manually instead.');
    return;
  }
  try {
    const text = await navigator.clipboard.readText();
    input.value = (text || '').trim();
    updatePasteButton();
    showError('');
  } catch {
    showError('Could not read clipboard. Paste manually.');
  }
}

function renderTurnstile() {
  if (!siteKey || !window.turnstile) return;
  captchaToken = '';
  if (turnstileWidgetId != null) {
    window.turnstile.reset(turnstileWidgetId);
    return;
  }
  turnstileWidgetId = window.turnstile.render($('turnstile'), {
    sitekey: siteKey,
    theme: 'dark',
    callback: (token) => { captchaToken = token; },
    'expired-callback': () => { captchaToken = ''; },
  });
}

function variantLabel(v) {
  const hd = (v.width || 0) * (v.height || 0) >= 921600 ? ' HD' : '';
  const type = v.content_type.includes('video') ? 'MP4' : 'JPEG';
  return `${type} ${v.resolution}${hd}`;
}

function renderResults(data) {
  const root = $('results');
  root.innerHTML = '';
  let idx = 0;

  function addCard(kind, group) {
    idx += 1;
    const card = document.createElement('div');
    card.className = 'card';
    const title = document.createElement('h3');
    title.textContent = `${kind} ${idx}`;
    card.appendChild(title);

    if (group.thumbnail) {
      const img = document.createElement('img');
      img.className = 'thumb';
      img.src = group.thumbnail;
      img.alt = '';
      img.referrerPolicy = 'no-referrer-when-downgrade';
      card.appendChild(img);
    }

    const btns = document.createElement('div');
    for (const v of group.variants) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn btn-sm accent';
      b.textContent = `Download ${variantLabel(v)}`;
      b.onclick = () => startDownload(v);
      btns.appendChild(b);

      const linkRow = document.createElement('div');
      linkRow.className = 'link-row';
      const a = document.createElement('a');
      a.href = v.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = 'Open raw link';
      a.addEventListener('click', () => {
        trackEvent('download_click', {
          method: 'open_raw',
          content_type: v.content_type || 'unknown',
        });
      });
      linkRow.appendChild(a);
      btns.appendChild(linkRow);
    }
    card.appendChild(btns);
    root.appendChild(card);
  }

  for (const g of data.media.videos) addCard('Video', g);
  for (const g of data.media.images) addCard('Image', g);

  root.style.display = root.children.length ? 'block' : 'none';
}

async function startDownload(variant) {
  if (!session?.proxy_auth || busy) return;
  busy = true;
  trackEvent('download_click', {
    method: 'proxy',
    content_type: variant.content_type || 'unknown',
  });
  const modal = $('dlModal');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  $('dlTitle').textContent = 'Downloading…';
  $('dlBar').style.width = '0%';
  $('dlLabel').textContent = 'Do not close this tab';

  try {
    const { blob, filename } = await downloadVariant(variant, {
      proxy_auth: session.proxy_auth,
      onProgress: (pct, label) => {
        $('dlBar').style.width = `${pct}%`;
        if (label) $('dlLabel').textContent = label;
      },
    });
    if (blob.size > 5000) await saveBlob(blob, filename);
    recordSuccessfulDownload();
    $('dlTitle').textContent = 'Done';
  } catch (e) {
    $('dlTitle').textContent = 'Download failed';
    $('dlLabel').textContent = e.message || 'Try Open raw link';
  } finally {
    setTimeout(() => {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      busy = false;
    }, 800);
  }
}

async function loadMedia() {
  if (busy) return;
  const url = $('postUrl').value.trim();
  if (!url) {
    showError('Enter a Threads post URL');
    trackEvent('resolve_error', { reason: 'empty_url' });
    return;
  }
  if (siteKey && !captchaToken) {
    showError('Complete the captcha first');
    trackEvent('resolve_error', { reason: 'captcha_required' });
    renderTurnstile();
    return;
  }

  busy = true;
  showError('');
  $('postUrl').classList.remove('invalid');
  setLoading(true);
  session = null;

  try {
    const data = await resolvePostViaApi(url, { captchaToken: captchaToken || undefined });
    session = data;
    setProgress(true, 'Ready', 100);
    renderResults(data);
    const videoCount = data.media.videos.length;
    const imageCount = data.media.images.length;
    if (!videoCount && !imageCount) {
      showError('No media found in this post.');
      trackEvent('resolve_error', { reason: 'no_media' });
    } else {
      trackEvent('resolve_success', {
        video_count: videoCount,
        image_count: imageCount,
      });
    }
  } catch (e) {
    const msg = e.message || 'Load failed';
    showError(msg);
    if (/invalid url|invalid_url/i.test(msg)) $('postUrl').classList.add('invalid');
    let reason = 'load_failed';
    if (/invalid url|invalid_url/i.test(msg)) reason = 'invalid_url';
    else if (/private|restricted/i.test(msg)) reason = 'private_or_restricted';
    else if (/deleted|not found|404/i.test(msg)) reason = 'not_found';
    else if (/rate|limit/i.test(msg)) reason = 'rate_limited';
    else if (/captcha/i.test(msg)) reason = 'captcha';
    trackEvent('resolve_error', { reason });
  } finally {
    setLoading(false);
    busy = false;
    if (siteKey) renderTurnstile();
  }
}

$('loadBtn').addEventListener('click', loadMedia);
$('pasteBtn').addEventListener('click', onPasteClick);
$('postUrl').addEventListener('input', updatePasteButton);
$('postUrl').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') loadMedia();
});

updatePasteButton();

// Clear leftover StreamSaver service workers from earlier builds.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((regs) => {
    for (const reg of regs) {
      if (/streamsaver/i.test(reg.scope)) {
        reg.unregister().catch(() => {});
      }
    }
  });
}

initAnalytics();

loadAppConfig().then(() => {
  if (!siteKey) return;
  const t = setInterval(() => {
    if (window.turnstile) {
      clearInterval(t);
      renderTurnstile();
    }
  }, 200);
});
