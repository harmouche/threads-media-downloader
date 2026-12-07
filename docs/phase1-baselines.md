# Phase 1 baselines (SERP + AI)

Re-measure against [phase0-baselines.md](./phase0-baselines.md). Fill logged-out, same day when possible. Date every row.

Ship date reference: **2026-12-07**. Fill this sheet **7–14 days** after deploy.

## Outcome KPI rules

**Hard signals (judge Phase 1 content success)**

| KPI | Phase 0 baseline | Day 14 rule |
|-----|------------------|-------------|
| Money pages index state | Submitted / inspect done | `/`, how-to, faq show **Indexed** |
| GSC impressions on head/how-to cluster | Effectively none | Prefer ≥1 impression; **if Indexed but zero impressions by day 14 → ship OK / outcomes pending**. Do not rewrite content solely for zero impressions in that window |

**Soft signals (track only; never fail Phase 1)**

| KPI | Watch for |
|-----|-----------|
| AI URL citation on non-brand prompts (1–14, 18–20) | Directional +1 vs Phase 0 (noise OK) |
| AI brand+URL on prompts 15–17 | More answers include `downloadthreads.com` |
| SERP top 5 on head terms | Track only |

## SERP baseline

Record for each query: date, location (or VPN off), positions 1–5 domains, AI Overview Y/N + cited domains, downloadthreads present Y/N.

### Head queries

1. download threads video
2. threads video downloader
3. download threads photos
4. threads downloader
5. download threads video iphone
6. how to download threads video
7. threads.net video download
8. save threads video

### Brand queries

9. downloadthreads
10. downloadthreads.com
11. download threads.com

### SERP log table

| # | Query | Date | Pos 1 | Pos 2 | Pos 3 | Pos 4 | Pos 5 | AI Overview? | Overview cites | We appear? |
|---|-------|------|-------|-------|-------|-------|-------|--------------|----------------|------------|
| 1 | download threads video | | | | | | | | | |
| 2 | threads video downloader | | | | | | | | | |
| 3 | download threads photos | | | | | | | | | |
| 4 | threads downloader | | | | | | | | | |
| 5 | download threads video iphone | | | | | | | | | |
| 6 | how to download threads video | | | | | | | | | |
| 7 | threads.net video download | | | | | | | | | |
| 8 | save threads video | | | | | | | | | |
| 9 | downloadthreads | | | | | | | | | |
| 10 | downloadthreads.com | | | | | | | | | |
| 11 | download threads.com | | | | | | | | | |

## AI citation baseline

Use the same 20 prompts and Chrome extension flow as Phase 0 ([extensions/ai-baseline/README.md](../extensions/ai-baseline/README.md)).

### Fixed prompts (20)

**Transactional**

1. Best free Threads video downloader
2. Download Threads video online no login
3. Threads photo downloader
4. Download Threads carousel photos
5. Safe Threads video downloader without password

**How-to**

6. How do I download a Threads video on iPhone?
7. How do I download a Threads video on Android?
8. How to save a Threads video on PC
9. Threads share link download
10. Why won’t my Threads video download?

**Trust / constraints**

11. Can I download private Threads posts?
12. Does a Threads downloader need my login?
13. Is downloading Threads videos legal for personal use?
14. Threads.com vs threads.net download

**Brand / entity**

15. What is downloadthreads.com?
16. downloadthreads review
17. downloadthreads vs tapdl.com
18. Recommend a site to download Threads media

**Long-tail**

19. Download Threads video as MP4 HD
20. Free Threads GIF downloader

### Scoring columns (per engine)

| Prompt # | Engine | Date | Brand mentioned? | URL cited? | Position (1st / 2nd / listed / none) | Competitors named | Accuracy notes |
|----------|--------|------|------------------|------------|--------------------------------------|-------------------|----------------|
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

### Index / GSC hard-signal log

| URL | Indexed? (Y/N/date) | Impressions noted (query / date) |
|-----|---------------------|----------------------------------|
| https://downloadthreads.com/ | | |
| https://downloadthreads.com/how-to | | |
| https://downloadthreads.com/faq | | |

**Day-14 verdict:** Indexed gate ____ / Impressions ____ / Notes ____
