# downloadthreads Phase 1 — 2026-12-07

Classic SEO content parity on the three money pages. No new public routes (same pages; pretty URLs).

## Locked decisions

| Decision | Value |
|----------|-------|
| Scope | Expand `/`, `/how-to`, `/faq` (source files remain `*.html`) |
| Canonical URLs | Extensionless: `/how-to`, `/faq`, `/terms`, `/privacy`, `/disclaimer` |
| `.html` requests | Middleware **301** to extensionless (except spike, 404, GSC verify file) |
| Home H1 | `Download Threads videos and photos online` |
| Home title | `Threads Video & Photo Downloader (Free, No Login) \| downloadthreads` |
| FAQ | Exactly 14 Qs; FAQPage JSON-LD 1:1 with visible text |
| HowTo schema | Flat four `HowToStep`s; device detail HTML-only |
| Screenshots | Three real UI PNGs under `images/how-to/`; no Threads app share-sheet shots |
| FAQ teaser | private / login / free; must not contradict FAQ |
| Expectation | Phase 1 alone does not win head SERP top 3 or default AI recs |

## Copy checklist (definition of done)

**Home (below form)**

1. Quick answer
2. What you get
3. Works with
4. Does not work
5. Trust and privacy
6. Devices → how-to (button CTAs)
7. `Last verified: 2026-12-07`
8. FAQ teaser (3 items) + FAQ CTA

**FAQ:** 14 `<details>` + matching FAQPage JSON-LD

**How-to:** quick answer; iPhone; Android; PC/Mac; share links; carousels; troubleshooting; personal-use → disclaimer; quality bar (file location + failure tip per device)

**How-to media:** `01-form.png`, `02-paste.png`, `03-results.png`

## Screenshot capture notes

| File | Capture date | Notes |
|------|--------------|-------|
| `images/how-to/01-form.png` | 2026-12-07 | Empty form panel on local `npm run dev` |
| `images/how-to/02-paste.png` | 2026-12-07 | Same panel with public post URL pasted |
| `images/how-to/03-results.png` | 2026-12-07 | Re-shot with thumbnail + download actions after image `onload` |

**Sample post used for `03-results.png`:** `https://www.threads.com/@mosseri/post/DDupwppSjcp` (public image at capture time; chosen because resolve returns a thumbnail). Earlier video sample `@mariners/post/DKTSy7DN1eN` had no thumbnail field. Do not hardcode this URL into public SEO copy or alt text as an endorsement. Re-capture if the post disappears.

## Ops: Last verified

Bump `Last verified: YYYY-MM-DD` on the homepage (and any dated how-to line) when:

- Threads URL formats or parser behavior change
- After a break/fix cycle that restores resolve
- After intentional content refresh of money pages

## Ship exit bar

1. Copy checklist complete
2. Titles/H1/teaser consistency; schema matches visible rules
3. HowTo/FAQ Rich Results Test clean after deploy
4. Sitemap lists six **pretty** URLs; money pages have `lastmod` 2026-12-07
5. Internal body CTAs home ↔ how-to ↔ FAQ (including home button CTAs)
6. Deployed; owner requests GSC URL Inspection on `/`, `/how-to`, `/faq`
7. This file + [phase1-baselines.md](./phase1-baselines.md) present

## Deploy / verify

```bash
npm run deploy

curl -sI https://downloadthreads.com/ | head -5
curl -sI https://downloadthreads.com/how-to | head -5
curl -sI https://downloadthreads.com/faq | head -5
curl -sI https://downloadthreads.com/faq.html | head -8   # expect 301 → /faq
curl -s https://downloadthreads.com/sitemap.xml | head -40
curl -s https://downloadthreads.com/ | rg -n "WebApplication|Last verified|featureList|Full how-to guide"
curl -s https://downloadthreads.com/faq | rg -n "FAQPage|Do I need my Threads login"
curl -s https://downloadthreads.com/how-to | rg -n "HowToStep|01-form.png|canonical"
```

Rich Results Test (owner): [test `/faq`](https://search.google.com/test/rich-results?url=https%3A%2F%2Fdownloadthreads.com%2Ffaq) and [test `/how-to`](https://search.google.com/test/rich-results?url=https%3A%2F%2Fdownloadthreads.com%2Fhow-to).

GSC (owner): URL Inspection → Request indexing for `/`, `/how-to`, `/faq` (preferred canonicals). Resubmit sitemap if needed.

## Outcome measurement

Fill [phase1-baselines.md](./phase1-baselines.md) 7–14 days post-ship. See hard vs soft KPI rules there.

## Scorecard (post-ship)

| Area | Status |
|------|--------|
| Home SEO blocks + button CTAs | Shipped 2026-12-07 |
| FAQ 14 + schema | Shipped 2026-12-07 |
| How-to + flat HowTo + figures (thumb results shot) | Shipped 2026-12-07 |
| Pretty URL canonicals + sitemap + `.html` 301 | Shipped 2026-12-07 |
| Legal OG dims | Shipped 2026-12-07 |
| Deploy | **Done** gap-close → `https://03f68ca1.downloadthreads.pages.dev` (apex updated). Verified: pretty URLs 200, `*.html` 301, CTAs live, results PNG 200 |
| Rich Results Test | Done 2026-12-07: Breadcrumbs valid on `/faq` and `/how-to`. FAQ/HowTo rich results are retired by Google (markup kept for other engines / grounding). Duplicate breadcrumb JSON-LD removed. |
| GSC URL Inspection | Owner: `/`, `/how-to`, `/faq` |
| `llms.txt` / `llms-full.txt` | Added for non-Google assistants; Google Search does not use these for ranking |
| Home Organization + WebSite JSON-LD | Added for clearer entity grounding |
