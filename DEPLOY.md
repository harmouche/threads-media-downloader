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
