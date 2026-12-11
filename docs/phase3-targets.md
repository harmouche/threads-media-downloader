# Phase 3 frozen targets + pitch CRM

Frozen **2026-12-08**. Exactly **15 active** rows. Replace only if dead/unreachable; set status `replaced` and `replaced_by`; keep 15 active.

**First-touch KPI:** rows with `status=sent` (or later), not distinct emails.  
**GetInDevice:** one email marks #1 and #2 both `sent` same day (`contact_thread=getindevice`).  
**Competitors #3/#4:** d7 at sent+7d; `closed_no` at **sent+21d** if no reply; skip d21 bump.  
**Directory 404:** update URL + notes in place (same `#`).  
**DEV.to:** after publish, put article permalink in `notes`.  
**Outreach gate:** no Wave C sends/posts until go/no-go YES.

Status enum: `queued` | `sent` | `followup_d7` | `followup_d21` | `replied` | `listed` | `closed_no` | `replaced`

## Contact paths (researched 2026-12-08)

| Thread | Path | Notes |
|--------|------|-------|
| getindevice | Email `getindevice@gmail.com` (terms/privacy); also `subhash@getindevice.com` (PR) | Prefer dual-URL kit template to gmail |
| lilach | https://www.lilachbullock.com/contact-us/ or `lilach@lilachbullock.com` | Form preferred for partnerships |
| cinnamon | https://thecinnamonhollow.com/contact/ | Form only (site asks not to cold-email) |
| curl-x | Site contact / footer on send day | Competitor; short ask |
| threadstools | Site contact on send day | Competitor; short ask |
| directories | Use listed `/submit` URLs; fix in place if 404 | |
| reddit / hn / devto | Native post/submit UI | 48h durability for mentions |

## Active freeze (15)

| # | Name | URL | Type | Channel | contact_thread | tier | status | sent_on | followup_d7_on | followup_d21_on | notes | replaced_by |
|---|------|-----|------|---------|----------------|------|--------|---------|----------------|-----------------|-------|-------------|
| 1 | GetInDevice best downloader | https://getindevice.com/blog/best-threads-video-downloader/ | listicle | email | getindevice | A | queued | | | | One email with #2 → getindevice@gmail.com | |
| 2 | GetInDevice top downloader | https://getindevice.com/blog/top-threads-video-downloader/ | listicle | email | getindevice | A | queued | | | | Same send as #1 | |
| 3 | curl-x best 2026 | https://www.curl-x.com/blog/best-threads-video-downloaders-2026 | listicle | contact_page | curl-x | A | queued | | | | Competitor; close sent+21d | |
| 4 | ThreadsTools alternatives | https://threadstools.app/threads-downloader-alternatives | alternatives | contact_page | threadstools | A | queued | | | | Competitor; close sent+21d | |
| 5 | Lilach Bullock guide | https://www.lilachbullock.com/threads-video-downloader-app-what-to-know/ | review | form | lilach | A | queued | | | | contact-us form or lilach@ | |
| 6 | Cinnamon Hollow SaveTHR review | https://thecinnamonhollow.com/savethr-review-threads-downloader/ | review | form | cinnamon | A | queued | | | | Use contact form only | |
| 7 | AlternativeTo Threadeck | https://alternativeto.net/software/threadeck/ | directory | form | alternativeto | B | queued | | | | Suggest alternative | |
| 8 | Dang.ai submit | https://dang.ai/submit | directory | directory_submit | dang | B | queued | | | | Fix URL in place if 404 | |
| 9 | Toolify submit | https://www.toolify.ai/submit | directory | directory_submit | toolify | B | queued | | | | Fix URL in place if 404 | |
| 10 | BetaList submit | https://betalist.com/submit | directory | directory_submit | betalist | B | queued | | | | Fix URL in place if 404 | |
| 11 | Reddit r/threads | https://www.reddit.com/r/threads/ | community | reddit | reddit_threads | B | queued | | | | 48h durability for mentions | |
| 12 | Reddit r/sideproject | https://www.reddit.com/r/sideproject/ | community | reddit | reddit_sideproject | B | queued | | | | 48h durability for mentions | |
| 13 | Reddit r/InternetIsBeautiful | https://www.reddit.com/r/InternetIsBeautiful/ | community | reddit | reddit_iib | B | queued | | | | 48h durability for mentions | |
| 14 | DEV.to technical post | https://dev.to/ | community | form | devto | A | queued | | | | After publish: article permalink in notes | |
| 15 | HN Show HN | https://news.ycombinator.com/submit | community | form | hn | B | queued | | | | One post max; 48h durability | |

## Replaced rows (archive)

| # | Name | URL | status | replaced_by | notes |
|---|------|-----|--------|-------------|-------|
| | | | | | |

## Wave C order

**Prerequisite:** go/no-go YES in [phase3-baselines.md](./phase3-baselines.md). No exceptions for Tier B.

1. Tier A: #1–#2 (one GetInDevice email), #5, #6, #14, then #3/#4 (competitor timeout).  
2. Tier B: #7–#10 directories, then #11–#13 Reddit, then #15 HN.

## Templates

See [phase3-launch-kit.md](./phase3-launch-kit.md).
