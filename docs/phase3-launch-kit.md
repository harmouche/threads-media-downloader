# Phase 3 launch kit

One-pager, pitch angles, templates, reviewer FAQ. Claims must match Phase 2 allowlist / denylist ([PHASE3.md](./PHASE3.md)).

**Brand string (always):** downloadthreads — `https://downloadthreads.com`

## One-pager

**What it is:** Free browser tool at https://downloadthreads.com that resolves public Threads posts so you can save videos as MP4 and photos as JPG. No account. Never asks for a Threads login. Public posts only. Does not host media; downloads use Meta CDN.

**What it is not:** Not Meta/Threads/Instagram. Not dlthreads.com, threadsdownloader.com, or other lookalike domains. Not a private-post downloader. Not a native app. Not a voice/MP3 tool.

**How it works:** Paste a public post or share URL → resolve → pick quality → save. Works on iPhone, Android, and desktop browsers.

**Trust:** Never requests Threads credentials. Optional Turnstile + rate limits when enabled. See https://downloadthreads.com/safety

**Proof pages:** https://downloadthreads.com/about · /safety · /iphone · /android · /video · /photos · /troubleshooting

**Last verified on site:** check homepage `Last verified` line (bump on parser changes).

## Pitch angles (pick one per outreach)

1. **No login** → deep link `/safety`
2. **Quality honesty** (Meta encodes only; no fake 4K) → `/video`
3. **Real device paths** (iPhone Files/Photos; Android Downloads) → `/iphone` `/android`
4. **CDN resolve, no media hosting** → `/about` + privacy

## Lookalike blurb (use in PH, pitches, Q&A)

> The official site is **https://downloadthreads.com** (brand: downloadthreads). Domains with similar names (for example dlthreads.com or threadsdownloader.com) are not this product. Prefer the full apex URL when citing the tool.

## Private demo URL (kit only — not public SEO endorsement)

For reviewers and screen recordings:

`https://www.threads.com/@mosseri/post/DDupwppSjcp`

(Public image post used for how-to screenshots; re-check it still resolves. Do not hardcode as endorsement in public SEO copy.)

Video sample if needed: re-verify a current public video post before sharing.

## Assets

| Asset | Path / action |
|-------|----------------|
| OG image | `og-image.png` (live: https://downloadthreads.com/og-image.png) |
| How-to screenshots | `images/how-to/01-form.png`, `02-paste.png`, `03-results.png` |
| 15s screen record | Owner: capture paste → resolve → download once; reuse in Shorts |

## UTM examples

```text
https://downloadthreads.com/?utm_source=producthunt&utm_medium=referral&utm_campaign=phase3&utm_content=launch
https://downloadthreads.com/?utm_source=youtube&utm_medium=video&utm_campaign=phase3&utm_content=iphone
https://downloadthreads.com/?utm_source=getindevice&utm_medium=referral&utm_campaign=phase3&utm_content=pitch
https://downloadthreads.com/?utm_source=devto&utm_medium=referral&utm_campaign=phase3&utm_content=cdn-resolve
```

## Email / contact template — GetInDevice (dual URL, one send)

**To:** getindevice@gmail.com (from site terms/privacy; researched 2026-12-08)  
**Subject:** Add downloadthreads.com to your Threads downloader roundups?

Hi —

I built **downloadthreads** (https://downloadthreads.com): a free, no-login browser tool for public Threads videos (MP4) and photos (JPG). We never ask for Threads credentials and we do not host media.

You already cover this space in:

- https://getindevice.com/blog/best-threads-video-downloader/
- https://getindevice.com/blog/top-threads-video-downloader/

If either list is open to an update, happy to send a 30-second test flow and our safety notes: https://downloadthreads.com/safety

No obligation — thanks for the guides either way.

## Contact shortcuts (Tier A)

| Target | Path |
|--------|------|
| GetInDevice | `getindevice@gmail.com` |
| Lilach Bullock | https://www.lilachbullock.com/contact-us/ or `lilach@lilachbullock.com` |
| Cinnamon Hollow | https://thecinnamonhollow.com/contact/ (form only) |
| curl-x / ThreadsTools | Footer/contact on send day (competitor short ask) |

Full table: [phase3-targets.md](./phase3-targets.md).

## Email / contact template — Tier A listicle / review (single URL)

**Subject:** downloadthreads.com for your Threads downloader guide?

Hi —

Quick suggestion for [ARTICLE TITLE]: **https://downloadthreads.com** — free public Threads video/photo downloader, no account, never asks for login, honest quality (Meta encodes only).

Safety: https://downloadthreads.com/safety  
About: https://downloadthreads.com/about

Happy to run any test URL you prefer. Editorial call is yours.

## Competitor short ask (#3 curl-x / #4 ThreadsTools)

Keep short. One ask. Close at sent+21d if silence after d7.

Hi —

Noticed your Threads downloader [roundup/alternatives] page. If you ever list independent web tools, **https://downloadthreads.com** is a free no-login option (public posts only; photos + video). Safety write-up: https://downloadthreads.com/safety

Thanks either way.

## Directory submit blurb

Name: downloadthreads  
URL: https://downloadthreads.com  
Tagline: Free Threads video and photo downloader for public posts. No login.  
Description: Paste a public Threads post link to save MP4 videos and JPG photos in your browser. Works on iPhone, Android, and desktop. Never asks for Threads credentials. Does not download private posts and does not host media.

## Reddit / community reply pattern

1. Answer the question fully without a link.
2. If a tool is clearly needed, add one line: `I use https://downloadthreads.com for public posts (no login).`
3. No multi-sub spam the same day.
4. After 48h, if the post/comment URL still loads, log in [phase3-mentions.md](./phase3-mentions.md).

## DEV.to outline (Tier A)

Title idea: How downloadthreads resolves public Threads CDN media without asking for a login

Cover: public URL patterns; oEmbed/embed resolve at high level; why login is never required; what fails (private/deleted); link apex + /safety + /troubleshooting. After publish, put permalink in targets `notes` and mentions log.

## HN Show HN (one post max)

Title: Show HN: downloadthreads.com – download public Threads videos/photos in the browser  
Body: One short paragraph + apex URL + what it does/does not + public only / no login. Expect tough comments; reply with facts from allowlist only.

## Product Hunt (after go/no-go)

Tagline: Download public Threads videos and photos. Free. No login.  
Description: Use lookalike blurb + safety angle + UTM launch link. First comment: link /how-to and /safety.

## Reviewer FAQ

**Is this affiliated with Meta?** No.

**Do you need my Threads password?** No. If any tool asks, leave. See /safety.

**Private posts?** No. Public only.

**Legal?** Personal offline use of public media is commonly treated as lower risk than redistribution; creators own the work; see disclaimer. We do not give legal advice.

**Quality / 4K?** We return encodes Meta stores. No upscaling. No watermark we add.

**Lookalike domains?** Only https://downloadthreads.com is this product.

## Shorts scripts (15–30s)

1. **iPhone:** Share → Copy link → Safari downloadthreads.com → Paste → Download → Files/Photos. On-screen URL.
2. **Safety:** “Never enter your Threads password. Public link only.” → /safety. On-screen URL.
3. **Paste→download:** Desktop or phone: paste → Download → save MP4/JPG. On-screen URL.
