#!/usr/bin/env python3
"""Replace '(+300 币)' with '(+300金币)' across src/ safely."""
import os

TARGETS = [
    ("(+300 币)", "(+300金币)"),
    ("（+300 币）", "（+300金币）"),
    ("+300 币", "+300金币"),
]

def main():
    changed_files = []
    for root, _, files in os.walk("src"):
        for fn in files:
            if not fn.endswith((".ts", ".js", ".tsx", ".jsx")):
                continue
            path = os.path.join(root, fn)
            with open(path, "r", encoding="utf-8") as f:
                content = f.read()
            new_content = content
            for old, new in TARGETS:
                new_content = new_content.replace(old, new)
            if new_content != content:
                with open(path, "w", encoding="utf-8") as f:
                    f.write(new_content)
                changed_files.append(path)
                print(f"[PATCHED] {path}")
    if not changed_files:
        print("[INFO] No '(+300 币)' occurrences found under src/ (already updated or named differently).")
    else:
        print(f"[OK] Updated {len(changed_files)} file(s).")

if __name__ == "__main__":
    main()
