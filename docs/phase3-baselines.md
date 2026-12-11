# Phase 3 baselines (earned media + AI)

Re-measure against [phase0-baselines.md](./phase0-baselines.md). Date every row. Hard exit uses day-30/60; day-90 is soft only.

Phase start reference: **2026-12-08**.

## Go / no-go

| Check | Status | Date | Notes |
|-------|--------|------|-------|
| `/about` Indexed Y | **YES** | 2026-12-08 | GSC URL Inspection: URL is on Google (Page is indexed; HTTPS + Breadcrumbs valid) |
| `/safety` Indexed Y | **YES** | 2026-12-08 | GSC URL Inspection: URL is on Google (Page is indexed; HTTPS + Breadcrumbs valid) |
| Phase 3 go/no-go | **YES** | 2026-12-08 | Tier 1 outreach + Product Hunt unlocked. |
| Phase 2 day-14 soft fill dated | **NO** | 2026-12-08 | phase2-baselines Day-14 verdict blank. Blocks Phase 3 day-0 AI. |

When both about+safety are Indexed Y, set go/no-go **YES** and date it.

## Day-0 non-AI (2026-12-08)

### Brand SERP

Source: web-search tooling **2026-12-08**. Treat as provisional until owner re-verifies in a logged-out Google UI (incognito, same day) and updates the `Owner UI` column.

| Query | Date | Top results (summary) | downloadthreads.com in top 3? | Owner UI (Y/N/date) |
|-------|------|-------------------------|--------------------------------|---------------------|
| downloadthreads | 2026-12-08 | Lookalikes / other downloaders (dlthreads, saveths, threadsdownload, snapthreads) | **No** | |
| downloadthreads.com | 2026-12-08 | Same cluster; apex not clearly #1 in tool results | **No** | |
| download threads.com | 2026-12-08 | Competitor downloader cluster | **No** | |

### Third-party mention inventory

| Source | Mentions of downloadthreads.com | Notes |
|--------|----------------------------------|-------|
| Web search for exact domain | **0** found | Tooling returns lookalikes (dlthreads.com etc.), not our apex |
| Expected | ~0 | Matches Phase 0 thin-site baseline |

### GSC Links

| Item | Status | Date | Notes |
|------|--------|------|-------|
| GSC Links / referring domains snapshot | **n/a** | 2026-12-08 | No agent access to GSC. Owner: paste referring-domain count here when available, or leave `n/a`. |

### Owned channels day-0

| Channel | Live? | URL | Notes |
|---------|-------|-----|-------|
| Threads profile | Owner | | Create in Wave B |
| YouTube channel | Owner | | Create in Wave B |
| Product Hunt | Ready (Owner) | | Unlocked (go/no-go YES 2026-12-08) |

## Mentions scorecard (running)

Update from [phase3-mentions.md](./phase3-mentions.md).

| Date | owned_mentions | third_party_mentions | total crawlable | Hard ≥5? | Soft (≥8 and ≥3 third-party)? |
|------|----------------|----------------------|-----------------|----------|-------------------------------|
| 2026-12-08 day-0 | 0 | 0 | 0 | No | No |
| Day-30 | | | | | |
| Day-60 | | | | | |
| Day-90 soft | | | | | |

## First-touch / CRM rollup

From [phase3-targets.md](./phase3-targets.md).

| Date | Rows `sent` | Open needing d7 | Open needing d21 | `closed_no` competitors | Notes |
|------|-------------|-----------------|------------------|-------------------------|-------|
| 2026-12-08 | 0 / 15 | 0 | 0 | 0 | Freeze only |

## AI fast set (prompts 1, 5, 15, 16, 17, 18)

Use [extensions/ai-baseline/README.md](../extensions/ai-baseline/README.md).  
**Gate:** Phase 2 day-14 soft fill must be dated first.

### Scoring columns

| Prompt # | Engine | Date | Brand? | URL (`downloadthreads.com`)? | Lookalike instead? | Position | Competitors | Prompt 18 winner | Accuracy |
|----------|--------|------|--------|------------------------------|--------------------|----------|-------------|------------------|----------|
| | | | | | | | | | |

### Rollup (per engine, after each fill)

| Engine | Date | Brand rate | URL rate | Prompt 18 winner | Notes |
|--------|------|------------|----------|------------------|-------|
| ChatGPT (free web) | | | | | |
| Claude (free web) | | | | | |
| Perplexity (free web) | | | | | |
| Gemini (free web) | | | | | |
| Google AI Overview/Mode | | | | | owner manual |
| Copilot | | | | | owner manual |

### Day-0 AI

| Status | Date | Notes |
|--------|------|-------|
| **Blocked** | 2026-12-08 | Waiting on Phase 2 day-14 soft fill |

## Day-30 verdict

| Field | Value |
|-------|-------|
| Date | |
| owned_mentions | |
| third_party_mentions | |
| total crawlable | |
| First-touch rows covered | |
| Shorts shipped (0–3) | |
| PH status | |
| Prompt 18 winners (per engine) | |
| Hard exit progress notes | |
| Soft GEO notes | |

## Day-60 verdict (hard close candidate)

| Field | Value |
|-------|-------|
| Date | |
| owned_mentions | |
| third_party_mentions | |
| total crawlable | |
| Hard ≥5 crawlable? | |
| Soft ≥8 and ≥3 third-party? | |
| First-touch 15 rows? | |
| d7/d21 logged? | |
| Shorts 3? | |
| PH launched or waived? | |
| Go/no-go YES? | |
| Prompt 18 brand+URL ≥2/4? (soft) | |
| Hard exit PASS/FAIL | |
| Notes | |

## Day-90 soft only

| Field | Value |
|-------|-------|
| Date | |
| owned_mentions | |
| third_party_mentions | |
| Prompt 18 winners | |
| Brand SERP apex top 3? | |
| Phase 3 UTM sessions non-zero? | |
| Notes | |

## Hard exit checklist (copy from PHASE3)

| # | Item | Done? | Date |
|---|------|-------|------|
| 1 | Docs set + freeze + day-0 non-AI (owner-ops annex optional) | Y | 2026-12-08 |
| 2 | P2 day-14 before P3 day-0 AI | | |
| 3 | about+safety Indexed | Y | 2026-12-08 |
| 4 | Threads+YT; 3 Shorts | | |
| 5 | PH or dated waive | | |
| 6 | 15 rows sent; follow-ups; ≥5 mentions | | |
| 7 | Day-30 and day-60 rollups | | |
| 8 | UTM + GA4 exploration; denylist clean | | |
