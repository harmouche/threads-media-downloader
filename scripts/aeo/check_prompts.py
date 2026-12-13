#!/usr/bin/env python3
"""Fail if extensions/ai-baseline/lib/prompts.js drifts from aeo/prompts.md."""
import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))


def prompts_md():
    rows = []
    path = os.path.join(ROOT, "aeo", "prompts.md")
    for line in open(path, encoding="utf-8"):
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) >= 2 and re.fullmatch(r"[pb]\d+", cells[0]):
            rows.append(cells[1])
    return rows


def prompts_js():
    path = os.path.join(ROOT, "extensions", "ai-baseline", "lib", "prompts.js")
    text = open(path, encoding="utf-8").read()
    match = re.search(r"export const PROMPTS = \[(.*?)\];", text, re.S)
    if not match:
        sys.exit("aeo: PROMPTS array not found in prompts.js")
    body = match.group(1)
    values = re.findall(r"'((?:\\'|[^'])*)'|\"((?:\\\"|[^\"])*)\"", body)
    return [raw[0] or raw[1] for raw in values]


def main():
    md = prompts_md()
    js = [item.replace("\\'", "'") for item in prompts_js()]
    if md != js:
        print("aeo: prompt mismatch")
        print(f"aeo: prompts.md {len(md)} prompts.js {len(js)}")
        for index, (left, right) in enumerate(zip(md, js), start=1):
            if left != right:
                print(f"aeo: row {index}")
                print(f"  md: {left}")
                print(f"  js: {right}")
        if len(md) != len(js):
            print("aeo: length differs")
        return 1
    print(f"aeo: prompts.md matches the extension ({len(md)} prompts)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
