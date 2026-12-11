#!/usr/bin/env python3
"""H-1 helper: scans frontend/src for common accessibility problems and prints file:line for each.
Run from the repo root:  python3 design/accessibility/audit_a11y.py
It is a HEURISTIC list of places to check, not a replacement for Lighthouse or a keyboard test."""
import re
from pathlib import Path

TOKEN = re.compile(r"[\w:\-\[\]\./%]+")
PALETTE = r"(?:slate|gray|zinc|neutral|stone)"
LIGHT_BAD = re.compile(rf"^(?:placeholder:)?text-{PALETTE}-(?:300|400)$")       # fails 4.5:1 on white
DARK_BAD = re.compile(rf"^dark:(?:placeholder:)?text-{PALETTE}-(?:500|600|700|800|900)$")  # fails on slate-900
TINY = re.compile(r"^text-\[(?:8|9|10|11)px\]$")
BIG = ("min-h-[44px]", "min-h-11", "min-h-12", "h-11", "h-12", "py-3", "p-3", "min-h-[48px]")
SMALL = re.compile(r"^(?:p-1|p-1\.5|p-2|py-1|py-1\.5|py-2|h-5|h-6|h-7|h-8|h-9|w-5|w-6|w-7|w-8|w-9)$")
MOTION = re.compile(r"\b(?:flyTo|panTo|flyToBounds)\(|behavior:\s*['\"]smooth['\"]")

found = {k: [] for k in ("contrast", "tiny text", "touch target", "input label", "click on non-button", "motion")}

def add(kind, path, line, note):
    found[kind].append(f"{path}:{line}: {note}")

for path in sorted(Path("frontend/src").rglob("*.tsx")):
    text = path.read_text(encoding="utf-8", errors="ignore")
    lines = text.splitlines()
    for n, line in enumerate(lines, 1):
        for tok in TOKEN.findall(line):
            if LIGHT_BAD.match(tok):
                add("contrast", path, n, f"{tok} (light mode fails)")
            elif DARK_BAD.match(tok):
                add("contrast", path, n, f"{tok} (dark mode fails)")
            elif TINY.match(tok):
                add("tiny text", path, n, tok)
        if MOTION.search(line):
            add("motion", path, n, "animated scroll or map move: skip the animation when reduced motion is on")
        if re.search(r"<div\b[^>]*\bonClick=", line) or re.search(r"<span\b[^>]*\bonClick=", line):
            add("click on non-button", path, n, "use a <button>, or add role, tabIndex and key handling")
    # Per-element checks look at the 700 characters after the opening tag.
    for m in re.finditer(r"<(button|input)\b", text):
        line_no = text.count("\n", 0, m.start()) + 1
        chunk = text[m.start(): m.start() + 700]
        if m.group(1) == "button":
            cls = re.search(r"className=(?:\"([^\"]*)\"|\{`([^`]*)`\})", chunk)
            toks = TOKEN.findall((cls.group(1) or cls.group(2)) if cls else "")
            if toks and not any(b in toks for b in BIG) and any(SMALL.match(t) for t in toks):
                add("touch target", path, line_no, "button looks smaller than 44 x 44 px; enlarge the clickable area")
        else:
            tag = chunk.split("/>")[0]
            if "type=\"checkbox\"" in tag or "type=\"radio\"" in tag or "type=\"hidden\"" in tag:
                continue
            if not re.search(r"aria-label|aria-labelledby|\bid=", tag):
                add("input label", path, line_no, "input has no id, aria-label or aria-labelledby; give it a label")

total = sum(len(v) for v in found.values())
for kind, items in found.items():
    print(f"\n== {kind}: {len(items)}")
    for item in items:
        print("  " + item)
print(f"\nTotal places to check: {total}")