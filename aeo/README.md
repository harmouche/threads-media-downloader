# Answer engine loop

Weekly checks and scoring for downloadthreads.com. Page drafts are a separate command so a weekly run does not overwrite hand-edited copy.

## Apply the edits to existing files

New files (pages, `scripts/aeo/`, `js/referral.js`, `functions/api/aeo/referral.ts`) are already in the tree. macOS blocked this session from opening files that were already in the repo, so updates to those files are staged in `scripts/aeo/pending-edits/`. From a terminal that can edit the project, run:

```bash
python3 scripts/aeo/apply-pending-edits.py
```

That updates `app.js`, `js/analytics.js`, `css/site.css`, guide and legal HTML footers, `sitemap.xml`, `llms.txt`, `llms-full.txt`, `package.json`, `.gitignore`, and the AI baseline extension prompts. Until that runs, the home page does not record referral counts, `sitemap.xml` and `llms.txt` do not list the new URLs, and the extension still has the previous prompt list. `npm run aeo:weekly` is added by that same step. Before it, use `bash scripts/aeo/run.sh`.

## Commands

Weekly job (site check, then score if answers exist, then `aeo/report.md`):

```bash
bash scripts/aeo/run.sh
```

Same command from npm:

```bash
npm run aeo:weekly
```

Page generator (draft HTML, sitemap, llms.txt, IndexNow ping when the sitemap changes):

```bash
node scripts/aeo/generate-pages.mjs
```

```bash
npm run aeo:generate
```

Pass `--force` to rewrite generated HTML drafts. Without `--force`, existing draft files are left as they are. Footer compare links, `sitemap.xml`, and `llms.txt` still refresh from `aeo/site-pages.json`.

## Extension and answers

The semi-auto collector is the unpacked Chrome extension at `extensions/ai-baseline`. It is not a scraper. You open ChatGPT, Gemini, Claude, or Perplexity, click Start, and it downloads `phase0-ai-baseline-manual-YYYY-MM-DD.json`.

That JSON uses `source: chrome-extension-auto-free-sessions` and a `results` array (`prompt`, `engine`, `answer_full`, `error`). Drop the file in `aeo/inbox/`. The weekly job writes `aeo/answers/<engine>/<id>.md` using the extension's engine id (`openai`, `gemini`, `anthropic`, `perplexity`) and the id from `aeo/prompts.md` (`p01`, `b01`, ...).

`scripts/aeo/check_prompts.py` fails the weekly job if `extensions/ai-baseline/lib/prompts.js` drifts from `aeo/prompts.md`. Reload the unpacked extension after a prompt change.

`aeo/brand.json` leaves `not_confused_with` empty on purpose. The scorer skips a brand mention when one of those terms appears in the same sentence, and the letters in "threads" also appear inside "downloadthreads".

Branded prompts (`b01` to `b05`) are collected and left out of the score. `score_answers.py` (MIT, vendored from [openaeo](https://github.com/wespreadjam/openaeo/blob/main/skills/openaeo/scripts/score_answers.py)) writes `aeo/results.json` with mentioned (`brand_named`), cited (`own_site_cited`), and `recommended`. Recommended stays empty until you fill each answer's list by hand and run the score script again. Your lists are kept. The diff is `aeo/results-diff.json`.

The report verdict line stays `fill from scores`. The script copies counts from the JSON files and does not estimate them.

`claude` was not on PATH when this loop was added. The extension is the collection path. A Claude CLI run, if you add one later, is one engine and directional only.

## Site check

`scripts/aeo/vendor/site_check.py` is the OpenAEO stdlib check (same MIT license, source URL in the file header). The wrapper calls it as:

```bash
python3 -I scripts/aeo/vendor/site_check.py downloadthreads.com --pricing / --crawl 40 --out aeo/site-check.json
```

There is no `/pricing` page. Price on the homepage is the word free. The vendored price regex looks for a currency amount, so a "no prices found" line is expected. Confirm crawler blocks in Cloudflare firewall events before changing bot settings. The user-agent fetch in that script is a smoke test from your IP, not proof of a block.

Upstream tests:

```bash
python3 -I scripts/aeo/vendor/tests/test_scripts.py
```

## Pages

`aeo/site-pages.json` is the source for `sitemap.xml` and `llms.txt`. Existing URLs stay in that list. New comparison and question pages are drafts from `aeo/page-drafts.json`. Competitor cells are limited to what their public homepages showed on 2026-12-13. Unknown means the homepage did not say. downloadthreads limits are stated on purpose: public posts only, no Threads login, no zip-all, no audio-only file, no hosting, captcha when shown.

These paths are still not hub URLs: `/alternatives`, `/vs`, `/compare`, `/best`, `/pricing`, `/blog`. The new pages use longer paths.

## AI referral counts

A successful download on the home page POSTs a bucket to `/api/aeo/referral`. Buckets: `chatgpt.com`, `chat.openai.com`, `perplexity.ai`, `gemini.google.com`, `copilot.microsoft.com`, `claude.ai`, `utm_source=openai`, `utm_source=chatgpt.com`, otherwise `other` or `none`. The browser keeps the bucket in `sessionStorage` only. The server stores counts in Cloudflare KV under `aeo:referral:<bucket>` with `count`, `createdOn`, and `modifiedOn`. It does not store the Threads URL, the referrer path, or an IP address.

KV is the existing `APP_KV` binding. It is still commented out in `wrangler.toml`. Until you create it, the route logs `aeo_referral_kv_unbound` and returns `stored: false`. The download still finishes.

Create the namespace (Cloudflare KV docs: https://developers.cloudflare.com/kv/get-started/ ):

```bash
npx wrangler kv namespace create APP_KV
```

Put the id in the commented `[[kv_namespaces]]` block in `wrangler.toml`, then deploy when you are ready. This loop does not deploy for you.

GET `/api/aeo/referral` returns the same buckets. Same-origin only, same as the other API routes.

## IndexNow

When generate rewrites `sitemap.xml` and a URL's `lastmod` changed, it can POST to `https://api.indexnow.org/indexnow` (docs: https://www.indexnow.org/documentation ).

There is no registered key in this repo. `aeo/indexnow.key.example` is only instructions. Copy it to `aeo/indexnow.key` and put the key you create in Bing Webmaster Tools (https://www.bing.com/webmasters ) on one hex line. Until that file contains a real key, generate logs that the ping was skipped and does not write a public key file. Do not invent a key and treat it as registered.

After a real key is present, generate writes `{key}.txt` at the site root (the public verification file) and pings the changed URLs. Commit that public file when you want it deployed. `aeo/indexnow.key` is gitignored.

## Cloudflare bot settings

Firewall events were not readable from the session that added this loop. The Cloudflare connection required a login that this session could not complete. Bot, WAF, and firewall settings were not changed. Do not change them unless firewall events show a block or challenge for OAI-SearchBot, ChatGPT-User, PerplexityBot, Perplexity-User, ClaudeBot, Claude-User, Claude-SearchBot, Bingbot, or Googlebot. A curl with a fake bot user-agent is not that confirmation.
