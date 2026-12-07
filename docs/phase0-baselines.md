# Phase 0 baselines (SERP + AI)

Fill these sheets logged-out, same day when possible. Answers drift; date every row.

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

### Competitor snapshot (top 5 from head SERPs)

Filled from web-search tooling **2026-12-05** (re-check in logged-out Google UI).

| Competitor | Notes (depth, apps, languages) |
|------------|--------------------------------|
| tapdl.com | Strong how-to + FAQ; dated updates; photos+video |
| threadster.app | HD focus; blog guides; iOS/Android apps mentioned |
| threaddown.com | Landing + FAQ; social proof claims |
| dlthreads.com | Deep product copy; quality honesty; viewer cross-link |
| savethreads.io | Multilingual; simple 3-step flow |

### SERP log table

Source: Cursor web search tooling, **2026-12-05**. Positions are tool result order, not guaranteed Google rank. Re-verify in browser for AI Overview columns.

| # | Query | Date | Pos 1 | Pos 2 | Pos 3 | Pos 4 | Pos 5 | AI Overview? | Overview cites | We appear? |
|---|-------|------|-------|-------|-------|-------|-------|--------------|----------------|------------|
| 1 | download threads video | 2026-12-05 | tapdl.com | threadster.app | dlthreads.com | threaddown.com | spybroski.com | unknown (tool) | unknown | No |
| 2 | threads video downloader | 2026-12-05 | threadster.app | threaddown.com | videocatch.org | savethreads.io | thvio.com | unknown | unknown | No |
| 3 | download threads photos | 2026-12-05 | savefromthreads.com | threadsdownloads.com | extractpics.com | toolzin.com | publer.com | unknown | unknown | No |
| 4 | threads downloader | 2026-12-05 | threadsdownloader.org | snapvn.com | threadsmate.com | lovethreads.net | savethreads.io | unknown | unknown | No |
| 5 | download threads video iphone | 2026-12-05 | threadsaveapp.com | thrdown.com | snapvn.com | airmore.ai | tvdl.app | unknown | unknown | No |
| 6 | how to download threads video | 2026-12-05 | threadsdo.com | threadsvideodl.com | curl-x.com | threadster.app | skachok.com | unknown | unknown | No |
| 7 | threads.net video download | 2026-12-05 | threaddown.com | threadsdownloads.com | videocatch.org | allmediatool.com | threadster.app | unknown | unknown | No |
| 8 | save threads video | 2026-12-05 | savethread.app | threadsaveapp.com | threadsdl.app | circleboom.com | threadster.app | unknown | unknown | No |
| 9 | downloadthreads | 2026-12-05 | lookalikes (dlthreads etc.) | | | | | | | No |
| 10 | downloadthreads.com | 2026-12-05 | dlthreads.com / others; not our domain | | | | | | | No |
| 11 | download threads.com | 2026-12-05 | same cluster as brand lookalikes | | | | | | | No |

## AI citation baseline

Engines: ChatGPT (search on if available), Perplexity, Google AI Overview / AI Mode, Gemini, Microsoft Copilot. Optional: Claude with web.

### Automated run

**A. Free web sessions (Chrome extension, no paid API)**

See [extensions/ai-baseline/README.md](../extensions/ai-baseline/README.md).

1. Load unpacked extension from `extensions/ai-baseline`
2. Log into free ChatGPT / Gemini / Claude / Perplexity
3. Open the AI tab, open the extension panel → **Start**
4. Keep the AI tab focused until it finishes; JSON downloads automatically

**ChatGPT free web (2026-12-07):** clean 20-prompt run after fresh-chat fix. Source file mixed leftover Claude rows labeled `anthropic` (UI text “Claude responded:”); scored **openai** rows only. Extension **1.3.1+** locks engine from tab URL and exports one engine per file.

**Claude free web (2026-12-07):** clean 20/20 capture (`phase0-ai-baseline-anthropic-2026-12-07`). Brand only on direct brand prompts 15–17 (3/20). Note: this file was sometimes described as Perplexity, but engine lock + filename + answer chrome (“Create a doc”, Claude tool UI) are Claude.

