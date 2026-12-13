#!/usr/bin/env python3
"""Diff aeo/results.json against aeo/results.prev.json. No invented numbers."""
import json
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
CURRENT = os.path.join(ROOT, "aeo", "results.json")
PREVIOUS = os.path.join(ROOT, "aeo", "results.prev.json")
OUT = os.path.join(ROOT, "aeo", "results-diff.json")


def load(path):
    if not os.path.exists(path):
        return None
    return json.load(open(path, encoding="utf-8"))


def flat(summary, prefix="summary"):
    rows = {}
    if not isinstance(summary, dict):
        return rows
    for key, value in summary.items():
        name = f"{prefix}.{key}"
        if isinstance(value, dict):
            rows.update(flat(value, name))
        elif isinstance(value, list):
            rows[name] = json.dumps(value, ensure_ascii=False)
        else:
            rows[name] = value
    return rows


def main():
    current = load(CURRENT)
    previous = load(PREVIOUS)
    if current is None:
        print("aeo: no aeo/results.json to diff")
        return 0
    changes = []
    if previous is None:
        note = "No previous results file. This run is the baseline."
    else:
        note = "Compared summary fields. recommended lists stay hand-filled."
        before = flat(previous.get("summary"))
        after = flat(current.get("summary"))
        keys = sorted(set(before) | set(after))
        for key in keys:
            if before.get(key) != after.get(key):
                changes.append({
                    "field": key,
                    "before": before.get(key),
                    "after": after.get(key),
                })
    payload = {
        "note": note,
        "previous_present": previous is not None,
        "changes": changes,
    }
    json.dump(payload, open(OUT, "w", encoding="utf-8"), indent=2)
    print(f"aeo: wrote results-diff.json changes={len(changes)}")
    for row in changes:
        print(f"aeo: {row['field']}: {row['before']!r} -> {row['after']!r}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
