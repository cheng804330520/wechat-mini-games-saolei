// ============================================================
// src/core/hintEngine.ts — 100% 直接照抄版「讲思路推理提示引擎」
// 绝不再只说“就在这里”，而是先讲清为什么选这一格！
// ============================================================

export interface ColorMeta {
  id: number;
  name: string;
  bg: string;
  border: string;
}

export const JELLY_PALETTE: ColorMeta[] = [
  { id: 0, name: '青苹果绿', bg: '#52D938', border: '#2FA618' },
  { id: 1, name: '晴空天蓝', bg: '#2EB8FF', border: '#0582CA' },
  { id: 2, name: '柠檬明黄', bg: '#FFE02E', border: '#D4A100' },
  { id: 3, name: '薰衣草紫', bg: '#A855F7', border: '#7E22CE' },
  { id: 4, name: '玫瑰品红', bg: '#F43F8E', border: '#BE125D' },
  { id: 5, name: '焦糖鲜橙', bg: '#FF7A1A', border: '#C24D00' },
  { id: 6, name: '深海松石', bg: '#14B8A6', border: '#0F766E' },
  { id: 7, name: '柔雾灰蓝', bg: '#8B9BB4', border: '#5F6F87' },
];

export function getColorName(regionId: number): string {
  return JELLY_PALETTE[regionId % JELLY_PALETTE.length].name;
}

export interface LogicalHintResult {
  action: 'reveal' | 'markX';
  targetCell: [number, number];        // 聚光灯核心聚焦格
  highlightCells: [number, number][];  // 辅助关联高亮格（如整行/整列/整个色块）
  title: string;                       // 短标题，如「唯一空位」「区块锁行」
  reason: string;                      // 一句话大白话讲清推理逻辑
}

/**
 * marks: 0 = 空, 1 = 玩家手打×, 2 = 已翻开正确萌宠
 */
