#!/usr/bin/env bash
# Deploy downloadthreads Pages project. Requires: wrangler login completed.
set -euo pipefail
cd "$(dirname "$0")/.."

PROJECT=downloadthreads

echo "==> Checking Cloudflare auth"
npx wrangler whoami

echo "==> Deploying static + Functions"
npx wrangler pages deploy . --project-name="$PROJECT" --branch=main

echo "==> Done. Next:"
echo "1) Set secrets:"
echo "   openssl rand -hex 32 | npx wrangler pages secret put PROXY_HMAC_SECRET --project-name=$PROJECT"
echo "   npx wrangler pages secret put TURNSTILE_SECRET_KEY --project-name=$PROJECT"
echo "2) Set TURNSTILE_SITE_KEY in Pages → Settings → Environment variables"
echo "3) Pages → Custom domains → add downloadthreads.com and www.downloadthreads.com"
echo "4) At Dynadot DNS (domain is on ns1/ns2.dyna-ns.net):"
echo "   - www  CNAME → $PROJECT.pages.dev"
echo "   - @    ALIAS/ANAME → $PROJECT.pages.dev  (or move NS to Cloudflare)"
echo "5) Turnstile widget hostnames: downloadthreads.com, www.downloadthreads.com, *.pages.dev"
