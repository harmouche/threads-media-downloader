# downloadthreads Phase 3 — 2026-12-08

Earned media + owned distribution. Cite `https://downloadthreads.com`. No Wave B site routes. Prompt 18 and head SERP top 5 are soft GEO only.

## Locked decisions

| Decision | Value |
|----------|-------|
| Scope | Earned + owned distro citing apex URL; docs/ops; no Wave B pages (`/pc`, `/gif`, `/changelog`, vs, i18n) |
| Claims | Reuse Phase 2 allowlist / denylist |
| Brand | `downloadthreads` + `https://downloadthreads.com` |
| Social | Threads + YouTube Shorts (X not required for exit) |
| Go/no-go | `/about` + `/safety` Indexed Y in [phase2-baselines.md](./phase2-baselines.md) before Tier 1 outreach + Product Hunt |
| Pre-gate OK | Kit, freeze, bios, Shorts filming/publishing |
| Day-0 AI | After Phase 2 day-14 soft fill dated in phase2-baselines |
| PH | Entity listing after go/no-go; success = listing cites apex URL; waive only if product broken (dated note) |
| Shorts | Exactly 3: iPhone save; no-login safety; paste→download |
| First-touch KPI | **15 rows** with `status=sent` (not 15 emails). GetInDevice = 1 email → rows #1 and #2 both `sent` |
| Follow-up | d7 + d21 on open non-competitor pitches (CRM on [phase3-targets.md](./phase3-targets.md)) |
| Competitor #3/#4 | `sent` → d7 at sent+7d → `closed_no` at **sent+21d** if no reply; skip d21 bump for those two |
| Freeze | 15 active rows; replace-only if dead/unreachable; keep 15 active; set `replaced_by` |
| Mentions hard | ≥5 crawlable URLs containing `downloadthreads.com` (owned allowed) |
| Mentions soft | 8–15 total **and** ≥3 third-party; Tier A preferred |
| Community mention | Public URL still live **48h** after post or no mentions credit |
| DEV.to | Target URL `https://dev.to/` until publish; then `notes` + mentions = article permalink |
| Directory 404 | Same `#`; update URL + `notes` in place if `/submit` 404s |
| Scorecard | Split `owned_mentions` / `third_party_mentions` on day-30/60 |
| UTM | See below; no app code change (GA4 already on pages) |
| Anti-spam | No bought links, fake accounts, review farms, PBNs |
| Out of scope | Apps, extension, MCP, paid ads primary, Wave B routes |

## Claims allowlist / denylist

**Allow:** public posts only; free; no account; never Threads login; threads.com/net post + share URLs; MP4/JPG; GIF-style usually MP4; no watermark; no upscale; no media hosting; Turnstile + rate limits when enabled.

**Deny:** voice/MP3; private downloads; native apps; zip-all carousel; “no captcha / unlimited”; fake 4K; profile-picture downloader.

## Definitions

### Crawlable mention

Public fetchable page (HTML, Product Hunt, YouTube description/about) containing the string `downloadthreads.com`. Nofollow still counts (log column). Exclude: private Discord, Stories, DMs, screenshot-only.

### Owned vs third-party

| Class | Examples | Hard ≥5 | Soft stretch |
|-------|----------|---------|--------------|
| Owned | PH listing, YT description/about, own Threads posts with URL | Counts | Counts toward 8–15 |
| Third-party | Listicle, review, directory, forum, DEV.to article | Counts | **Need ≥3** for soft pass |

