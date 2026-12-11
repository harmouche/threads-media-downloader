# Phase 3 owner ops (Wave B / C / remeasure)

Repo trackers are ready. This file is the execution runbook. Update CRM and baselines as you go. Do not edit the plan file.

## Pre-flight

| Gate | Where | Action |
|------|-------|--------|
| Go/no-go | [phase3-baselines.md](./phase3-baselines.md) | Set YES only when `/about` + `/safety` Indexed Y |
| Phase 2 day-14 | [phase2-baselines.md](./phase2-baselines.md) | Date Day-14 verdict before Phase 3 day-0 AI |
| Claims | [PHASE3.md](./PHASE3.md) | Allowlist only in every public asset |
| Kit | [phase3-launch-kit.md](./phase3-launch-kit.md) | Templates + demo URL |

## Wave B — Owned distribution

Pre-gate OK for bios + Shorts. PH only after go/no-go YES.

| Step | Done | Date | URL / notes |
|------|------|------|-------------|
| Create Threads account | | | |
| Bio: downloadthreads + apex URL (+ UTM optional) | | | |
| Create YouTube channel | | | |
| Channel about: apex URL | | | |
| Screen record 15s master clip | | | |
| Short 1 iPhone (URL on screen + `utm_content=iphone`) | | | |
| Short 2 safety (URL on screen + `utm_content=safety`) | | | |
| Short 3 paste→download (`utm_content=paste-download`) | | | |
| Log each YT URL in [phase3-mentions.md](./phase3-mentions.md) as **owned** | | | |
| PH launch (post go/no-go) or dated product-broken waive | | | |
| Log PH URL as **owned** mention | | | |
| GA4 exploration “Phase 3 earned” created | | | |

## Wave C — Outreach

**All Wave C outreach waits for go/no-go YES** (listicles, directories, Reddit, HN, DEV.to, PH). No “careful” pre-gate Tier B. Wave B Shorts/bios may run before the gate.

Weekly cadence (~5 hrs) after YES:

1. Send or follow up Tier A first ([phase3-targets.md](./phase3-targets.md)).
2. GetInDevice: **one** dual-URL email → mark #1 and #2 `sent`.
3. #3/#4: at sent+7d → `followup_d7`; at sent+21d silence → `closed_no` (no d21 bump).
4. Other rows: d7 and d21 bumps.
5. Community posts: wait 48h; if URL live, mentions row `third-party`; else no credit.
6. DEV.to: after publish, permalink in targets `notes` + mentions.
7. Directory `/submit` 404: fix URL in place same `#`.

| Week of | First-touches this week | Follow-ups | Mentions added | Notes |
|---------|-------------------------|------------|----------------|-------|
| | | | | |

## Remeasure cadence

| When | Work | Done | Date |
|------|------|------|------|
| After P2 day-14 | Phase 3 day-0 AI fast-set (1,5,15–18) + Overview/Copilot manual | | |
| Biweekly | Fast-set all four free engines; update baselines rollup | | |
| Day-30 | Fill day-30 verdict + owned/third_party counts | | |
| Day-60 | Fill day-60 verdict; hard exit PASS/FAIL | | |
| Day-90 | Soft GEO only; optional for hard close | | |

Fast-set tooling: [extensions/ai-baseline/README.md](../extensions/ai-baseline/README.md).

## Hard exit (owner confirmation)

When all [PHASE3.md](./PHASE3.md) hard exit items are true, mark day-60 Hard exit PASS in baselines and tick the hard exit checklist there.