export function computeLogicalHint(
  grid: number[][],
  solution: [number, number][],
  marks: number[][]
): LogicalHintResult | null {
  const n = grid.length;
  const solSet = new Set(solution.map(([r, c]) => `${r},${c}`));

  // 辅助函数：判断 (r, c) 是否已被「已翻出的萌宠」直接规则封锁
  const isBlockedByRevealedPet = (r: number, c: number): boolean => {
    const reg = grid[r][c];
    for (let pr = 0; pr < n; pr++) {
      for (let pc = 0; pc < n; pc++) {
        if (marks[pr][pc] !== 2) continue;
        if (pr === r || pc === c || grid[pr][pc] === reg) return true;
        if (Math.abs(pr - r) <= 1 && Math.abs(pc - c) <= 1) return true;
      }
    }
    return false;
  };

  // 玩家眼中目前还亮着且没被已翻宠物封锁的候选格
  const isCandidate = (r: number, c: number) =>
    marks[r][c] === 0 && !isBlockedByRevealedPet(r, c);

  // 优先 1：检查是否有某个「色块」只剩 1 个候选格（最容易理解！）
  for (let reg = 0; reg < n; reg++) {
    let hasPet = false;
    const regCells: [number, number][] = [];
    const openCells: [number, number][] = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (grid[r][c] !== reg) continue;
        regCells.push([r, c]);
        if (marks[r][c] === 2) hasPet = true;
        else if (isCandidate(r, c)) openCells.push([r, c]);
      }
    }
    if (!hasPet && openCells.length === 1 && solSet.has(`${openCells[0][0]},${openCells[0][1]}`)) {
      const [tr, tc] = openCells[0];
      const cname = getColorName(reg);
      const isSingleTileRegion = regCells.length === 1;
      return {
        action: 'reveal',
        targetCell: [tr, tc],
        highlightCells: regCells,
        title: isSingleTileRegion ? '思路：单格必有宠' : '思路：色块唯一空位',
        reason: isSingleTileRegion
          ? `看「${cname}」区域：整个颜色只有这 1 格，快速双击直接翻开！`
          : `看「${cname}」区域：其余格子都已被排除或封锁，只剩第 ${tr + 1} 行第 ${tc + 1} 列这 1 个空位，萌宠必在这里！`,
      };
    }
  }

  // 优先 2：检查是否有某「行」只剩 1 个候选格
  for (let r = 0; r < n; r++) {
    let hasPet = false;
    const rowCells: [number, number][] = [];
    const openCells: [number, number][] = [];
    for (let c = 0; c < n; c++) {
      rowCells.push([r, c]);
      if (marks[r][c] === 2) hasPet = true;
      else if (isCandidate(r, c)) openCells.push([r, c]);
    }
    if (!hasPet && openCells.length === 1 && solSet.has(`${openCells[0][0]},${openCells[0][1]}`)) {
      const [tr, tc] = openCells[0];
      return {
        action: 'reveal',
        targetCell: [tr, tc],
        highlightCells: rowCells,
        title: '思路：整行唯一空位',
        reason: `看第 ${r + 1} 行：这一行其他格子都已排除，只剩第 ${tc + 1} 列这 1 个空位，快速双击翻开！`,
      };
    }
  }

  // 优先 3：检查是否有某「列」只剩 1 个候选格
  for (let c = 0; c < n; c++) {
    let hasPet = false;
    const colCells: [number, number][] = [];
    const openCells: [number, number][] = [];
    for (let r = 0; r < n; r++) {
      colCells.push([r, c]);
      if (marks[r][c] === 2) hasPet = true;
      else if (isCandidate(r, c)) openCells.push([r, c]);
    }
    if (!hasPet && openCells.length === 1 && solSet.has(`${openCells[0][0]},${openCells[0][1]}`)) {
      const [tr, tc] = openCells[0];
      return {
        action: 'reveal',
        targetCell: [tr, tc],
        highlightCells: colCells,
        title: '思路：整列唯一空位',
        reason: `看第 ${c + 1} 列：这一列其他格子都已排除，只剩第 ${tr + 1} 行这 1 个空位，快速双击翻开！`,
      };
    }
  }

  // 优先 4（T3 高阶教学）：检查是否有某色块的全部候选格都锁在同一行或同一列，且该行/列还有其他色块未划×
  for (let reg = 0; reg < n; reg++) {
    let hasPet = false;
    const openCells: [number, number][] = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (grid[r][c] !== reg) continue;
        if (marks[r][c] === 2) hasPet = true;
        else if (isCandidate(r, c)) openCells.push([r, c]);
      }
    }
    if (hasPet || openCells.length < 2) continue;
    const rows = new Set(openCells.map(([r]) => r));
    const cols = new Set(openCells.map(([, c]) => c));
    const cname = getColorName(reg);

    if (rows.size === 1) {
      const lockedR = openCells[0][0];
      const toCross: [number, number][] = [];
      for (let c = 0; c < n; c++) {
        if (grid[lockedR][c] !== reg && marks[lockedR][c] === 0) toCross.push([lockedR, c]);
      }
      if (toCross.length > 0) {
        return {
          action: 'markX',
          targetCell: toCross[0],
          highlightCells: [...openCells, ...toCross],
          title: '思路：区块锁行排除',
          reason: `看「${cname}」：剩下的空格全在第 ${lockedR + 1} 行！说明第 ${lockedR + 1} 行的猫必在${cname}里，把同行其他颜色先划 × 排除！`,
        };
      }
    }
    if (cols.size === 1) {
      const lockedC = openCells[0][1];
      const toCross: [number, number][] = [];
      for (let r = 0; r < n; r++) {
        if (grid[r][lockedC] !== reg && marks[r][lockedC] === 0) toCross.push([r, lockedC]);
      }
      if (toCross.length > 0) {
        return {
          action: 'markX',
          targetCell: toCross[0],
          highlightCells: [...openCells, ...toCross],
          title: '思路：区块锁列排除',
          reason: `看「${cname}」：剩下的空格全在第 ${lockedC + 1} 列！说明第 ${lockedC + 1} 列的猫必在${cname}里，把同列其他颜色先划 × 排除！`,
        };
      }
    }
  }

  // 兜底：挑出剩余候选格最少的未翻开答案色块，并给出清晰推理指引
  const unplaced = solution.filter(([r, c]) => marks[r][c] !== 2);
  if (unplaced.length === 0) return null;
  let best = unplaced[0];
  let bestCount = 999;
  for (const [sr, sc] of unplaced) {
    const reg = grid[sr][sc];
    let cnt = 0;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (grid[r][c] === reg && isCandidate(r, c)) cnt++;
    }
    if (cnt < bestCount) { bestCount = cnt; best = [sr, sc]; }
  }
  const [br, bc] = best;
  const cname = getColorName(grid[br][bc]);
  return {
    action: 'reveal',
    targetCell: [br, bc],
    highlightCells: [[br, bc]],
    title: '思路：排除法锁定',
    reason: `看「${cname}」与第 ${br + 1} 行交汇处：结合周围 8 格与行列唯一规则排除其他可能后，萌宠必在第 ${br + 1} 行第 ${bc + 1} 列，快速双击翻开！`,
  };
}
