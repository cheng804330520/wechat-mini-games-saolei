#!/usr/bin/env python3
"""Compress logo_maomao.png to < 100 KB while preserving alpha transparency."""
import os
import shutil
import sys

def find_logo():
    candidates = [
        "assets/logo_maomao.png",
        "assets/ui/logo_maomao.png",
        "assets/images/logo_maomao.png",
        "static/logo_maomao.png",
    ]
    for c in candidates:
        if os.path.exists(c):
            return c
    for root, _, files in os.walk("."):
        if "node_modules" in root or ".git" in root:
            continue
        if "logo_maomao.png" in files:
            return os.path.join(root, "logo_maomao.png")
    return None

def main():
    try:
        from PIL import Image
    except ImportError:
        print("[ERROR] Pillow not installed. Run: pip install pillow")
        sys.exit(1)

    path = find_logo()
    if not path:
        print("[ERROR] logo_maomao.png not found in project.")
        sys.exit(1)

    before_kb = os.path.getsize(path) / 1024.0
    bak_path = path + ".bak"
    if not os.path.exists(bak_path):
        shutil.copy2(path, bak_path)

    img = Image.open(bak_path).convert("RGBA")
    w, h = img.size

    # Try progressive scale + 256-color FASTOCTREE quantization until < 98 KB
    scales = [1.0, 0.85, 0.75, 0.65, 0.55]
    best_kb = before_kb
    for scale in scales:
        nw, nh = max(1, int(w * scale)), max(1, int(h * scale))
        resized = img if scale == 1.0 else img.resize((nw, nh), Image.Resampling.LANCZOS)
        quant = resized.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG)
        quant.save(path, format="PNG", optimize=True)
        after_kb = os.path.getsize(path) / 1024.0
        best_kb = after_kb
        if after_kb < 98.0:
            print(f"[OK] {path}: {before_kb:.1f} KB -> {after_kb:.1f} KB (scale={scale}, {nw}x{nh})")
            return

    print(f"[WARN] {path}: {before_kb:.1f} KB -> {best_kb:.1f} KB (still >= 98 KB, check manually)")

if __name__ == "__main__":
    main()
