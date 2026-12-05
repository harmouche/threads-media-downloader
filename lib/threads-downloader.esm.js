// ../threads-media-downloader/shared/url.ts
var THREADS_URL_RE = /^https?:\/\/(www\.)?threads\.(com|net)\/(?:(?:@[\w.]+\/post|t)\/[\w-]+|share\/[\w/-]+)\/?/i;
function stripTracking(url) {
  try {
    const u = new URL(url.trim());
    u.hash = "";
    return `${u.origin}${u.pathname}`;
  } catch {
    return url.trim().split("?")[0].split("#")[0];
  }
}
function normalizeThreadsUrl(url) {
  let u = stripTracking(url).replace(/threads\.net/gi, "threads.com");
  if (!u.endsWith("/")) u += "/";
  return u;
}
function isValidThreadsUrl(url) {
  return THREADS_URL_RE.test(stripTracking(url));
}

// src/threads/url.ts
function assertBrowser() {
  if (typeof window === "undefined") {
    throw new Error("This module runs in the browser only.");
  }
  if (location.protocol === "file:") {
    throw new Error("Open over HTTPS, not file://");
  }
}

// src/threads/api-resolve.ts
function apiBase() {
  if (typeof location !== "undefined" && location.origin) return location.origin;
  return "";
}
async function resolvePostViaApi(inputUrl, options) {
  assertBrowser();
  const postUrl = normalizeThreadsUrl(inputUrl);
  if (!isValidThreadsUrl(postUrl)) {
    throw new Error("Invalid URL. Use threads.com/@user/post/CODE, threads.com/t/CODE, or a public share link.");
  }
  const res = await fetch(`${apiBase()}/api/threads/post/media`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      url: postUrl,
      captchaToken: options?.captchaToken || ""
    }),
    signal: options?.signal
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `Resolve failed (${res.status})`);
  }
  return data;
}
function encodeProxyQuery(cdnUrl, proxy_auth) {
  const u = btoa(unescape(encodeURIComponent(cdnUrl))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const auth = btoa(unescape(encodeURIComponent(JSON.stringify(proxy_auth)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `u=${encodeURIComponent(u)}&auth=${encodeURIComponent(auth)}`;
}
function buildProxyUrl(cdnUrl, proxy_path, proxy_auth) {
  const q = encodeProxyQuery(cdnUrl, proxy_auth);
  return `${apiBase()}${proxy_path}?${q}`;
}

// src/threads/download-direct.ts
function extensionFromType(contentType) {
  if (contentType.includes("video")) return "mp4";
  if (contentType.includes("png")) return "png";
  return "jpg";
}
function isNetworkError(err) {
  if (!(err instanceof Error)) return false;
  return /failed to fetch|networkerror|load failed/i.test(err.message) || err.name === "TypeError";
}
async function readWithProgress(res, onProgress) {
  const total = Number(res.headers.get("Content-Length") || 0);
  const reader = res.body?.getReader();
  if (!reader) return res.blob();
  const chunks = [];
  let received = 0;
  for (; ; ) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      received += value.length;
      if (total > 0) {
        const pct = Math.min(99, Math.round(received / total * 100));
        onProgress?.(pct, `Downloading... ${pct}%`);
      } else {
        onProgress?.(50, `Downloading... ${Math.round(received / 1024)} KB`);
      }
    }
  }
  return new Blob(chunks, { type: res.headers.get("Content-Type") || "application/octet-stream" });
}
async function tryIosShare(blob, filename) {
  const file = new File([blob], filename, { type: blob.type, lastModified: Date.now() });
  const payload = { files: [file] };
  if (!navigator.canShare?.(payload)) return false;
  try {
    await navigator.share(payload);
    return true;
  } catch {
    return false;
  }
}
async function downloadVariant(variant, options) {
  const filename = `threads-${variant.content_type.includes("video") ? "video" : "photo"}.${extensionFromType(variant.content_type)}`;
  const { proxy_auth, onProgress, signal } = options;
  const directOpts = {
    credentials: "omit",
    referrerPolicy: "no-referrer-when-downgrade",
    signal
  };
  let res = null;
  try {
    onProgress?.(5, "Trying direct CDN...");
    res = await fetch(variant.url, directOpts);
    if (!res.ok) res = null;
  } catch (e) {
    if (!isNetworkError(e)) throw e;
  }
  if (!res) {
    onProgress?.(15, "Using proxy...");
    const proxyUrl = buildProxyUrl(variant.url, variant.proxy_path, proxy_auth);
    res = await fetch(proxyUrl, { signal });
    if (!res.ok) throw new Error(`Download failed (${res.status})`);
  }
  onProgress?.(20, "Saving...");
  // Avoid StreamSaver/service-worker iframes on Cloudflare Pages: unknown
  // SW download URLs fall through to index.html and trip X-Frame-Options.
  const blob = await readWithProgress(res, onProgress);
  if (blob.size < 5e3) throw new Error("Download too small. Try again or use Open raw link.");
  const shared = await tryIosShare(blob, filename);
  if (shared) onProgress?.(100, "Shared");
  return { blob, filename };
}

// src/threads/save.ts
async function saveBlob(blob, filename) {
  if ("showSaveFilePicker" in window) {
    const handle = await window.showSaveFilePicker({ suggestedName: filename });
    const writable = await handle.createWritable();
    await writable.write(blob);
    await writable.close();
    return;
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 6e4);
}

// src/index.ts
async function resolvePost(inputUrl, options) {
  return resolvePostViaApi(inputUrl, options);
}
async function downloadPost(inputUrl, options) {
  assertBrowser();
  const postUrl = normalizeThreadsUrl(inputUrl);
  if (!isValidThreadsUrl(postUrl)) {
    throw new Error("Invalid URL. Use threads.com/@user/post/CODE, threads.com/t/CODE, or a public share link.");
  }
  options?.onProgress?.(5, "Resolving post...");
  const resolved = await resolvePostViaApi(postUrl, {
    captchaToken: options?.captchaToken,
    signal: options?.signal
  });
  const allGroups = [...resolved.media.videos, ...resolved.media.images];
  const firstVariant = options?.variant || allGroups[0]?.variants[0];
  if (!firstVariant) throw new Error("No media found.");
  const { blob, filename } = await downloadVariant(firstVariant, {
    proxy_auth: options?.proxy_auth || resolved.proxy_auth,
    onProgress: options?.onProgress,
    signal: options?.signal
  });
  options?.onProgress?.(100, "Done");
  await saveBlob(blob, filename);
  return { blob, filename };
}
export {
  buildProxyUrl,
  downloadPost,
  downloadVariant,
  resolvePost,
  resolvePostViaApi,
  saveBlob
};
