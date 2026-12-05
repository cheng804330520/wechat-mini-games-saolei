/**
 * 《猫猫藏哪啦》直白提示（直接帮翻 1 只萌宠）+ 提示库存软上限 5/5 溢出转金币
 * -------------------------------------------------------------------------
 * 彻底解决“高难关推理模板说不通”和“老玩家囤积 9+ 个提示吸干广告”两大痛点：
 *   1. 点击「提示」直接帮玩家定位并翻出 1 只正确萌宠，永不强行编造复杂逻辑理由！
 *   2. 提示库存软上限 = 5；超出部分自动按 1 提示 = 30 金币 折算发放，不吞奖励。
 */

export const HINT_STOCK_CAP = 5;
export const HINT_OVERFLOW_TO_COINS = 30;
export const NEW_PLAYER_INITIAL_HINTS = 1;

export interface HintGrantResult {
  newHints: number;
  addedHints: number;
  overflowHints: number;
  convertedCoins: number;
  toastText: string | null;
}

/**
 * 统一发放提示的入口（里程碑 / 系列集齐 / 签到 / 广告奖励均走此函数）
 */
export function grantHintsWithCap(currentHints: number, amount: number): HintGrantResult {
  const safeCur = Math.max(0, Math.floor(currentHints));
  const safeAmt = Math.max(0, Math.floor(amount));
  const room = Math.max(0, HINT_STOCK_CAP - safeCur);
  const addedHints = Math.min(safeAmt, room);
  const overflowHints = safeAmt - addedHints;
  const convertedCoins = overflowHints * HINT_OVERFLOW_TO_COINS;
  const newHints = safeCur + addedHints;

  let toastText: string | null = null;
  if (overflowHints > 0) {
    toastText =
      addedHints > 0
        ? `提示已满 ${HINT_STOCK_CAP}/${HINT_STOCK_CAP}，溢出 ${overflowHints} 个自动转为 +${convertedCoins}🪙`
        : `提示已满 ${HINT_STOCK_CAP}/${HINT_STOCK_CAP}，自动转为 +${convertedCoins}🪙`;
  }

  return {
    newHints,
    addedHints,
    overflowHints,
    convertedCoins,
    toastText,
  };
}

export interface DirectRevealHintResult {
  target: { r: number; c: number };
  /** 简短俏皮提示语（≤14字，绝不硬编复杂推导） */
  caption: string;
}

const CUTE_FALLBACK_CAPTIONS = [
  '喵~ 帮你揪出一只啦！',
  '藏在这儿被我发现啦！',
  '小爪子帮你翻开一只~',
];

/**
 * 为当前局面挑选 1 只未翻出的正确萌宠，直接给答案并翻开。
 * 优先挑“该色块/该行/该列只剩 1 个空格”的直观格并附 1 句超短大白话；
 * 复杂局面直接给答案 + 俏皮短语，零逻辑穿帮！
 */
export function pickDirectRevealHint(params: {
  size: number;
  regions: number[][];
  solution: { r: number; c: number }[];
  isPetRevealed: (r: number, c: number) => boolean;
  isAvailableEmpty: (r: number, c: number) => boolean;
}): DirectRevealHintResult | null {
  const { size, regions, solution, isPetRevealed, isAvailableEmpty } = params;
  const unrevealed = solution.filter((p) => !isPetRevealed(p.r, p.c));
  if (unrevealed.length === 0) return null;

  // 1) 优先找“所在色块只剩这 1 个可选空格”
  for (const p of unrevealed) {
    const reg = regions[p.r][p.c];
    let availInReg = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (regions[r][c] === reg && isAvailableEmpty(r, c)) availInReg++;
      }
    }
    if (availInReg <= 1) {
      return { target: p, caption: '这个色块只剩这 1 格啦！' };
    }
  }

  // 2) 其次找“所在行或列只剩这 1 个可选空格”
  for (const p of unrevealed) {
    let availRow = 0;
    let availCol = 0;
    for (let i = 0; i < size; i++) {
      if (isAvailableEmpty(p.r, i)) availRow++;
      if (isAvailableEmpty(i, p.c)) availCol++;
    }
    if (availRow <= 1) {
      return { target: p, caption: `第 ${p.r + 1} 行只剩这 1 格啦！` };
    }
    if (availCol <= 1) {
      return { target: p, caption: `第 ${p.c + 1} 列只剩这 1 格啦！` };
    }
  }

  // 3) 其余复杂多步局面：绝不编造说不通的推理，直接帮翻出 1 只 + 俏皮短语
  const pick = unrevealed[0];
  const caption = CUTE_FALLBACK_CAPTIONS[(pick.r + pick.c) % CUTE_FALLBACK_CAPTIONS.length];
  return { target: pick, caption };
}
