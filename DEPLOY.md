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
```

Create a Turnstile widget at https://dash.cloudflare.com → Turnstile  
(hostnames: `downloadthreads.com`, `www.downloadthreads.com`, and your `*.pages.dev`).

Add the **site key** as Pages env var `TURNSTILE_SITE_KEY`.

**Do not** set `ALLOW_INSECURE_DEV` in production. Without Turnstile secret, resolve returns `503 misconfigured`.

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

## 5. Custom domain + edge abuse controls

In Cloudflare Pages → **downloadthreads** → Custom domains, attach `downloadthreads.com`.

In the Cloudflare zone for that domain:

1. **Security → Bots**: enable Bot Fight Mode (or Super Bot Fight on paid plans)
2. **Security → WAF → Rate limiting rules** (example):
   - If URI Path equals `/api/threads/post/media` → 20 requests / 1 minute / IP → Block
   - If URI Path equals `/api/threads/cdn` → 40 requests / 1 minute / IP → Block
3. **SSL/TLS**: Full (strict)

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
