# downloadthreads Phase 2 — 2026-12-07

Topical content cluster (Wave A). Earned media is [PHASE3.md](./PHASE3.md) (owner ops: [phase3-owner-ops.md](./phase3-owner-ops.md)). Prompt 18 and head SERP top 3 are soft only in Phase 2; hard/soft Phase 3 exits live in PHASE3.

## Locked decisions

| Decision | Value |
|----------|-------|
| Wave A (7) | `/about`, `/safety`, `/iphone`, `/android`, `/photos`, `/video`, `/troubleshooting` |
| Wave B | Out of scope (`/pc`, `/share-links`, `/gif`, `/changelog`, vs pages, i18n) |
| Length bar | No minimum word count; uniqueness checklist is DoD |
| Footer | Identical Guides block on 13 public HTML files |
| FAQ | Keep 14 Qs; five Full guide appends; strip-tags `<p>` == FAQPage `acceptedAnswer.text` |
| Home trust | Required CTAs to `/about` and `/safety` |
| Screenshots | Reuse `images/how-to/*.png`; no new capture |
| Deploy | One batch after pages + hub + sitemap + llms |

## Claims allowlist / denylist

**Allow:** public posts only; free; no account; never Threads login; threads.com/net post + share URLs; MP4/JPG; GIF-style usually MP4; no watermark; no upscale; no media hosting; Turnstile + rate limits when enabled.

**Deny:** voice/MP3; private downloads; native apps; zip-all carousel; “no captcha / unlimited”; fake 4K; profile-picture downloader.

## Per-page uniqueness checklists

| URL | Must uniquely own | Must not deep-dive |
|-----|-------------------|--------------------|
| `/about` | Exact domain; not Meta; not lookalikes; is/is not; resolve → CDN | Device steps; full failure matrix |
| `/safety` | Why no login; phishing red flags; captcha ≠ paywall; private=no; personal use → disclaimer | Quality tables; carousel |
| `/iphone` | iOS paste; Downloads → Files → Photos; Open raw → Download Linked File; inline play | Android; quality essay |
| `/android` | Chrome/Firefox; Files → Downloads; notification tray; not iOS Photos ritual | iOS Files/Photos |
| `/photos` | JPG; carousel per item; GIF→MP4 table; profile ≠ photo | HD video theory |
| `/video` | MP4; Meta encodes; no upscale; screen record worse; threads.com vs .net | iOS paths; legal essay |
| `/troubleshooting` | Resolve-error map rows only | Marketing lists |

## Resolve-error map (troubleshooting)

| User-facing row | Codes / reasons |
|-----------------|-----------------|
| Empty or missing URL | `bad_request` / `empty_url` |
| Invalid / non-Threads URL | `invalid_url` |
| Share link would not resolve | `share_unresolved` |
| Private or restricted | `private` / `private_or_restricted` |
| Deleted / not found | `deleted` / `not_found` |
| No downloadable media | `no_media` |
| Captcha failed / required | `captcha` / `captcha_required` |
| Rate limited | `rate_limit` / `rate_limited` |
| Profile / feed / search link | wrong URL type |
| Video plays instead of saving | client UX |
| Generic resolve failure | `resolve_failed` / `load_failed` |

Do not document `misconfigured` as a normal tip beyond try again later.

## Canonical Guides footer snippet

Inside `<nav aria-label="Footer">` after How to / FAQ / Terms / Privacy / Disclaimer:

```html
<span class="guides-label">Guides</span>
<a href="./about">About</a>
<a href="./safety">Safety</a>
<a href="./iphone">iPhone</a>
<a href="./android">Android</a>
<a href="./photos">Photos</a>
<a href="./video">Video</a>
<a href="./troubleshooting">Troubleshooting</a>
```

**Public footer set (13):** `index.html`, `how-to.html`, `faq.html`, `about.html`, `safety.html`, `iphone.html`, `android.html`, `photos.html`, `video.html`, `troubleshooting.html`, `terms.html`, `privacy.html`, `disclaimer.html`

Verify: `rg -l 'guides-label' --glob '*.html'` count = 13.

## FAQ Full guide appends

| Question | Append suffix (JSON-LD) |
|----------|-------------------------|
| Do I need my Threads login? | ` Full guide: https://downloadthreads.com/safety` |
| Does this work on mobile? | ` Full iPhone guide: https://downloadthreads.com/iphone` |
| Why did my download fail…? | ` Full troubleshooting: https://downloadthreads.com/troubleshooting` |
| Can I download GIFs / what format? | ` Full photos guide: https://downloadthreads.com/photos` |
| What quality / HD / MP4 do I get? | ` Full video guide: https://downloadthreads.com/video` |

Visible: wrap absolute URL only as `<a href="./PATH">https://downloadthreads.com/PATH</a>`. Strip-tags must equal JSON-LD.

## Ops: Last verified

Bump `Last verified: YYYY-MM-DD` on dated Wave A pages + homepage + sitemap `lastmod` when parser/URL behavior changes or after intentional content refresh.

## Ship exit bar

1. All 7 Wave A URLs 200 pretty; `.html` 301
2. Sitemap + llms updated; claims section present
3. Home → `/about` + `/safety`; Devices links present
4. Uniqueness checklists pass; denylist absent
5. Troubleshooting matches error map
6. Guides footer on exactly 13 files
7. FAQ 14 Qs; five Full guide strip-tags equality
8. This file + [phase2-baselines.md](./phase2-baselines.md); money-page index table filled
9. Single batch deploy; owner GSC checklist

## Owner GSC checklist

1. Fill money-page index table in phase2-baselines for `/`, `/how-to`, `/faq`
2. URL Inspection → Request indexing for all 7 Wave A URLs
3. Resubmit sitemap if needed
4. If blocked: `GSC blocker: <reason> / date` below

## Deploy / verify

```bash
npm run deploy

for p in about safety iphone android photos video troubleshooting; do
  curl -sI "https://downloadthreads.com/$p" | head -3
  curl -sI "https://downloadthreads.com/$p.html" | head -5
done
curl -s https://downloadthreads.com/sitemap.xml | rg "about|safety|iphone|android|photos|video|troubleshooting"
test "$(rg -l 'guides-label' --glob '*.html' | wc -l | tr -d ' ')" = "13"
rg 'href="./about"' index.html
rg 'href="./safety"' index.html
```

## Scorecard (post-ship)

| Area | Status |
|------|--------|
| Docs PHASE2 + baselines | Shipped 2026-12-07 |
| llms claims + Primary | Shipped 2026-12-07 |
| Wave A pages (7) | Shipped 2026-12-07 |
| Hub wiring + footer×13 | Shipped 2026-12-07 (count=13 verified) |
| FAQ Full guide strip-equality | Shipped 2026-12-07 (5/5 OK) |
| Deploy | Done → `https://dca1b1c1.downloadthreads.pages.dev` (apex updated). Live: Wave A pretty 200, `*.html` 301, sitemap locs, home trust CTAs |
| Money-page index note | `/`, `/how-to`, `/faq` set to Y 2026-12-07 via public `site:` evidence |
| GSC URL Inspection (owner) | Wave A (7): request indexing submitted 2026-12-07; Indexed Y/N still Pending |
| how-to Last verified | Added 2026-12-07 |
| Denylist phrasing | Softened on about/photos/video (negation without capability-keyword bait) |
| Docs redeploy | Follow-up deploy after gap-close |
| Phase 3 handoff | [PHASE3.md](./PHASE3.md) shipped 2026-12-08; `/about` + `/safety` Indexed 2026-12-08 -> Phase 3 go/no-go **YES** |
