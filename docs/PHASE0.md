# downloadthreads Phase 0 — 2026-12-05

Crawl, measure, baseline. Day-7 success is crawlable + submitted + baselines filed, not full rankings.

## Locked decisions

| Decision | Value |
|----------|-------|
| Canonical host | `https://downloadthreads.com` (apex) |
| Analytics | GA4 via `window.__GA_MEASUREMENT_ID` + [js/analytics.js](../js/analytics.js) |
| Events | `resolve_success`, `resolve_error`, `download_click` |
| Preview indexing | `X-Robots-Tag: noindex, nofollow` on `*.pages.dev` / localhost ([functions/_middleware.ts](../functions/_middleware.ts)) |
| `www` policy | Middleware **301** `www.downloadthreads.com` → apex |
| Spike page | `noindex,nofollow` + robots `Disallow` |

## Properties

| Property | Status |
|----------|--------|
| Google Search Console | **Verified** (human, 2026-12-07) + sitemap submitted + URL Inspection on money URLs |
| Bing Webmaster | **Verified** (human, 2026-12-07) + sitemap submitted |
| GA4 Measurement ID | **Set** `G-PHHFNQ127G` on public pages; Realtime + custom events confirmed by owner |
| GSC ↔ GA4 link | **Linked** (human, 2026-12-07) |

## Crawl / bot gate (CLI verified post-deploy)

Deployed with:

```bash
npm run deploy
# → https://0900018d.downloadthreads.pages.dev (production custom domain updated)
```

Verification (Googlebot UA / browser UA), **2026-12-05 ~23:11 UTC**:

| Check | Result | Notes |
|-------|--------|-------|
| `/` Googlebot | **HTTP/2 200** | Pass |
| `/robots.txt` | **200 `text/plain`** | Real body: Allow `/`, Disallow `/api/` + `/spike-api.html`, Sitemap line |
| `/sitemap.xml` | **200 `application/xml`** | Real urlset with 6 money/legal URLs |
| Missing path | **HTTP/2 404** + `404.html` body | Soft-200 SPA fallback fixed |
| `www` → apex | **HTTP/2 301** → `https://downloadthreads.com/` | Middleware |
| Preview `X-Robots-Tag` | **`noindex, nofollow`** on `0900018d.downloadthreads.pages.dev` | Pass |
| `/og-image.png` | **200 `image/png`** | Pass |
| `/js/analytics.js` | **200** | Pass |
| Home canonical + WebApplication JSON-LD | Present live | Pass |
| FAQ/HowTo JSON-LD | Present live | Pass |
| Spike `noindex` meta | Present live | Pass |

```bash
curl -sI -A "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" https://downloadthreads.com/
curl -sI -A "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" https://downloadthreads.com/robots.txt
curl -sI https://www.downloadthreads.com/
curl -sI https://0900018d.downloadthreads.pages.dev/
```

**Go/no-go:** Crawl gate **PASS** after deploy.

## Index (GSC still required)

| URL | In sitemap | Live robots intent | Indexed |
|-----|------------|--------------------|---------|
| `/` | Yes | index | Submitted / inspected in GSC (2026-12-07); wait for crawl |
| `/how-to.html` | Yes | index | Submitted / inspected in GSC (2026-12-07); wait for crawl |
| `/faq.html` | Yes | index | Submitted / inspected in GSC (2026-12-07); wait for crawl |
| `/terms.html` | Yes | index | In sitemap |
| `/privacy.html` | Yes | index | In sitemap |
| `/disclaimer.html` | Yes | index | In sitemap |
| `/spike-api.html` | No | noindex | Should stay absent |

## Organic baseline

Sheet: [phase0-baselines.md](./phase0-baselines.md). Tooling snapshot **2026-12-05** (not a substitute for logged-out Google UI).

| # | Query | Top domains observed | We appear? |
|---|-------|----------------------|------------|
| 1 | download threads video | tapdl.com, threadster.app, dlthreads.com, threaddown.com, spybroski.com | No |
| 2 | threads video downloader | threadster.app, threaddown.com, videocatch.org, savethreads.io, thvio.com | No |
| 3 | download threads photos | savefromthreads.com, threadsdownloads.com, extractpics.com, toolzin.com, publer.com | No |
| 4 | threads downloader | threadsdownloader.org, snapvn.com, threadsmate.com, lovethreads.net, savethreads.io | No |
| 5 | download threads video iphone | threadsaveapp.com, thrdown.com, snapvn.com, airmore.ai, tvdl.app | No |
| 6 | how to download threads video | threadsdo.com, threadsvideodl.com, curl-x.com, threadster.app, skachok.com | No |
| 7 | threads.net video download | threaddown.com, threadsdownloads.com, videocatch.org, allmediatool.com, threadster.app | No |
| 8 | save threads video | savethread.app, threadsaveapp.com, threadsdl.app, circleboom.com, threadster.app | No |
| 9–11 | brand queries | lookalikes (dlthreads etc.); **downloadthreads.com not in top results** | No |

