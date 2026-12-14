// ../threads-media-downloader/shared/url.ts
var HOST = "(?:www\\.)?threads\\.(?:com|net)";
var THREADS_URL_RE = new RegExp(
  "^https?:\\/\\/" + HOST + "\\/(?:(?:@[\\w.]+\\/post|t)\\/[\\w-]+|share\\/[\\w/-]+)\\/?$",
  "i"
);
var POST_OR_T_RE = new RegExp(
  "^https?:\\/\\/" + HOST + "\\/(?:@[\\w.]+\\/post|t)\\/[\\w-]+\\/?$",
  "i"
);
var SHARE_RE = new RegExp("^https?:\\/\\/" + HOST + "\\/share\\/[\\w/-]+\\/?$", "i");
var THREADS_HOST_RE = new RegExp("^https?:\\/\\/" + HOST + "(?:[/?#]|$)", "i");

function withThreadsScheme(raw) {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return "";
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return trimmed;
  return "https://" + trimmed.replace(/^\/\//, "");
}
function stripTracking(url) {
  const prepared = withThreadsScheme(url);
  try {
    const u = new URL(prepared);
    u.hash = "";
    return `${u.origin}${u.pathname}`;
  } catch {
    return prepared.split("?")[0].split("#")[0];
  }
}
function normalizeThreadsUrl(url) {
  let u = stripTracking(url).replace(/threads\.net/gi, "threads.com");
  if (u && !u.endsWith("/")) u += "/";
  return u;
}
function classifyThreadsUrl(raw) {
  if (!String(raw || "").trim()) return "empty";
  const cleaned = stripTracking(raw);
  if (POST_OR_T_RE.test(cleaned)) return "post";
  if (SHARE_RE.test(cleaned)) return "share";
  if (THREADS_HOST_RE.test(cleaned)) return "profile";
  return "not_threads";
}
function isValidThreadsUrl(url) {
  const kind = classifyThreadsUrl(url);
  return kind === "post" || kind === "share";
}
function rejectUrl(kind) {
  const err = new Error("Invalid URL. Use threads.com/@user/post/CODE, threads.com/t/CODE, or a public share link.");
  err.code = kind === "empty" ? "empty_url" : kind === "profile" ? "profile" : "not_threads";
  return err;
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
  const kind = classifyThreadsUrl(inputUrl);
  if (kind !== "post" && kind !== "share") throw rejectUrl(kind);
  const postUrl = normalizeThreadsUrl(inputUrl);
  const res = await fetch(`${apiBase()}/api/threads/post/media`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      url: postUrl,
      captchaToken: options?.captchaToken || ""
    }),
    signal: options?.signal
  });
  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }
  if (!res.ok) {
    const err = new Error(data.error || `Resolve failed (${res.status})`);
    err.code = data.code || "load_failed";
    throw err;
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
function isIosDevice() {
  const ua = navigator.userAgent || "";
  if (/iPad|iPhone|iPod/.test(ua)) return true;
  return navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
}
async function tryIosShare(blob, filename) {
  const file = new File([blob], filename, { type: blob.type, lastModified: Date.now() });
  const payload = { files: [file] };
  if (!navigator.canShare?.(payload)) return false;
  try {
    await navigator.share(payload);
    return true;
  } catch (e) {
    if (e && e.name === "AbortError") throw e;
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
  return { blob, filename };
}

// src/threads/save.ts
function saveWithAnchor(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 6e4);
  console.log("save via download", filename);
}
async function saveBlob(blob, filename) {
  if (isIosDevice()) {
    const shared = await tryIosShare(blob, filename);
    if (shared) return;
    saveWithAnchor(blob, filename);
    return;
  }
  if ("showSaveFilePicker" in window) {
    try {
      const handle = await window.showSaveFilePicker({ suggestedName: filename });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      console.log("save via picker", filename);
      return;
    } catch (e) {
      if (e && e.name === "AbortError") throw e;
      console.log("save picker skipped", e instanceof Error ? e.message : e);
    }
  }
  saveWithAnchor(blob, filename);
}

// src/index.ts
async function resolvePost(inputUrl, options) {
  return resolvePostViaApi(inputUrl, options);
}
async function downloadPost(inputUrl, options) {
  assertBrowser();
  const kind = classifyThreadsUrl(inputUrl);
  if (kind !== "post" && kind !== "share") throw rejectUrl(kind);
  const postUrl = normalizeThreadsUrl(inputUrl);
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
  classifyThreadsUrl,
  downloadPost,
  downloadVariant,
  normalizeThreadsUrl,
  resolvePost,
  resolvePostViaApi,
  saveBlob
};
