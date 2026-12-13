#!/usr/bin/env python3
"""Turn Chrome extension JSON exports into aeo/answers/<engine>/<id>.md.

The extension (extensions/ai-baseline) downloads
phase0-ai-baseline-manual-YYYY-MM-DD.json with source
chrome-extension-auto-free-sessions. Drop those files in aeo/inbox/.
This script does not open a browser.
"""
import glob
import json
import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
INBOX = os.path.join(ROOT, "aeo", "inbox")
ANSWERS = os.path.join(ROOT, "aeo", "answers")
PROMPTS = os.path.join(ROOT, "aeo", "prompts.md")


def load_prompts():
    mapping = {}
    for line in open(PROMPTS, encoding="utf-8"):
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) >= 2 and re.fullmatch(r"[pb]\d+", cells[0]):
            mapping[re.sub(r"\s+", " ", cells[1]).strip().lower()] = cells[0]
    return mapping


def engine_name(value):
    name = re.sub(r"[^a-z0-9_-]", "", str(value or "").strip().lower())
    return name or "unknown"


def main():
    os.makedirs(INBOX, exist_ok=True)
    os.makedirs(ANSWERS, exist_ok=True)
    prompts = load_prompts()
    paths = sorted(glob.glob(os.path.join(INBOX, "*.json")))
    if not paths:
        print("aeo: no JSON in aeo/inbox. Scoring can still run if aeo/answers already has files.")
        return 0

    written = 0
    skipped = 0
    for path in paths:
        try:
            payload = json.load(open(path, encoding="utf-8"))
        except Exception as err:
            print(f"aeo: skip {os.path.basename(path)}: {err}")
            continue
        source = payload.get("source")
        results = payload.get("results")
        if not isinstance(results, list):
            print(f"aeo: skip {os.path.basename(path)}: no results list")
            continue
        print(f"aeo: ingest {os.path.basename(path)} source={source!r} rows={len(results)}")
        for row in results:
            if not isinstance(row, dict):
                skipped += 1
                continue
            if row.get("error"):
                print(f"aeo: skip error row engine={row.get('engine')} prompt={row.get('prompt_number')}")
                skipped += 1
                continue
            text = (row.get("answer_full") or row.get("answer_excerpt") or "").strip()
            if not text:
                skipped += 1
                continue
            prompt = re.sub(r"\s+", " ", str(row.get("prompt") or "")).strip().lower()
            pid = prompts.get(prompt)
            if not pid:
                print(f"aeo: skip unmatched prompt: {row.get('prompt')!r}")
                skipped += 1
                continue
            engine = engine_name(row.get("engine"))
            folder = os.path.join(ANSWERS, engine)
            os.makedirs(folder, exist_ok=True)
            dest = os.path.join(folder, f"{pid}.md")
            with open(dest, "w", encoding="utf-8") as handle:
                handle.write(text + "\n")
            written += 1
            print(f"aeo: wrote answers/{engine}/{pid}.md")
    print(f"aeo: ingest done written={written} skipped={skipped}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