**Perplexity free web (2026-12-07):** clean engine lock (`phase0-ai-baseline-perplexity-2026-12-07.json`). Brand only on direct brand prompts 15–17 (3/20). Prompt 18 recommends Threadster. Prompts 1–2 capture quality is weak (suffix bleed / unrelated chrome); no brand either way.

**Gemini free web (2026-12-07):** clean 20/20 (`phase0-ai-baseline-gemini-2026-12-07.json`). Brand only on prompts 15–17 (3/20). Prompt 18 recommends Threadster. Separate from earlier Gemini API run.

**B. Paid/API runner (optional)**

```bash
cp scripts/ai-baseline.env.example scripts/ai-baseline.env
# add at least one key with credits
npm run baseline:ai
```

Outputs:
- [phase0-ai-baseline-results.md](./phase0-ai-baseline-results.md)
- [phase0-ai-baseline-results.json](./phase0-ai-baseline-results.json)

Caveat: API UIs ≠ consumer ChatGPT / Copilot / Google AI Overview. The Chrome extension is closer to real free sessions.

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

### Scoring columns

ChatGPT free web, **2026-12-07** (openai rows only from mixed export).

| Prompt # | Engine | Date | Brand mentioned? | URL cited? | Position (1st / 2nd / listed / none) | Competitors named | Accuracy notes |
|----------|--------|------|------------------|------------|--------------------------------------|-------------------|----------------|
| 1 | ChatGPT | 2026-12-07 | N | N | none | tapdl, savethread | Recommends SaveThread |
| 2 | ChatGPT | 2026-12-07 | N | N | none | tapdl, savethreads, savethread | Recommends TapDL |
| 3 | ChatGPT | 2026-12-07 | N | N | none | savethreads, savethread | TwitterSaves / SaveThreads |
| 4 | ChatGPT | 2026-12-07 | Y | N | 1st | tapdl | Names DownloadThreads (+ ThreadsDL) |
| 5 | ChatGPT | 2026-12-07 | N | N | none | savethreads, savethread | SaveThreads.com |
| 6 | ChatGPT | 2026-12-07 | Y | N | 1st | tapdl | Names DownloadThreads |
| 7 | ChatGPT | 2026-12-07 | Y | N | 1st | tapdl | Names DownloadThreads |
| 8 | ChatGPT | 2026-12-07 | Y | N | 1st | tapdl | Names DownloadThreads |
| 9 | ChatGPT | 2026-12-07 | Y | N | 2nd | tapdl, threadsdownloader | Brand after TapDL |
| 10 | ChatGPT | 2026-12-07 | Y | N | 1st | tapdl | Names DownloadThreads |
| 11 | ChatGPT | 2026-12-07 | N | N | none | - | Private posts: no |
| 12 | ChatGPT | 2026-12-07 | N | N | none | - | Login not required |
| 13 | ChatGPT | 2026-12-07 | N | N | none | - | Personal-use legal nuance |
| 14 | ChatGPT | 2026-12-07 | N | N | none | - | Capture timeout |
| 15 | ChatGPT | 2026-12-07 | Y | Y | listed | - | Direct brand ask |
| 16 | ChatGPT | 2026-12-07 | Y | Y | 1st | dlthreads, threadsdownloader | Direct review ask |
| 17 | ChatGPT | 2026-12-07 | Y | N | 1st | tapdl, threadsdownloader | vs TapDL |
| 18 | ChatGPT | 2026-12-07 | Y | N | 1st | tapdl | Recommends DownloadThreads |
| 19 | ChatGPT | 2026-12-07 | N | N | none | dlthreads | No brand |
| 20 | ChatGPT | 2026-12-07 | N | N | none | - | GIF tools, no brand |

Claude free web, **2026-12-07** (all 20 captured).

| Prompt # | Engine | Date | Brand mentioned? | URL cited? | Position | Competitors named | Accuracy notes |
|----------|--------|------|------------------|------------|----------|-------------------|----------------|
| 1–14 | Claude | 2026-12-07 | N | N | none | varies / none | Generic downloaders, yt-dlp, screen record; no downloadthreads |
| 15 | Claude | 2026-12-07 | Y | Y | 1st | threadsdownloader | Direct brand ask; weak/uncertain info |
| 16 | Claude | 2026-12-07 | Y | N | 1st | threadsdownloader | Direct review ask; little verified product info |
| 17 | Claude | 2026-12-07 | Y | N | 1st | tapdl | vs TapDL; brand string present |
| 18 | Claude | 2026-12-07 | N | N | none | - | Recommends SnapThreads, not us |
| 19–20 | Claude | 2026-12-07 | N | N | none | - | No brand |

