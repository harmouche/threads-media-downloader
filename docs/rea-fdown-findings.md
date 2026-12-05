# REA / public reverse-engineering findings: fdown.net

Date: 2026-12-05  
Target: https://fdown.net/ (public website only)  
Method: Browser CDP inspection + public script analysis. Full `rea-agents` CLI could not run in this environment (Node 26.3.0; package requires Node 22.23.4+, 24.22.1+, or 26.12.1+). Evidence below matches the REA browser-observation workflow described at https://rea.tools/guides/browser/.

## Non-goals

- Private-video bypass or credential capture
- Chrome extension reverse for shipping an extension in v1
- Cloning Cap WASM or PHP internals verbatim
- Facebook scrape logic (Threads resolve stays our own)

## Request map

| Step | Observation |
|------|-------------|
| Home | Bootstrap + jQuery SPA shell; form `#downloadform` |
| Submit | `POST https://fdown.net/download.php` (`application/x-www-form-urlencoded`) |
| Fields | `URLz` (video URL), `cap-token` (Cap challenge token), `cap-client-error` (`timeout` / `unavailable` / empty) |
| Abuse | Cap WASM widget from `https://challenge.fdown.net/` (`apiEndpoint` `…/1b04fd1acf/`), assets `cap_wasm_bg.wasm`, `hashwx.wasm`, `widget.js` |
| Edge | Cloudflare managed challenge in front of bare HTTP clients |
| Success | Server-rendered HTML result page with quality download anchors pointing at Meta CDN (no media hosting) |
| Cap fail | Returns home page with alert: "Robot Check: Our system identified you as robot…" |
| Client JS | `/js/fbdown_home_cap.js?v=3` (Cap prefetch, progress bar, paste/clear), `/js/scripts.js`, `/js/bootstrap.min.js` |

## Cap / progress UX (from `fbdown_home_cap.js`)

1. Prefetch Cap solve on input focus / non-empty input (hidden widget).
2. Cache token ~5 minutes (`3e5` ms).
3. On submit: if cached token valid, inject into `cap-token` and native-submit the form; else start/continue Cap solve.
4. `window.progressShow` animates `#progress` / `#progressbar` toward ~98% while waiting.
5. Paste button toggles clipboard paste vs clear; iOS how-to tab auto-selected on Apple UA.

## Product IA pages observed

| Path | Role |
|------|------|
| `/` / `index.php` | Paste URL hero + Download |
| `how-to-download-facebook-videos.php` | How-to |
| `privacy.php` | Privacy |
| `disclaimer.php` | Meta non-affiliation disclaimer |
| `about.php` | About |
| `contact.php` | Contact |
| FAQ | Inline accordion on home |
| Multi-lang | `/es/`, `/pt/`, `/de/`, … (deferred for our v1) |

## Transferable patterns for downloadthreads.com

1. **Challenge → resolve → CDN links** (never host media).
2. **Abuse gate before resolve** (fdown Cap → our Turnstile).
3. **Paste / clear control** on the URL field.
4. **Progress feedback** during resolve.
5. **Quality labeled downloads** + open raw CDN link.
6. **How-to, FAQ, Terms, Privacy, Disclaimer** shell with “not affiliated with Meta” copy.
7. **Public-content-only** positioning; no storage of downloads.

## What we deliberately keep different

| fdown | downloadthreads |
|-------|-----------------|
| PHP `download.php` HTML POST | Cloudflare Pages JSON `POST /api/threads/post/media` |
| Cap WASM | Cloudflare Turnstile |
| Facebook scrape | Threads oEmbed + embed HTML parse + HMAC CDN proxy |
| Bootstrap/jQuery + ads | Modern static pages, no ads in v1 |
| Multi-lang + extension | English web MVP only |

## Adoption checklist (implementation)

- [x] Document request/UX contract (this file)
- [x] Rebuild home UX: brand, paste, progress, results
- [x] Add how-to / FAQ / terms / privacy / disclaimer
- [x] Harden Threads URL normalize + structured errors
- [x] Keep Turnstile + HMAC; no media storage
