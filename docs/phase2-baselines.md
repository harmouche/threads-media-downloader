# Phase 2 baselines (SERP + AI)

Re-measure against [phase0-baselines.md](./phase0-baselines.md). Fill logged-out, same day when possible. Date every row.

Ship date reference: **2026-12-07**. Soft AI/SERP fill **7–14 days** after Wave A deploy. Money-page index table: fill **at deploy**.

## Outcome KPI rules

**Hard signals (judge Phase 2 content success)**

| KPI | Rule |
|-----|------|
| Wave A URLs live | All 7 return 200 on pretty paths |
| Guides footer | Exactly 13 HTML files with `guides-label` |
| FAQ strip-equality | Five Full guide answers: strip-tags `<p>` == JSON-LD |
| Money-page index log | Table below filled at deploy (Y / N / Pending + date) |

**Soft signals (track only; never fail Phase 2)**

| KPI | Watch for |
|-----|-----------|
| AI URL citation on prompts 3–12, 19–20 | Lift vs Phase 0 |
| Brand + `downloadthreads.com` on 15–17 | More often together |
| Prompt 18 / head SERP top 5 | Track only (Phase 3 territory) |
| GSC impressions on iphone / photo / safe queries | Directional |

## Money-page index (fill at deploy)

| URL | Indexed? (Y/N/Pending) | Date | Notes |
|-----|------------------------|------|-------|
| https://downloadthreads.com/ | Y | 2026-12-07 | Appears in Google `site:downloadthreads.com` results |
| https://downloadthreads.com/how-to | Y | 2026-12-07 | Appears in Google `site:downloadthreads.com` results |
| https://downloadthreads.com/faq | Y | 2026-12-07 | Appears in Google `site:downloadthreads.com` results |

## Wave A index log

| URL | Indexed? (Y/N/Pending) | Date | Notes |
|-----|------------------------|------|-------|
| https://downloadthreads.com/about | Y | 2026-12-08 | GSC URL Inspection: URL is on Google (Page is indexed; HTTPS + Breadcrumbs valid) |
| https://downloadthreads.com/safety | Y | 2026-12-08 | GSC URL Inspection: URL is on Google (Page is indexed; HTTPS + Breadcrumbs valid) |
| https://downloadthreads.com/iphone | Pending | 2026-12-07 | Request indexing submitted in GSC (owner). Re-check later for Indexed Y/N |
| https://downloadthreads.com/android | Pending | 2026-12-07 | Request indexing submitted in GSC (owner). Re-check later for Indexed Y/N |
| https://downloadthreads.com/photos | Pending | 2026-12-07 | Request indexing submitted in GSC (owner). Re-check later for Indexed Y/N |
| https://downloadthreads.com/video | Pending | 2026-12-07 | Request indexing submitted in GSC (owner). Re-check later for Indexed Y/N |
| https://downloadthreads.com/troubleshooting | Pending | 2026-12-07 | Request indexing submitted in GSC (owner). Re-check later for Indexed Y/N |

## Fixed prompts (20) — emphasize 3–12, 15–17, 19–20

Same list as Phase 0. Use [extensions/ai-baseline/README.md](../extensions/ai-baseline/README.md).

### Scoring columns (per engine)

| Prompt # | Engine | Date | Brand mentioned? | URL cited? | Position | Competitors named | Accuracy notes |
|----------|--------|------|------------------|------------|----------|-------------------|----------------|
| 1–20 | | | | | | | |

### Rollup (per engine, after fill)

| Engine | Brand mention rate | URL citation rate | Notes |
|--------|--------------------|-------------------|-------|
| ChatGPT (free web) | | | |
| Claude (free web) | | | |
| Perplexity (free web) | | | |
| Gemini (free web) | | | |
| Google AI Overview/Mode | | | owner manual |
| Copilot | | | owner manual |

## Day-14 verdict

Indexed gate ____ / Soft citations ____ / Notes ____