Do not call soft stretch won on directories/Reddit alone if Tier A (#1–#6, #14) is untouched.

## UTM convention

```text
https://downloadthreads.com/?utm_source=<channel>&utm_medium=<referral|social|video>&utm_campaign=phase3&utm_content=<slug>
```

Examples: `utm_source=producthunt`, `utm_source=youtube`, `utm_source=getindevice`, `utm_source=devto`.

Owner: create GA4 exploration **Phase 3 earned** filtering campaign `phase3` / session source.

## Waves

### Wave A — Kit + freeze + day-0 non-AI

Docs: this file, [phase3-baselines.md](./phase3-baselines.md), [phase3-launch-kit.md](./phase3-launch-kit.md), [phase3-targets.md](./phase3-targets.md), [phase3-mentions.md](./phase3-mentions.md).

Day-0 non-AI: brand SERP, mention inventory, GSC Links note, go/no-go line. AI day-0 only after Phase 2 day-14 dated.

### Wave B — Owned (pre-gate OK except PH)

1. Threads profile: bio = `downloadthreads` + `https://downloadthreads.com` (+ UTM optional).
2. YouTube channel: same brand string.
3. Three Shorts with URL on screen + description UTM (`iphone`, `safety`, `paste-download`).
4. Product Hunt **after** go/no-go; description exact apex URL + safety angle; denylist clean.

### Wave C — Earned (all outreach after go/no-go YES)

No public outreach (listicles, directories, Reddit, HN, DEV.to pitches/posts that cite the product) until go/no-go YES. Shorts/bios remain Wave B pre-gate.

1. Tier A first (#1–#6, #14), then Tier B.
2. GetInDevice: one email covering both article URLs; mark #1 and #2 `sent`.
3. Competitors #3/#4: sent+21d close rule.
4. Community: 48h durability before mentions row.
5. Log publishes in [phase3-mentions.md](./phase3-mentions.md); pitch state only on targets CRM.

### Wave D — Entity

Apex URL everywhere; correct dlthreads / threadsdownloader confusion; brand SERP checks; `/about` is entity landing.

### Break / freshness

On parser or URL-format break: bump `Last verified` on homepage + affected guides + sitemap `lastmod`; one Threads post; notify third-party listers. Do **not** ship `/changelog` in Phase 3.

## Hard exit bar (process)

1. Phase 3 docs set present (`PHASE3`, baselines, kit, targets, mentions); optional annex `phase3-owner-ops.md`; 15 targets frozen with CRM / thread / tier; day-0 non-AI filled.
2. Phase 2 day-14 soft fill dated before Phase 3 day-0 AI.
3. Go/no-go: `/about` + `/safety` Indexed Y.
4. Threads bio + YT channel live; 3 Shorts with URL on screen.
5. PH launched with apex URL (or dated product-broken waive).
6. ≥15 first-touch **rows** covered; d7/d21 logged on open non-competitor pitches; ≥5 crawlable mentions.
7. Day-30 and day-60 rollups filed with owned vs third-party split + prompt 18 winners.
8. UTM on owned links; GA4 Phase 3 exploration confirmed; denylist clean in kit/external copy.

## Soft outcomes (never fail Phase 3 alone)

- Mentions 8–15 and ≥3 third-party (Tier A preferred)
- Prompt 18 brand+URL on ≥2/4 free engines; winner share vs Threadster/SnapThreads improving
- Brand SERP: apex in top 3; Phase 3 UTM sessions non-zero; head SERP directional
- Day-90 soft rollup when convenient (does not block hard close)

## Owner checklists

### Go/no-go

1. Re-check GSC URL Inspection for `/about` and `/safety`.
2. Update [phase2-baselines.md](./phase2-baselines.md) Wave A index log to Y when Indexed.
3. Record go/no-go in [phase3-baselines.md](./phase3-baselines.md).

### Wave B

- [ ] Threads account created; bio has apex URL
- [ ] YouTube channel created; about has apex URL
- [ ] Short 1 iPhone (URL on screen + UTM)
- [ ] Short 2 safety / no-login (URL on screen + UTM)
- [ ] Short 3 paste→download (URL on screen + UTM)
- [ ] PH launched after go/no-go (or dated waive)

### Wave C (start only after go/no-go YES)

- [x] Go/no-go YES dated in baselines (2026-12-08)
- [ ] Tier A first-touches logged on targets
- [ ] GetInDevice single dual-URL email
- [ ] Competitor sent+21d closes applied
- [ ] Community 48h checks before mentions rows
- [ ] ≥5 crawlable mentions logged (split owned / third-party)

### Remeasure

- [ ] Phase 2 day-14 soft fill dated
- [ ] Phase 3 day-0 AI fast-set (prompts 1, 5, 15–18) + Overview/Copilot manual
- [ ] Day-30 rollup
- [ ] Day-60 rollup + hard exit scorecard
- [ ] Day-90 soft (optional for close)

## Related files

| File | Role |
|------|------|
| [phase3-baselines.md](./phase3-baselines.md) | Day-0 / 30 / 60 / 90 + AI + go/no-go |
| [phase3-launch-kit.md](./phase3-launch-kit.md) | Copy, templates, FAQ, demo URL |
| [phase3-targets.md](./phase3-targets.md) | Frozen 15 + pitch CRM |
| [phase3-mentions.md](./phase3-mentions.md) | Published URL log only |
| [phase3-owner-ops.md](./phase3-owner-ops.md) | Wave B / C / remeasure runbook |
| [phase2-baselines.md](./phase2-baselines.md) | Index gate + day-14 soft fill |

## Scorecard

**Docs / day-0 (complete)**

| Area | Status |
|------|--------|
| Docs PHASE3 + baselines + kit + targets + mentions + owner-ops annex | Shipped 2026-12-08 |
| Day-0 non-AI | Filled 2026-12-08; go/no-go **YES** (`/about` + `/safety` Indexed 2026-12-08); GSC Links `n/a` |
| Brand SERP day-0 | Tooling fill; **owner re-verify** logged-out Google UI |

**Execution (open — owner)**

| Area | Status |
|------|--------|
| Phase 2 day-14 / Phase 3 day-0 AI | **Open** — blocked until P2 day-14 dated |
| Wave B Shorts / bios / PH | **Open** — runbook in [phase3-owner-ops.md](./phase3-owner-ops.md) |
| Wave C outreach | **Open** — go/no-go YES (2026-12-08); ready to start |
| Day-30 / 60 / 90 + biweekly AI | **Open** — shells ready |
