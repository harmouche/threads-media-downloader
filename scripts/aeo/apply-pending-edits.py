#!/usr/bin/env python3
"""Copy scripts/aeo/pending-edits onto the repo.

New AEO files were added directly. macOS blocked this agent from opening files
that were already in the repo, so those updates are staged here. Run once from
a terminal that can edit the project:

  python3 scripts/aeo/apply-pending-edits.py
"""
import os
import shutil
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SRC = os.path.join(os.path.dirname(__file__), "pending-edits")


def main():
    if not os.path.isdir(SRC):
        print("aeo: no pending-edits directory")
        return 1
    failed = 0
    for dirpath, _, files in os.walk(SRC):
        for name in files:
            src = os.path.join(dirpath, name)
            rel = os.path.relpath(src, SRC)
            dest = os.path.join(ROOT, rel)
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            try:
                shutil.copy2(src, dest)
            except OSError as err:
                failed += 1
                print(f"aeo: could not write {rel}: {err}")
                continue
            print(f"aeo: applied {rel}")
    if failed:
        print(f"aeo: {failed} file(s) not written. Run this from a terminal that can edit the repo.")
        return 1
    print("aeo: pending edits applied. You can remove scripts/aeo/pending-edits after you confirm the tree.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
