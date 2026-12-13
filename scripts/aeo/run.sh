#!/usr/bin/env bash
# Weekly AEO job: site check, score extension answers if present, write the report.
# Page drafts are a separate command so this run does not overwrite hand-edited copy.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"
mkdir -p aeo/inbox aeo/answers

echo "aeo: site check https://downloadthreads.com"
python3 -I scripts/aeo/vendor/site_check.py downloadthreads.com --pricing / --crawl 40 --out aeo/site-check.json

echo "aeo: check extension prompt lockstep"
python3 scripts/aeo/check_prompts.py

echo "aeo: ingest extension JSON from aeo/inbox"
python3 scripts/aeo/ingest_extension.py

if find aeo/answers -type f \( -name '*.md' -o -name '*.txt' \) | grep -q .; then
  if [[ -f aeo/results.json ]]; then
    cp aeo/results.json aeo/results.prev.json
    echo "aeo: copied previous scores to aeo/results.prev.json"
  fi
  python3 -I scripts/aeo/vendor/score_answers.py aeo
  python3 scripts/aeo/diff_results.py
else
  echo "aeo: no answer files. Scoring skipped. Drop the extension JSON in aeo/inbox and rerun."
fi

python3 scripts/aeo/write_report.py
echo "aeo: weekly job finished. Page generator is separate: npm run aeo:generate"
