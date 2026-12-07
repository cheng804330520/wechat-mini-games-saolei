/**
 * 猫猫藏哪啦 v1.0.8 — 竞品同款「💡 思路（聚光灯讲局势 + 一键快速应用）」实时逻辑引擎
 *
 * 替代鸡肋的「撤回」按钮，底栏升级为黄金三键：
 *   [ 💡 思路（聚光灯讲局势 + 快速应用） ]  [ 🔍 查找（直接翻出1只猫） ]  [ 🌿 纹路 ]
 *
 * 工作流（100% 还原高评价竞品体验）：
 * 1. 玩家点击「💡 思路」，调用 analyzeSmartLogicHint(n, regions, cellStates, solution)；
 * 2. 棋盘铺上深色聚光灯遮罩 rgba(12, 16, 28, 0.62)，仅高亮返回结果中的 highlightCells；
 * 3. 棋盘上方弹出白色气泡提示条：展示 result.explanation（如「黄色区域占领了该行，将该行其他颜色方块排除」）；
 * 4. 屏幕底部弹出明黄色「快速应用」按钮：点击后自动把 result.actionCells 按 result.actionType 一键执行到棋盘上并关闭遮罩！
 */

export interface CellCoord {
  r: number;
  c: number;
}

export type HintActionType = 'mark_x' | 'place_cat' | 'clear_wrong_x';

export interface SmartLogicHintResult {
  tier: 1 | 2 | 3 | 4 | 5 | 6;
  /** 聚光灯需要保持明亮高亮的格子（其余棋盘格压暗） */
  highlightCells: CellCoord[];
  /** 点击「快速应用」时真正要操作的格子 */
  actionCells: CellCoord[];
  actionType: HintActionType;
  /** 顶部白色气泡展示的一句话中文解题思路 */
  explanation: string;
}

/** 8 色果冻块中文色名映射（请与项目实际色板顺序保持一致，如不同直接微调此数组顺序） */
export const DEFAULT_COLOR_NAMES: string[] = [
  '绿色', '蓝色', '黄色', '紫色', '粉色', '橙色', '青色', '灰蓝色',
];

function dedup(cells: CellCoord[]): CellCoord[] {
  const seen = new Set<string>();
  const out: CellCoord[] = [];
  for (const pt of cells) {
    const k = `${pt.r},${pt.c}`;
    if (!seen.has(k)) {
      seen.add(k);
      out.push(pt);
    }
  }
  return out;
}

/**
 * 实时分析当前棋盘局势，返回最清晰的一步人类逻辑推导
 * @param n 棋盘尺寸 (4..8)
 * @param regions n×n 区域编号矩阵
 * @param cellStates 当前棋盘状态：0=空, 1=已标×, 2=已找到猫
 * @param solution 正确答案坐标数组 [[r, c], ...]
 * @param colorNames 可选颜色名称数组（对应 regionId 0..n-1）
 */
