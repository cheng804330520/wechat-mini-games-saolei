#!/usr/bin/env python3
"""
Reflow src/data/levels_1000.json into v3.1.0 Sawtooth Wave (3 ascending + 1 breather).
- Zero changes to regions / solution (1000/1000 unique solution verified).
- No new main-line mechanics (mechanic = null).
- Fixes inverted difficulty labels.
"""
import json
import os
import shutil
import sys

LEVELS_PATH = "src/data/levels_1000.json"
BACKUP_PATH = "src/data/levels_1000.v3.0.0.bak.json"

def count_solutions(size, regions, limit=2):
    used_col = [False] * size
    used_reg = [False] * size
    prev_col = [-10] * size
    sols = 0

    def dfs(r):
        nonlocal sols
        if r == size:
            sols += 1
            return
        row_regs = regions[r]
        for c in range(size):
            if used_col[c]:
                continue
            if r > 0 and abs(c - prev_col[r - 1]) <= 1:
                continue
            reg = row_regs[c]
            if used_reg[reg]:
                continue
            used_col[c] = True
            used_reg[reg] = True
            prev_col[r] = c
            dfs(r + 1)
            used_col[c] = False
            used_reg[reg] = False
            if sols >= limit:
                return

    dfs(0)
    return sols

def compute_guess_depth(size, regions):
    # Basic constraint propagation + minimum-branching DFS for guess depth
    reg_cells = [[] for _ in range(size)]
    for r in range(size):
        for c in range(size):
            reg_cells[regions[r][c]].append((r, c))

    def propagate(cands):
        # cands: list of set of cols per row
        changed = True
        placed = {}
        while changed:
            changed = False
            # 1. Single candidate in row
            for r in range(size):
                if r in placed:
                    continue
                if len(cands[r]) == 0:
                    return None, None
                if len(cands[r]) == 1:
                    c = next(iter(cands[r]))
                    placed[r] = c
                    reg = regions[r][c]
                    changed = True
                    for rr in range(size):
                        if rr == r:
                            continue
                        if c in cands[rr]:
                            cands[rr].discard(c)
                        if abs(rr - r) == 1:
                            cands[rr].discard(c - 1)
                            cands[rr].discard(c + 1)
                    for rr, cc in reg_cells[reg]:
                        if rr != r and cc in cands[rr]:
                            cands[rr].discard(cc)
            # 2. Single candidate in region
            for reg in range(size):
                avail = [(r, c) for (r, c) in reg_cells[reg] if c in cands[r]]
                if not avail:
                    return None, None
                if len(avail) == 1:
                    r, c = avail[0]
                    if r not in placed:
                        cands[r] = {c}
                        changed = True
        return cands, placed

    def solve(cands, depth):
        cands, placed = propagate([set(s) for s in cands])
        if cands is None:
            return None
        if len(placed) == size:
            return depth
        # Pick unplaced row with fewest candidates
        unplaced = [r for r in range(size) if r not in placed]
        r_pick = min(unplaced, key=lambda r: len(cands[r]))
        best = None
        for c in sorted(cands[r_pick]):
            nxt = [set(s) for s in cands]
            nxt[r_pick] = {c}
            res = solve(nxt, depth + 1)
            if res is not None:
                if best is None or res < best:
                    best = res
        return best

    init = [set(range(size)) for _ in range(size)]
    d = solve(init, 0)
    return d if d is not None else 0

def get_label(size, depth):
    if depth == 0 and size <= 5:
        return "轻松"
    if depth == 0 and size >= 6:
        return "放松"
    if depth == 1 and size <= 7:
        return "标准"
    if depth == 1 and size >= 8:
        return "挑战"
    if depth == 2 and size <= 7:
        return "进阶"
    if depth == 2 and size >= 8:
        return "大师"
    if depth in (3, 4):
        return "宗师"
    return "传说"

