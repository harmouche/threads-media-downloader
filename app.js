import {
  classifyThreadsUrl,
  downloadVariant,
  normalizeThreadsUrl,
  resolvePostViaApi,
  saveBlob,
} from './lib/threads-downloader.esm.js';
import { initAnalytics, trackEvent } from './js/analytics.js';

const $ = (id) => document.getElementById(id);

const RESOLVE_CACHE_MAX = 5;
const RESOLVE_CACHE_MARGIN_SEC = 60;
const resolveCache = new Map();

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

const MISS = {
  empty: {
    title: 'Paste a Threads post link',
    body: 'The box is empty. Copy a post link from Threads and try again.',
  },
  not_threads: {
    title: 'That is not a Threads link',
    body: 'In the Threads app, open the post, tap Share, then Copy link.',
    actions: [{ href: './how-to', label: 'How to copy a link' }],
  },
  profile: {
    title: 'That is a profile or feed, not a post',
    body: 'Open one post, tap Share, then Copy link, and paste that here.',
  },
  private: {
    title: 'This post is private',
    body: 'The account restricted this post. That is not something you did wrong. Try another public post.',
    retry: true,
  },
  deleted: {
    title: 'This post is gone',
    body: 'Threads no longer has this post. Try a different one.',
    retry: true,
  },
  no_media: {
    title: 'This post has no photo or video',
    body: 'Text-only posts have nothing to save. Pick a post that has a photo or video.',
    retry: true,
  },
  share_unresolved: {
    title: 'That share link will not open',
    body: 'Open it in Threads, then tap Share and Copy link on the post itself.',
  },
  captcha: {
    title: 'Finish the check first',
    body: 'Complete the captcha below, then press Download again on the same link.',
  },
  rate_limit: {
    title: 'Too many tries just now',
    body: 'Wait a minute, then paste the same link and try again.',
  },
  resolve_failed: {
    title: 'We could not read that post',
    body: 'Try the same link again in a moment. If it keeps failing, open the post in Threads and copy the link again.',
  },
  load_failed: {
    title: 'We could not open that post',
    body: 'Check the link and try again in a moment.',
  },
  clipboard_https: {
    title: 'Paste it yourself',
    body: 'Clipboard paste needs HTTPS. Copy the link and paste it into the box.',
  },
  clipboard_denied: {
    title: 'Paste it yourself',
    body: 'The clipboard could not be read. Copy the link and paste it into the box.',
  },
};

function clearMiss() {
  const box = $('miss');
  box.hidden = true;
  $('missTitle').textContent = '';
  $('missBody').textContent = '';
  $('missActions').replaceChildren();
}

function focusLink() {
  const input = $('postUrl');
  input.focus();
  input.select();
}

function showMiss(code) {
  const copy = MISS[code] || MISS.load_failed;
  $('missTitle').textContent = copy.title;
  $('missBody').textContent = copy.body;
  const actions = $('missActions');
  actions.replaceChildren();
  for (const action of copy.actions || []) {
    const link = document.createElement('a');
    link.className = 'miss-link';
    link.href = action.href;
    link.textContent = action.label;
    actions.appendChild(link);
  }
  if (copy.retry) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'miss-link';
    button.textContent = 'Try another link';
    button.addEventListener('click', focusLink);
    actions.appendChild(button);
  }
  $('miss').hidden = false;
}

function showError(msg) {
  if (!msg) {
    clearMiss();
    return;
  }
  showMiss('load_failed');
  $('missTitle').textContent = msg;
  $('missBody').textContent = '';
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
    showMiss('clipboard_https');
    return;
  }
  try {
    const text = await navigator.clipboard.readText();
    input.value = (text || '').trim();
    updatePasteButton();
    showError('');
  } catch {
    showMiss('clipboard_denied');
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

let pendingSave = null;

function closeDownloadModal() {
  const modal = $('dlModal');
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  $('dlSave').hidden = true;
  $('dlSave').disabled = false;
  pendingSave = null;
  busy = false;
}

async function startDownload(variant) {
  if (!session?.proxy_auth || busy) return;
  busy = true;
  pendingSave = null;
  trackEvent('download_click', {
    method: 'proxy',
    content_type: variant.content_type || 'unknown',
  });
  const modal = $('dlModal');
  const saveBtn = $('dlSave');
  saveBtn.hidden = true;
  saveBtn.disabled = false;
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
    pendingSave = { blob, filename };
    $('dlTitle').textContent = 'Ready to save';
    $('dlBar').style.width = '100%';
    $('dlLabel').textContent = 'Save this file to your device.';
    saveBtn.hidden = false;
  } catch (e) {
    pendingSave = null;
    $('dlTitle').textContent = 'Download failed';
    $('dlLabel').textContent = e.message || 'Try Open raw link';
    setTimeout(closeDownloadModal, 1600);
  }
}