export function analyzeSmartLogicHint(
  n: number,
  regions: number[][],
  cellStates: number[][],
  solution: number[][],
  colorNames: string[] = DEFAULT_COLOR_NAMES
): SmartLogicHintResult | null {
  const cname = (reg: number) => colorNames[reg % colorNames.length] || `第${reg + 1}号`;

  const regCells: CellCoord[][] = Array.from({ length: n }, () => []);
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      regCells[regions[r][c]].push({ r, c });
    }
  }

  // 0. 先检查玩家是不是不小心把真正的猫格误划成了 ×
  const wrongXs: CellCoord[] = [];
  for (const [sr, sc] of solution) {
    if (cellStates[sr][sc] === 1) wrongXs.push({ r: sr, c: sc });
  }
  if (wrongXs.length > 0) {
    return {
      tier: 1,
      highlightCells: wrongXs,
      actionCells: wrongXs,
      actionType: 'clear_wrong_x',
      explanation: '高亮格子里其实藏着萌宠，之前不小心划掉了，点「快速应用」帮你恢复！',
    };
  }

  // 1. T2: 检查已找到的猫，其同行/同列/同色块/周围8格是否还有未排除的空格
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (cellStates[r][c] !== 2) continue;
      const reg = regions[r][c];
      const toElim: CellCoord[] = [];
      for (let rr = 0; rr < n; rr++) {
        for (let cc = 0; cc < n; cc++) {
          if (rr === r && cc === c) continue;
          if (cellStates[rr][cc] !== 0) continue;
          if (rr === r || cc === c || regions[rr][cc] === reg || (Math.abs(rr - r) <= 1 && Math.abs(cc - c) <= 1)) {
            toElim.push({ r: rr, c: cc });
          }
        }
      }
      if (toElim.length > 0) {
        return {
          tier: 2,
          highlightCells: dedup([{ r, c }, ...toElim]),
          actionCells: toElim,
          actionType: 'mark_x',
          explanation: '已找到的萌宠所在行、列、色块及周围 8 格都不能再藏猫，可以直接全部排除！',
        };
      }
    }
  }

  // 2. T1: 唯一空位（某色块 / 某行 / 某列只剩 1 个空格）
  for (let reg = 0; reg < n; reg++) {
    if (regCells[reg].some((p) => cellStates[p.r][p.c] === 2)) continue;
    const cands = regCells[reg].filter((p) => cellStates[p.r][p.c] === 0);
    if (cands.length === 1) {
      return {
        tier: 1,
        highlightCells: regCells[reg],
        actionCells: cands,
        actionType: 'place_cat',
        explanation: `${cname(reg)}区域只剩最后 1 个空位，萌宠一定藏在这里！`,
      };
    }
  }
  for (let r = 0; r < n; r++) {
    let hasCat = false;
    const rowCells: CellCoord[] = [];
    const cands: CellCoord[] = [];
    for (let c = 0; c < n; c++) {
      rowCells.push({ r, c });
      if (cellStates[r][c] === 2) hasCat = true;
      else if (cellStates[r][c] === 0) cands.push({ r, c });
    }
    if (!hasCat && cands.length === 1) {
      return {
        tier: 1,
        highlightCells: rowCells,
        actionCells: cands,
        actionType: 'place_cat',
        explanation: `第 ${r + 1} 行只剩最后 1 个空位，萌宠一定藏在这里！`,
      };
    }
  }
  for (let c = 0; c < n; c++) {
    let hasCat = false;
    const colCells: CellCoord[] = [];
    const cands: CellCoord[] = [];
    for (let r = 0; r < n; r++) {
      colCells.push({ r, c });
      if (cellStates[r][c] === 2) hasCat = true;
      else if (cellStates[r][c] === 0) cands.push({ r, c });
    }
    if (!hasCat && cands.length === 1) {
      return {
        tier: 1,
        highlightCells: colCells,
        actionCells: cands,
        actionType: 'place_cat',
        explanation: `第 ${c + 1} 列只剩最后 1 个空位，萌宠一定藏在这里！`,
      };
    }
  }

  // 3. T3: 色区锁行 / 锁列（竞品截图同款！）
  for (let reg = 0; reg < n; reg++) {
    if (regCells[reg].some((p) => cellStates[p.r][p.c] === 2)) continue;
    const cands = regCells[reg].filter((p) => cellStates[p.r][p.c] === 0);
    if (cands.length < 2) continue;
    const rows = new Set(cands.map((p) => p.r));
    if (rows.size === 1) {
      const rr = cands[0].r;
      const toElim: CellCoord[] = [];
      const rowAll: CellCoord[] = [];
      for (let cc = 0; cc < n; cc++) {
        rowAll.push({ r: rr, c: cc });
        if (cellStates[rr][cc] === 0 && regions[rr][cc] !== reg) toElim.push({ r: rr, c: cc });
      }
      if (toElim.length > 0) {
        return {
          tier: 3,
          highlightCells: rowAll,
          actionCells: toElim,
          actionType: 'mark_x',
          explanation: `${cname(reg)}区域占领了第 ${rr + 1} 行，将该行其他颜色方块排除！`,
        };
      }
    }
    const cols = new Set(cands.map((p) => p.c));
    if (cols.size === 1) {
      const cc = cands[0].c;
      const toElim: CellCoord[] = [];
      const colAll: CellCoord[] = [];
      for (let rr = 0; rr < n; rr++) {
        colAll.push({ r: rr, c: cc });
        if (cellStates[rr][cc] === 0 && regions[rr][cc] !== reg) toElim.push({ r: rr, c: cc });
      }
      if (toElim.length > 0) {
        return {
          tier: 3,
          highlightCells: colAll,
          actionCells: toElim,
          actionType: 'mark_x',
          explanation: `${cname(reg)}区域占领了第 ${cc + 1} 列，将该列其他颜色方块排除！`,
        };
      }
    }
  }

  // 3b. T3 反向：某行/某列的所有空格都在同一色区里
  for (let r = 0; r < n; r++) {
    if (cellStates[r].some((v) => v === 2)) continue;
    const cands: CellCoord[] = [];
    for (let c = 0; c < n; c++) if (cellStates[r][c] === 0) cands.push({ r, c });
    const regs = new Set(cands.map((p) => regions[p.r][p.c]));
    if (regs.size === 1 && cands.length >= 2) {
      const rg = regions[cands[0].r][cands[0].c];
      const toElim = regCells[rg].filter((p) => p.r !== r && cellStates[p.r][p.c] === 0);
      if (toElim.length > 0) {
        return {
          tier: 3,
          highlightCells: dedup([...cands, ...toElim]),
          actionCells: toElim,
          actionType: 'mark_x',
          explanation: `第 ${r + 1} 行的空位全在${cname(rg)}区域内，可将${cname(rg)}区域其他行的格子排除！`,
        };
      }
    }
  }
  for (let c = 0; c < n; c++) {
    let hasCat = false;
    const cands: CellCoord[] = [];
    for (let r = 0; r < n; r++) {
      if (cellStates[r][c] === 2) hasCat = true;
      else if (cellStates[r][c] === 0) cands.push({ r, c });
    }
    if (hasCat) continue;
    const regs = new Set(cands.map((p) => regions[p.r][p.c]));
    if (regs.size === 1 && cands.length >= 2) {
      const rg = regions[cands[0].r][cands[0].c];
      const toElim = regCells[rg].filter((p) => p.c !== c && cellStates[p.r][p.c] === 0);
      if (toElim.length > 0) {
        return {
          tier: 3,
          highlightCells: dedup([...cands, ...toElim]),
          actionCells: toElim,
          actionType: 'mark_x',
          explanation: `第 ${c + 1} 列的空位全在${cname(rg)}区域内，可将${cname(rg)}区域其他列的格子排除！`,
        };
      }
    }
  }

  // 4. T4: 共享邻格排除
  for (let reg = 0; reg < n; reg++) {
    if (regCells[reg].some((p) => cellStates[p.r][p.c] === 2)) continue;
    const cands = regCells[reg].filter((p) => cellStates[p.r][p.c] === 0);
    if (cands.length < 2 || cands.length > 4) continue;
    const toElim: CellCoord[] = [];
    for (let rr = 0; rr < n; rr++) {
      for (let cc = 0; cc < n; cc++) {
        if (cellStates[rr][cc] !== 0) continue;
        if (cands.some((p) => p.r === rr && p.c === cc)) continue;
        const attacksAll = cands.every((p) => Math.abs(p.r - rr) <= 1 && Math.abs(p.c - cc) <= 1);
        if (attacksAll) toElim.push({ r: rr, c: cc });
      }
    }
    if (toElim.length > 0) {
      return {
        tier: 4,
        highlightCells: dedup([...cands, ...toElim]),
        actionCells: toElim,
        actionType: 'mark_x',
        explanation: `无论萌宠藏在${cname(reg)}区域的哪一格，都会与高亮邻格贴在一起，这些邻格一定没猫！`,
      };
    }
  }

  // 5. T5: 双色区子集锁定（2个色区挤在2行或2列）
  const activeRegs = Array.from({ length: n }, (_, i) => i).filter(
    (rg) => !regCells[rg].some((p) => cellStates[p.r][p.c] === 2)
  );
  for (let i = 0; i < activeRegs.length; i++) {
    for (let j = i + 1; j < activeRegs.length; j++) {
      const r1 = activeRegs[i], r2 = activeRegs[j];
      const c1 = regCells[r1].filter((p) => cellStates[p.r][p.c] === 0);
      const c2 = regCells[r2].filter((p) => cellStates[p.r][p.c] === 0);
      const unionRows = new Set([...c1.map((p) => p.r), ...c2.map((p) => p.r)]);
      if (unionRows.size === 2) {
        const toElim: CellCoord[] = [];
        const hl: CellCoord[] = [];
        unionRows.forEach((rr) => {
          for (let cc = 0; cc < n; cc++) {
            hl.push({ r: rr, c: cc });
            if (cellStates[rr][cc] === 0 && regions[rr][cc] !== r1 && regions[rr][cc] !== r2) {
              toElim.push({ r: rr, c: cc });
            }
          }
        });
        if (toElim.length > 0) {
          return {
            tier: 5,
            highlightCells: hl,
            actionCells: toElim,
            actionType: 'mark_x',
            explanation: `${cname(r1)}与${cname(r2)}两个区域只占用了这两行，这两行的其他色块都可以排除！`,
          };
        }
      }
      const unionCols = new Set([...c1.map((p) => p.c), ...c2.map((p) => p.c)]);
      if (unionCols.size === 2) {
        const toElim: CellCoord[] = [];
        const hl: CellCoord[] = [];
        unionCols.forEach((cc) => {
          for (let rr = 0; rr < n; rr++) {
            hl.push({ r: rr, c: cc });
            if (cellStates[rr][cc] === 0 && regions[rr][cc] !== r1 && regions[rr][cc] !== r2) {
              toElim.push({ r: rr, c: cc });
            }
          }
        });
        if (toElim.length > 0) {
          return {
            tier: 5,
            highlightCells: hl,
            actionCells: toElim,
            actionType: 'mark_x',
            explanation: `${cname(r1)}与${cname(r2)}两个区域只占用了这两列，这两列的其他色块都可以排除！`,
          };
        }
      }
    }
  }

  // 6. 兜底：若处于高阶 T6 局势，直接高亮 1 只未找到的猫
  const unfound = solution.find(([sr, sc]) => cellStates[sr][sc] !== 2);
  if (unfound) {
    const [sr, sc] = unfound;
    const rg = regions[sr][sc];
    return {
      tier: 6,
      highlightCells: regCells[rg],
      actionCells: [{ r: sr, c: sc }],
      actionType: 'place_cat',
      explanation: `当前进入高阶局势，帮你直接锁定${cname(rg)}区域的这只萌宠！`,
    };
  }
  return null;
}