def sawtooth_arrange(items):
    """Arrange items in 3 ascending + 1 breather (easiest remaining) pattern."""
    sorted_items = sorted(items, key=lambda x: (x["_score"], x["_oldLevel"]))
    n = len(sorted_items)
    breather_count = n // 4
    breathers = sorted_items[:breather_count]
    climbers = sorted_items[breather_count:]

    out = []
    ci = 0
    bi = 0
    while ci < len(climbers) or bi < len(breathers):
        for _ in range(3):
            if ci < len(climbers):
                out.append(climbers[ci])
                ci += 1
        if bi < len(breathers):
            out.append(breathers[bi])
            bi += 1
    return out

def main():
    if not os.path.exists(LEVELS_PATH):
        print(f"[ERROR] {LEVELS_PATH} not found.")
        sys.exit(1)

    if not os.path.exists(BACKUP_PATH):
        shutil.copy2(LEVELS_PATH, BACKUP_PATH)
        print(f"[OK] Backed up original levels to {BACKUP_PATH}")

    with open(LEVELS_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    levels = data["levels"] if isinstance(data, dict) and "levels" in data else data
    print(f"[INFO] Loaded {len(levels)} levels. Running unique-solution & depth analysis...")

    unique_ok = 0
    for idx, lv in enumerate(levels):
        size = lv.get("size") or len(lv["regions"])
        sols = count_solutions(size, lv["regions"], limit=2)
        if sols == 1:
            unique_ok += 1
        depth = compute_guess_depth(size, lv["regions"])
        lv["_oldLevel"] = lv.get("level", idx + 1)
        lv["_size"] = size
        lv["_depth"] = depth
        lv["_score"] = depth * 10 + (size - 4) * 8

    print(f"[CHECK] Unique solutions: {unique_ok} / {len(levels)}")
    if unique_ok != len(levels):
        print("[ERROR] Non-unique level detected! Aborting.")
        sys.exit(1)

    # Keep 1..15 (4x4 and 5x5) untouched in order
    early = [lv for lv in levels if lv["_size"] <= 5]
    early.sort(key=lambda x: (x["_size"], x["_oldLevel"]))

    s6 = sawtooth_arrange([lv for lv in levels if lv["_size"] == 6])
    s7 = sawtooth_arrange([lv for lv in levels if lv["_size"] == 7])
    s8 = sawtooth_arrange([lv for lv in levels if lv["_size"] == 8])

    # Smooth 12-level transition bands between 6->7 and 7->8
    def interleave_tail_head(a, b, pairs=6):
        if len(a) < pairs or len(b) < pairs:
            return a + b
        a_main, a_tail = a[:-pairs], a[-pairs:]
        b_head, b_main = b[:pairs], b[pairs:]
        mid = []
        for x, y in zip(a_tail, b_head):
            mid.append(x)
            mid.append(y)
        return a_main + mid + b_main

    merged_67 = interleave_tail_head(s6, s7, pairs=6)
    merged_all = early + interleave_tail_head(merged_67, s8, pairs=8)

    # Write back fields cleanly
    size_switches = 0
    prev_size = None
    label_counts = {}
    for i, lv in enumerate(merged_all):
        new_num = i + 1
        sz = lv["_size"]
        dp = lv["_depth"]
        if prev_size is not None and sz != prev_size:
            size_switches += 1
        prev_size = sz

        lbl = get_label(sz, dp)
        label_counts[lbl] = label_counts.get(lbl, 0) + 1

        lv["level"] = new_num
        lv["difficulty"] = lbl
        lv["mechanic"] = None
        for k in ("_oldLevel", "_size", "_depth", "_score"):
            lv.pop(k, None)

    if isinstance(data, dict):
        data["version"] = "3.1.0"
        data["levels"] = merged_all
        out_obj = data
    else:
        out_obj = merged_all

    with open(LEVELS_PATH, "w", encoding="utf-8") as f:
        json.dump(out_obj, f, ensure_ascii=False, separators=(",", ":"))

    print(f"[OK] Reflowed {len(merged_all)} levels -> version 3.1.0")
    print(f"[CHECK] Adjacent size switches: {size_switches} (was 465)")
    print(f"[CHECK] Label distribution: {label_counts}")

if __name__ == "__main__":
    main()
