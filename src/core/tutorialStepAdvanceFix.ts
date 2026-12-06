/**
 * 《猫猫藏哪啦》教学滑动防卡死修复 + 5格「U」型连贯划屏轨迹生成器
 * -----------------------------------------------------------------
 * 彻底解决 2 个问题：
 *   1. 步骤 3 / 4 / 7 允许玩家自由选择「单击」或「滑动连划 ×」，
 *      无论通过哪种方式标完目标格（remaining === 0），立刻自动推进，绝不卡死在“还剩 0 格”！
 *      滑动途中若手指滑到非高亮暗区格，静默忽略且不中断拖动，绝不卡死！
 *   2. 第 1 关步骤 7 动态计算围绕预放萌宠的 5 格连贯「U」型路径，驱动白色手套小手
 *      一口气沿 5 格完整滑行示范。
 */

export interface GridPoint {
  r: number;
  c: number;
}

/**
 * 统一在「单击标 ×」和「滑动批量标 ×」两个回调末尾都调用此函数！
 * 只要当前步骤所有应标 × 的高亮目标格均已标上 ×，立即推进到下一步。
 */
export function shouldAutoAdvanceMarkStep(
  targetCells: GridPoint[],
  isCellCrossed: (r: number, c: number) => boolean
): boolean {
  if (targetCells.length === 0) return false;
  return targetCells.every((p) => isCellCrossed(p.r, p.c));
}

/**
 * 教学滑动判定器：
 * - 允许玩家在步骤 3、4、7 按住滑动标 ×；
 * - 滑动经过非目标暗区格时返回 'ignore_silent'（不标 ×、不弹窗、不中断拖动！）；
 * - 只有主动单击暗区格时才返回 'nudge' 抖动提醒。
 */
export function evaluateTutorialCellTouch(params: {
  r: number;
  c: number;
  isDragMove: boolean;
  allowedCells: GridPoint[];
}): 'allow' | 'ignore_silent' | 'nudge' {
  const { r, c, isDragMove, allowedCells } = params;
  if (allowedCells.length === 0) return 'allow';
  const hit = allowedCells.some((p) => p.r === r && p.c === c);
  if (hit) return 'allow';
  return isDragMove ? 'ignore_silent' : 'nudge';
}

/**
 * 计算围绕棋盘边缘预放萌宠的连贯「U」型（或「C」型）路径点序列。
 * 例如橘猫在 (0, 2)（第 1 行第 3 列），返回标准 5 格「U」型顺序：
 *   (0, 1) -> (1, 1) -> (1, 2) -> (1, 3) -> (0, 3)
 */
export function computeUPathAroundPet(
  petR: number,
  petC: number,
  boardSize: number
): GridPoint[] {
  // 顺时针列出周围 8 格坐标
  const ring: GridPoint[] = [
    { r: petR - 1, c: petC - 1 },
    { r: petR - 1, c: petC },
    { r: petR - 1, c: petC + 1 },
    { r: petR,     c: petC + 1 },
    { r: petR + 1, c: petC + 1 },
    { r: petR + 1, c: petC },
    { r: petR + 1, c: petC - 1 },
    { r: petR,     c: petC - 1 },
  ];

  // 找到第一个越界点，从它之后开始按逆时针/顺时针连续收集所有棋盘内邻格，保证相邻两步连续不断裂！
  const inBounds = (p: GridPoint) =>
    p.r >= 0 && p.r < boardSize && p.c >= 0 && p.c < boardSize;

  let breakIdx = ring.findIndex((p) => !inBounds(p));
  if (breakIdx === -1) {
    // 萌宠在内部（8 格全在盘内），直接返回完整闭合环
    return ring;
  }

  // 针对顶边萌宠（如 (0,2)），按从左到右「U」型走：(0,1) -> (1,1) -> (1,2) -> (1,3) -> (0,3)
  const ordered: GridPoint[] = [];
  for (let i = 1; i <= 8; i++) {
    const p = ring[(breakIdx - i + 8) % 8];
    if (inBounds(p)) ordered.push(p);
  }
  return ordered;
}
