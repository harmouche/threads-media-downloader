# Deploy checklist (downloadthreads.com)

Run after `npm run gate` passes.

## 1. Authenticate

```bash
npx wrangler login
```

## 2. Secrets (required for abuse protection)

Generate a new production secret (do not reuse `.dev.vars`):

```bash
openssl rand -hex 32
npx wrangler pages secret put PROXY_HMAC_SECRET --project-name=downloadthreads
npx wrangler pages secret put TURNSTILE_SECRET_KEY --project-name=downloadthreads

# Preview deployments (unique *.pages.dev URLs / non-production branch) need the same secrets:
npx wrangler pages secret put PROXY_HMAC_SECRET --project-name=downloadthreads --env preview
npx wrangler pages secret put TURNSTILE_SECRET_KEY --project-name=downloadthreads --env preview
```

Create a Turnstile widget at https://dash.cloudflare.com → Turnstile  
(hostnames: `downloadthreads.com`, `www.downloadthreads.com`, and your `*.pages.dev`).

Add the **site key** as Pages env var `TURNSTILE_SITE_KEY` for **both Production and Preview**.

**Do not** set `ALLOW_INSECURE_DEV` in production. Without Turnstile secret, resolve returns `503 misconfigured`.
A 500 `Server misconfigured.` means `PROXY_HMAC_SECRET` is missing on that environment (preview vs production).

## 3. Optional but recommended: KV rate limits

Cache API rate limits are always on. KV is stronger (more consistent across PoPs):

```bash
npx wrangler kv namespace create APP_KV
```

Uncomment `[[kv_namespaces]]` in `wrangler.toml`, set the id, redeploy.

## 4. Deploy

Local / direct upload:

```bash
npm run deploy
```

### Git + Workers Builds (dashboard)

This repo is a **Pages** project (`pages_build_output_dir` + `functions/`). Do **not** use the default Workers deploy command.

In Cloudflare → Workers & Pages → **downloadthreads** → Settings → Builds:

| Setting | Value |
|---------|--------|
| Build command | `exit 0` (static site; no compile step) |
| Deploy command | `npm run deploy` |
| Root directory | `/` (repo root) |

`npm run deploy` runs `wrangler pages deploy . --project-name=downloadthreads`.

If Deploy command is left as `npx wrangler deploy`, the build fails with:

- warning that this is a Pages project
- `Missing entry-point to Worker script or to assets directory`

After changing Deploy command, retry the failed deployment (or push an empty commit / re-run build).

### Fix auth error 10000 on `wrangler pages deploy`

Workers Builds injects `CLOUDFLARE_API_TOKEN`. The default build token can deploy **Workers**, but not **Pages**.

If logs say `Authentication error [code: 10000]` against `/pages/projects/downloadthreads`:

1. Open https://dash.cloudflare.com/profile/api-tokens
2. Edit the token used by this project's Builds (or create a new User API Token)
3. Grant at least:
   - **Account** → **Cloudflare Pages** → **Edit**
   - **User** → **Memberships** → **Read**
   - **Account** → **Account Settings** → **Read** (recommended)
4. In the project → Settings → Builds, set **API token** to that token
5. Confirm a Pages project named `downloadthreads` exists (Workers & Pages → Create → Pages). Create it once if missing, then retry the build.

Alternatively, use **Pages Git integration** instead of Workers Builds + `wrangler pages deploy`: connect the repo under a Pages project, set build command `exit 0`, output directory `/`, and leave deploy to Pages (no custom deploy command / token for pages deploy).

## 5. Custom domain + edge abuse controls

In Cloudflare Pages → **downloadthreads** → Custom domains, attach `downloadthreads.com`.

**Canonical host:** apex `downloadthreads.com`. `functions/_middleware.ts` issues **301** from `www.downloadthreads.com` → apex (path + query preserved). Optional zone Redirect Rule is redundant if middleware is deployed.

**Preview noindex:** same middleware sets `X-Robots-Tag: noindex, nofollow` for `*.pages.dev` and localhost. Prefer not linking preview URLs publicly.

In the Cloudflare zone for that domain:

1. **Security → Bots**: you may enable Bot Fight Mode for abuse, but **verify Googlebot and Bingbot still receive HTTP 200** (see Phase 0 bot gate below). If crawlers get challenge/`403` pages, disable Bot Fight for verified search bots or add WAF skip rules for Google/Bing ASNs / documented bot scores.
2. **Security → WAF → Rate limiting rules** (example):
   - If URI Path equals `/api/threads/post/media` → 20 requests / 1 minute / IP → Block
   - If URI Path equals `/api/threads/cdn` → 40 requests / 1 minute / IP → Block
3. **SSL/TLS**: Full (strict)

## 5b. GA4 (Phase 0 measurement)

1. Create a GA4 property + Web data stream for `https://downloadthreads.com`
2. Copy the Measurement ID (`G-XXXXXXXX`)
3. Set `window.__GA_MEASUREMENT_ID = 'G-XXXXXXXX';` in every public HTML page that loads analytics (`index.html`, `how-to.html`, `faq.html`, `terms.html`, `privacy.html`, `disclaimer.html`). Leave `''` for local/dev so gtag does not load.
4. In GA4 Admin: keep Google signals / ads personalization **off** (matches [privacy.html](./privacy.html))
5. Link the GA4 property to Google Search Console when both are verified
6. Confirm events in DebugView / Realtime: `page_view`, `resolve_success`, `resolve_error`, `download_click`

Events are emitted from [app.js](./app.js) via [js/analytics.js](./js/analytics.js).

## 5c. Search Console, Bing, sitemap, bot gate

Official docs: [Google Search Console](https://search.google.com/search-console) · [Bing Webmaster](https://www.bing.com/webmasters) · [sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview)

1. Verify `https://downloadthreads.com` in Google Search Console and Bing Webmaster
2. Submit `https://downloadthreads.com/sitemap.xml` in both
3. URL Inspection for `/`, `/how-to.html`, `/faq.html`; request indexing once each if eligible
4. **Bot gate** (run from your network after deploy):

```bash
curl -sI -A "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" https://downloadthreads.com/
curl -sI -A "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" https://downloadthreads.com/robots.txt
```

Expect `HTTP/2 200` (or `HTTP/1.1 200`). If `403` / challenge HTML, fix WAF/Bot Fight before other SEO work. See [docs/PHASE0.md](./docs/PHASE0.md).

## 6. Smoke test

1. Open the custom domain
2. Confirm Turnstile renders
3. Resolve a public video post
4. Download via button
5. Confirm bare `curl` without Origin/captcha fails:
   ```bash
   curl -sS -X POST "https://downloadthreads.com/api/threads/post/media" \
     -H "Content-Type: application/json" \
     -d '{"url":"https://www.threads.com/@threads/post/DI33nzTAHgT"}'
   # expect 403 forbidden_origin or captcha / 503 if misconfigured
   ```

## Guardrails summary

| Control | Production |
|---------|------------|
| Turnstile on resolve | Required |
| HMAC proxy tokens (15 min) | Required |
| CDN host allowlist | On |
| Same-origin / Referer check | On |
| IP rate limit (Cache API) | On (20 resolve / 40 proxy per hour) |
| IP rate limit (KV) | Optional, stronger |
| Cloudflare Bot Fight + WAF RL | Configure in dashboard |

## 7. Retire old hosts

Disable older Pages/GitHub Pages sources so only `downloadthreads` serves traffic.
