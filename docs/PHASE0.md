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
| Google Search Console | **Pending** verify + sitemap submit (no CLI; Google/Bing ping endpoints retired: Google 404, Bing 410) |
| Bing Webmaster | **Pending** verify + sitemap submit |
| GA4 Measurement ID | **Pending** — live HTML still has `window.__GA_MEASUREMENT_ID = ''` (needs `G-…` then redeploy) |
| GSC ↔ GA4 link | Pending (after both exist) |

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
| `/` | Yes | index | Pending GSC |
| `/how-to.html` | Yes | index | Pending GSC |
| `/faq.html` | Yes | index | Pending GSC |
| `/terms.html` | Yes | index | Pending GSC |
| `/privacy.html` | Yes | index | Pending GSC |
| `/disclaimer.html` | Yes | index | Pending GSC |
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

| Engine | Brand mention | URL citation | Status |
|--------|---------------|--------------|--------|
| ChatGPT | ~0 | ~0 | Pending interactive run |
| Perplexity | ~0 | ~0 | Pending interactive run |
| Google AI Overview/Mode | ~0 | ~0 | Pending interactive run |
| Gemini | ~0 | ~0 | Pending interactive run |
| Copilot | ~0 | ~0 | Pending interactive run |
| Web-search synthesis proxy | ~0/20 | ~0/20 | **Confirmed** 2026-12-05: answers cite TapDL/Threadster/dlthreads/ThreadDown, not us |

## Analytics verify

- [ ] Realtime pageview — blocked until GA4 ID set  
- [ ] `resolve_success` / `resolve_error` / `download_click` — code live; no-op until ID set  

## Remaining human ops (cannot finish via current CLIs)

1. Create GA4 Web stream → put `G-…` into every public page’s `window.__GA_MEASUREMENT_ID` → `npm run deploy`  
2. Verify property in [Google Search Console](https://search.google.com/search-console) + [Bing Webmaster](https://www.bing.com/webmasters)  
3. Submit `https://downloadthreads.com/sitemap.xml` in both dashboards  
4. URL Inspection for `/`, `/how-to.html`, `/faq.html`  
5. Run the 20 AI prompts across ChatGPT / Perplexity / Gemini / Copilot / Google AI Mode; fill [phase0-baselines.md](./phase0-baselines.md)  
6. Optional: Rich Results Test on FAQ/HowTo (HowToSection nesting may warn)

## Exit into Phase 1

| Criterion | Met? |
|-----------|------|
| Bot gate home 200 | **Yes** |
| Bot gate robots real text 200 | **Yes** |
| 404 not soft-200 | **Yes** |
| www → apex 301 | **Yes** |
| Preview noindex header | **Yes** |
| Sitemap accepted in GSC/Bing | **No** (dashboard) |
| GA4 events live | **No** (needs Measurement ID) |
| SERP baseline dated | **Yes** |
| AI baseline dated | **Partial** (proxy 0%; engines pending) |

**Crawl/host Phase 0 is closed via CLI.** Measurement (GA4) and webmaster verification remain before calling the full Phase 0 gate closed.

---

## Implementation assessment (updated post-deploy)

### Verdict

Code + deploy are in good shape. Crawl/host go/no-go items that blocked the earlier assessment are **fixed and verified live**. What remains is account work Google/Bing/GA4 do not expose to the current Wrangler token (and retired sitemap ping URLs).

### Scorecard (updated)

| Area | Score | Notes |
|------|-------|-------|
| Plan fidelity (code) | High | Discovery, schema, GA hooks, middleware, docs |
| Live crawl/host | High | robots/sitemap/404/www/preview all CLI-pass |
| Measurement | Low until GA ID | Events wired but inactive |
| Webmaster indexing | Pending | GSC/Bing human |
| AI citation baseline | Partial | Proxy 0%; engines not interactive |
| Ship risk | Low | Safe to leave deployed while finishing accounts |

### What improved since pre-deploy assessment

- Real `robots.txt` / `sitemap.xml` (no more HTML soft responses)  
- Real **404** via root `404.html`  
- **www → apex 301** in middleware (no zone Redirect Rule required)  
- Preview **X-Robots-Tag** confirmed  
- Production deploy via `npm run deploy`  

### Remaining nits (non-blocking)

- GA ID still empty on all HTML pages (fragile multi-file pattern when you set it)  
- HowTo JSON-LD uses `HowToSection` inside `step` (validate in Rich Results Test)  
- Legal pages omit `og:image:width/height`  
- Uncommitted local git dirty tree at deploy time (Wrangler warned; deploy still succeeded)  
- Cloudflare MCP `page.read` not granted for project API introspection (not required; curl was enough)  

### CLI commands used

```bash
npx wrangler whoami
npm run deploy
# post-deploy curls (Googlebot, robots, sitemap, 404, www, preview, og-image, analytics.js)
curl -sI "https://www.google.com/ping?sitemap=…"   # 404 retired
curl -sI "https://www.bing.com/ping?sitemap=…"     # 410 retired
```
