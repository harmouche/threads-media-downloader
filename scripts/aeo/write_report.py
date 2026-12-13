#!/usr/bin/env python3
"""Write aeo/report.md from measured files. Verdict stays 'fill from scores'."""
import json
import os
import shutil
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
AEO = os.path.join(ROOT, "aeo")


def load(name):
    path = os.path.join(AEO, name)
    if not os.path.exists(path):
        return None
    return json.load(open(path, encoding="utf-8"))


def main():
    site = load("site-check.json")
    results = load("results.json")
    diff = load("results-diff.json")
    lines = [
        "# AEO weekly report",
        "",
        "Verdict: fill from scores",
        "",
        "Numbers below are copied from the job output files. If a file is missing, that section says so. Nothing here is estimated.",
        "",
        "## Site check",
        "",
    ]
    if not site:
        lines.append("No aeo/site-check.json yet. Run scripts/aeo/run.sh.")
    else:
        problems = site.get("problems") or []
        lines.append(f"Problem count from site_check.py: {len(problems)}")
        if problems:
            for item in problems:
                lines.append(f"- {item}")
        else:
            lines.append("site_check.py reported no problems.")
        missed = site.get("could_not_fetch") or []
        if missed:
            lines.append("")
            lines.append("Could not fetch:")
            for item in missed:
                lines.append(f"- {item}")
    lines += ["", "## Answer scores", ""]
    if not results:
        lines.append("No aeo/results.json. Drop an extension export in aeo/inbox and rerun, or add markdown under aeo/answers/<engine>/<id>.md.")
    else:
        summary = results.get("summary") or {}
        lines.append("Discovery summary from score_answers.py (branded prompts are already excluded by that script):")
        lines.append("")
        for key in ("answers", "brand_named", "own_site_cited", "named_first", "recommended_lists_filled"):
            if key in summary:
                lines.append(f"- {key}: {summary[key]}")
        lines.append("")
        lines.append("Mentioned is brand_named. Cited is own_site_cited. Recommended stays empty until a person fills each answer's recommended list and reruns the score script.")
        filled = summary.get("recommended_lists_filled")
        if filled:
            lines.append(f"Recommended lists filled: {filled}")
    lines += ["", "## Diff against the previous results file", ""]
    if not diff:
        lines.append("No aeo/results-diff.json.")
    else:
        lines.append(diff.get("note") or "")
        changes = diff.get("changes") or []
        if not changes:
            lines.append("No summary fields changed, or there was no previous file.")
        for row in changes:
            lines.append(f"- {row.get('field')}: {row.get('before')} -> {row.get('after')}")
    claude = shutil.which("claude")
    lines += [
        "",
        "## Claude CLI",
        "",
    ]
    if claude:
        lines.append(f"claude is on PATH at {claude}. A Claude-only run is one engine and directional only. It does not replace the extension panel for ChatGPT, Gemini, Perplexity, or Claude on the web.")
    else:
        lines.append("claude was not on PATH when this report was written. Collection stays on the Chrome extension. A Claude-only run, if you add one later, is one engine and directional only.")
    lines += [
        "",
        "## Cloudflare bot settings",
        "",
        "Do not change bot, WAF, or firewall settings from this report. site_check.py user-agent fetches are a smoke test, not proof of a block. Confirm in Cloudflare firewall events first.",
        "",
    ]
    dest = os.path.join(AEO, "report.md")
    with open(dest, "w", encoding="utf-8") as handle:
        handle.write("\n".join(lines))
    print(f"aeo: wrote {dest}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
