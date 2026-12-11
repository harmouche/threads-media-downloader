# downloadthreads

Cloudflare Pages app that resolves public Threads posts and lets users download MP4/JPEG media.

**Product:** [downloadthreads.com](https://downloadthreads.com)  
**Stack:** Cloudflare Pages Functions, per-post HMAC CDN proxy, optional Turnstile, StreamSaver for large videos.

Modeled on the public resolve → CDN-link pattern used by sites like [fdown.net](https://fdown.net/) (see `docs/rea-fdown-findings.md`). Threads discovery uses oEmbed + embed HTML parsing, not Facebook scrape logic.

Server fetch uses the `facebookexternalhit` user agent so Meta returns embed HTML with CDN URLs (standard browser UAs often get a JS shell).

## Abuse / auth model

| Layer | Role |
|-------|------|
| **HMAC `proxy_auth`** | Required. Scopes CDN proxy downloads to URLs from a resolve (15 min). |
| **Turnstile** | Required in production. Local skip only with `ALLOW_INSECURE_DEV=true`. |
| **Same-origin** | Resolve API requires matching `Origin`/`Referer` (unless insecure dev). |
| **IP rate limits** | Always on via Cache API (20 resolves / 40 proxy downloads per IP per hour). |
| **KV** | Optional stronger rate-limit store if you bind `APP_KV`. |
| **CDN allowlist** | Proxy only fetches Meta CDN hosts. |

## Local dev

```bash
npm install
cp .dev.vars.example .dev.vars   # set PROXY_HMAC_SECRET
npm run dev
```

Open `http://localhost:8788` for the app or `http://localhost:8788/spike-api.html` for the Phase 0 gate.

Turnstile is **optional** locally: if `TURNSTILE_SECRET_KEY` is not set, the API skips captcha verification.

## Deploy (Cloudflare Pages)

See [DEPLOY.md](./DEPLOY.md). Project name: `downloadthreads`.

## Ship gate

```bash
npm run dev   # terminal 1
npm run gate  # terminal 2 — writes spike-api-results.json
```

## Usage

1. Paste a public Threads URL (`threads.com/@user/post/CODE`, `threads.com/t/CODE`, or a public share link)
2. Click **Download** (complete captcha when Turnstile is enabled)
3. Pick a quality and save, or use **Open raw link**

Videos save as MP4; images as JPEG.

## Pages

| Path | Purpose |
|------|---------|
| `/` | Paste → resolve → download |
| `/how-to` | Desktop + mobile steps |
| `/faq` | Common questions |
| `/terms` | Terms of use |
| `/privacy` | Privacy policy |
| `/disclaimer` | Meta non-affiliation |

## Privacy

- Post URLs are sent to the resolve API on our server.
- Turnstile tokens go to Cloudflare when enabled.
- Media is fetched from Meta CDN directly when possible; otherwise via HMAC-scoped proxy (15 min).
- Optional KV stores rate-limit counters only (not used by default).
- Edge cache may store public CDN bytes keyed by upstream URL.
- Public posts only.

## Module source

Browser module is built from `../social-media-downloader` when available:

```bash
cd ../social-media-downloader
npm run build && npm run copy
```

Vendored copy lives at `lib/threads-downloader.esm.js`.

## Spike / baseline

- `spike-api.html` — API ship gate
- `BASELINE.md` — test matrix and gate results
- `docs/rea-fdown-findings.md` — fdown.net public flow notes

## SEO / growth phases

- `docs/PHASE0.md` … `docs/PHASE2.md` — crawl, money pages, Wave A guides
- `docs/PHASE3.md` — earned media (start here for Phase 3)
- `docs/phase3-owner-ops.md` — Wave B/C/remeasure owner runbook
- `docs/phase3-targets.md` — frozen outreach CRM
