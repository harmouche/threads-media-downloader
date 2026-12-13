# AEO weekly report

Verdict: fill from scores

Numbers below are copied from the job output files. If a file is missing, that section says so. Nothing here is estimated.

## Site check

Problem count from site_check.py: 1
- No prices found in the raw HTML of /. If the page shows prices, they're in images or JavaScript, so AI can't quote them.

## Answer scores

No aeo/results.json. Drop an extension export in aeo/inbox and rerun, or add markdown under aeo/answers/<engine>/<id>.md.

## Diff against the previous results file

No aeo/results-diff.json.

## Claude CLI

claude was not on PATH when this report was written. Collection stays on the Chrome extension. A Claude-only run, if you add one later, is one engine and directional only.

## Cloudflare bot settings

Do not change bot, WAF, or firewall settings from this report. site_check.py user-agent fetches are a smoke test, not proof of a block. Confirm in Cloudflare firewall events first.