$('dlSave').addEventListener('click', async () => {
  if (!pendingSave) return;
  const saveBtn = $('dlSave');
  saveBtn.disabled = true;
  try {
    await saveBlob(pendingSave.blob, pendingSave.filename);
    $('dlTitle').textContent = 'Saved';
    $('dlLabel').textContent = 'The file is on your device.';
    saveBtn.hidden = true;
    pendingSave = null;
    setTimeout(closeDownloadModal, 700);
  } catch (e) {
    if (e && e.name === 'AbortError') {
      saveBtn.disabled = false;
      return;
    }
    $('dlTitle').textContent = 'Could not save';
    $('dlLabel').textContent = e.message || 'Try again.';
    saveBtn.disabled = false;
  }
});

$('dlModal').addEventListener('click', (e) => {
  if (e.target === $('dlModal') && pendingSave) closeDownloadModal();
});

function rememberResolve(url, data) {
  const exp = Number(data?.proxy_auth?.exp) || 0;
  if (!exp) return;
  const key = normalizeThreadsUrl(url);
  if (resolveCache.has(key)) resolveCache.delete(key);
  resolveCache.set(key, data);
  while (resolveCache.size > RESOLVE_CACHE_MAX) {
    const oldest = resolveCache.keys().next().value;
    resolveCache.delete(oldest);
  }
}

function cachedResolve(url) {
  const key = normalizeThreadsUrl(url);
  const data = resolveCache.get(key);
  if (!data) return null;
  const exp = Number(data.proxy_auth?.exp) || 0;
  const now = Math.floor(Date.now() / 1000);
  if (exp - now <= RESOLVE_CACHE_MARGIN_SEC) {
    resolveCache.delete(key);
    console.log('resolve cache expired', key);
    return null;
  }
  resolveCache.delete(key);
  resolveCache.set(key, data);
  return data;
}

function showCached(data) {
  session = data;
  showError('');
  $('postUrl').classList.remove('invalid');
  renderResults(data);
  console.log('resolve cache hit', data.meta?.post_url || '');
  trackEvent('resolve_success', {
    video_count: data.media.videos.length,
    image_count: data.media.images.length,
    cached: 1,
  });
}

async function loadMedia() {
  if (busy) return;
  const url = $('postUrl').value.trim();
  const kind = classifyThreadsUrl(url);
  if (kind !== 'post' && kind !== 'share') {
    const reason = kind === 'empty' ? 'empty' : kind;
    showMiss(reason);
    $('postUrl').classList.toggle('invalid', kind !== 'empty');
    trackEvent('resolve_error', { reason: kind === 'empty' ? 'empty_url' : kind });
    return;
  }
  const cached = cachedResolve(url);
  if (cached) {
    showCached(cached);
    return;
  }
  if (siteKey && !captchaToken) {
    showMiss('captcha');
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
      showMiss('no_media');
      trackEvent('resolve_error', { reason: 'no_media' });
    } else {
      rememberResolve(url, data);
      trackEvent('resolve_success', {
        video_count: videoCount,
        image_count: imageCount,
      });
    }
  } catch (e) {
    const code = e.code || 'load_failed';
    const pasted = classifyThreadsUrl($('postUrl').value);
    const panel =
      code === 'invalid_url' || code === 'empty_url'
        ? pasted === 'profile'
          ? 'profile'
          : pasted === 'empty'
            ? 'empty'
            : 'not_threads'
        : code;
    showMiss(panel);
    if (code === 'not_threads' || code === 'profile' || code === 'invalid_url') {
      $('postUrl').classList.add('invalid');
    }
    trackEvent('resolve_error', { reason: code });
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