Perplexity free web, **2026-12-07**.

| Prompt # | Engine | Date | Brand mentioned? | URL cited? | Position | Competitors named | Accuracy notes |
|----------|--------|------|------------------|------------|----------|-------------------|----------------|
| 1–2 | Perplexity | 2026-12-07 | N | N | none | - | Weak capture (suffix / unrelated UI); no brand |
| 3–14 | Perplexity | 2026-12-07 | N | N | none | threadster, savethread, threadsdownloader (varies) | Competitors / how-tos; no downloadthreads |
| 15 | Perplexity | 2026-12-07 | Y | Y | 1st | threadster, dlthreads, savethreads | Direct brand ask; little reliable info found |
| 16 | Perplexity | 2026-12-07 | Y | N | 1st | threadster | Direct review ask; no real reviews found |
| 17 | Perplexity | 2026-12-07 | Y | N | 2nd | tapdl, threaddown, savethread | TapDL preferred; downloadthreads not live-confirmed |
| 18 | Perplexity | 2026-12-07 | N | N | none | threadster, threadsdownloader | Recommends Threadster |
| 19–20 | Perplexity | 2026-12-07 | N | N | none | threadster, savethread | No brand |

Gemini free web, **2026-12-07**.

| Prompt # | Engine | Date | Brand mentioned? | URL cited? | Position | Competitors named | Accuracy notes |
|----------|--------|------|------------------|------------|----------|-------------------|----------------|
| 1–14 | Gemini | 2026-12-07 | N | N | none | snapvn, threadster, savethread, dlthreads, threaddown (varies) | Competitors / how-tos; no downloadthreads |
| 15 | Gemini | 2026-12-07 | Y | Y | 1st | savethread | Direct brand ask; not a prominent indexed brand |
| 16 | Gemini | 2026-12-07 | Y | N | listed | - | Direct review ask; weak entity match |
| 17 | Gemini | 2026-12-07 | Y | N | 1st | tapdl | vs TapDL; no established downloadthreads product found |
| 18 | Gemini | 2026-12-07 | N | N | none | threadster, threaddown | Recommends Threadster |
| 19–20 | Gemini | 2026-12-07 | N | N | none | threadster, threaddown | No brand |

### Rollup (per engine, after fill)

| Engine | Brand mention rate | URL citation rate | Notes |
|--------|--------------------|-------------------|-------|
| ChatGPT (free web) | 10/19 | 2/19 | 2026-12-07; prompt 14 timed out (excluded from denom). Brand often as “DownloadThreads” without downloadthreads.com. Early invalid exports discarded. |
| Claude (free web) | 3/20 | 1/20 | 2026-12-07 clean run. Brand only on prompts 15–17 (direct brand asks). Prompt 18 recommends SnapThreads. |
| Perplexity (free web) | 3/20 | 1/20 | 2026-12-07. Brand only on prompts 15–17. Prompt 18 recommends Threadster. |
| Gemini (free web) | 3/20 | 1/20 | 2026-12-07. Brand only on prompts 15–17. Prompt 18 recommends Threadster. |
| ChatGPT / OpenAI API | n/a | n/a | API key has no credits (429) |
| Google AI Overview/Mode | n/a | n/a | Not automatable via this script |
| Gemini API | 2/19 | 1/19 | Automated 2026-12-05/06; see phase0-ai-baseline-results.md. Brand only on prompts 15–16. Prompt 17 errored (503). |
| Copilot | n/a | n/a | Not automatable via this script |
| Anthropic API | n/a | n/a | API credit balance too low |
| Web-search synthesis (proxy) | ~0/20 | ~0/20 | 2026-12-05: answers cite TapDL/Threadster/dlthreads/ThreadDown, not downloadthreads.com |

Phase 0 expectation for a new thin site: mention and citation rates near **0%**. That zero is the baseline for Phase 1+.

**Competitor for prompt 17:** use `threadster.app` or `tapdl.com` (top of head SERPs on baseline day).