### Competitor set to track

1. tapdl.com  
2. threadster.app  
3. threaddown.com  
4. dlthreads.com  
5. savethreads.io  

## AI baseline

Filled in [phase0-baselines.md](./phase0-baselines.md). Free-web Chrome extension runs **2026-12-07** unless noted.

| Engine | Brand mention | URL citation | Status |
|--------|---------------|--------------|--------|
| ChatGPT (free web) | 10/19 | 2/19 | **Done** (prompt 14 timeout excluded) |
| Claude (free web) | 3/20 | 1/20 | **Done** |
| Perplexity (free web) | 3/20 | 1/20 | **Done** |
| Gemini (free web) | 3/20 | 1/20 | **Done** |
| Gemini API | 2/19 | 1/19 | **Done** 2026-12-05/06 (prompt 17 = 503) |
| Google AI Overview/Mode | — | — | Optional / not automatable |
| Copilot | — | — | Optional / not automatable |
| Web-search synthesis proxy | ~0/20 | ~0/20 | **Confirmed** 2026-12-05 |

## Analytics verify

- [x] Realtime pageview on `/` (`G-PHHFNQ127G`) — owner confirmed 2026-12-07
- [x] `resolve_success` after a public resolve with media — owner confirmed
- [x] `resolve_error` (empty URL or bad URL) — owner confirmed
- [x] `download_click` (proxy Download and/or Open raw link) — owner confirmed

## Remaining human ops

1. ~~Confirm GA4 Realtime/DebugView shows pageview + custom events~~ **Done**  
2. ~~Finish Search Console verify + Bing Webmaster~~ **Done**  
3. ~~Submit sitemap in both dashboards~~ **Done**  
4. ~~URL Inspection for `/`, `/how-to.html`, `/faq.html`~~ **Done**  
5. ~~Run free-web AI prompts (ChatGPT / Claude / Perplexity / Gemini)~~ **Done** → [phase0-baselines.md](./phase0-baselines.md)  
6. Optional: Copilot + Google AI Overview/Mode; Rich Results Test on FAQ/HowTo  
7. Optional: logged-out Google UI pass to fill SERP AI Overview columns (still `unknown` from tooling)

## Exit into Phase 1

| Criterion | Met? |
|-----------|------|
| Bot gate home 200 | **Yes** |
| Bot gate robots real text 200 | **Yes** |
| 404 not soft-200 | **Yes** |
| www → apex 301 | **Yes** |
| Preview noindex header | **Yes** |
| Sitemap accepted in GSC/Bing | **Yes** (owner confirmed 2026-12-07) |
| GA4 events live | **Yes** (owner confirmed 2026-12-07) |
| SERP baseline dated | **Yes** (tooling; AI Overview cols optional) |
| AI baseline dated | **Yes** (ChatGPT, Claude, Perplexity, Gemini free web + Gemini API) |

**Phase 0 gate: closed** on crawl/host + measurement + webmaster + free-web AI baselines. Optional Copilot / AI Overview and Rich Results Test can trail into Phase 1.

---

## Implementation assessment (updated post-deploy)

### Verdict

Phase 0 is **complete** for the locked exit bar: crawl/host CLI-pass, GA4 live (owner), GSC + Bing verified with sitemap (owner), SERP + free-web AI baselines filed. Optional Copilot / Google AI Overview and Rich Results Test are non-blocking.

### Scorecard (updated)

| Area | Score | Notes |
|------|-------|-------|
| Plan fidelity (code) | High | Discovery, schema, GA hooks, middleware, docs |
| Live crawl/host | High | robots/sitemap/404/www/preview all CLI-pass |
| Measurement | High | `G-PHHFNQ127G` + events owner-confirmed |
| Webmaster indexing | High | GSC + Bing verified; sitemap submitted; URL Inspection done |
| AI citation baseline | High | Free-web ChatGPT/Claude/Perplexity/Gemini + Gemini API dated |
| Ship risk | Low | Ready for Phase 1 ranking work |

### What improved since pre-deploy assessment

- Real `robots.txt` / `sitemap.xml` (no more HTML soft responses)  
- Real **404** via root `404.html`  
- **www → apex 301** in middleware (no zone Redirect Rule required)  
- Preview **X-Robots-Tag** confirmed  
- Production deploy via `npm run deploy`  

### Remaining nits (non-blocking)

- HowTo JSON-LD uses `HowToSection` inside `step` (optional Rich Results Test)  
- Legal pages omit `og:image:width/height`  
- SERP AI Overview columns still `unknown` without a logged-out Google UI pass  
- Optional Copilot / Google AI Overview baselines not filed  

### CLI commands used

```bash
npx wrangler whoami
npm run deploy
# post-deploy curls (Googlebot, robots, sitemap, 404, www, preview, og-image, analytics.js)
curl -sI "https://www.google.com/ping?sitemap=…"   # 404 retired
curl -sI "https://www.bing.com/ping?sitemap=…"     # 410 retired
```
