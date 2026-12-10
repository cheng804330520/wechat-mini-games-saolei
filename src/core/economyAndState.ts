// ============================================================
// src/core/economyAndState.ts — 100% 直接照抄版「经济记账 & 宝箱 & 体力流转」
// 彻底解决：金币漏扣、体力超16、5关宝箱写死不发奖、领体力后退回旧关、重置刷币
// ============================================================

export const MAX_STAMINA = 16;
export const LEVEL_STAMINA_COST = 2;
export const CHEST_TARGET = 5;
export const DAILY_LOCK_STORAGE_KEY = 'maomao_daily_locks_v1'; // 独立存放，清除存档时不清空防刷币

export interface EconomyProfile {
  coins: number;
  stamina: number;
  hints: number;
  chestProgress: number;       // 0..4，通关+1，满5立即发奖并归0
  winStreak: number;           // 连续通关数，每3连胜送+2体力
  chargedLevelId: number | null; // 当前已扣过体力的关卡ID，避免退出重进重复扣费
  completedTutorialLevels: number[]; // 已完成引导的关卡，退出重进不再重复弹窗
}

/** 1. 单一金币记账函数（所有增减必须走这里） */
export function applyCoinDelta(profile: EconomyProfile, delta: number): number {
  profile.coins = Math.max(0, profile.coins + delta);
  return profile.coins;
}

/** 2. 单一体力记账函数（严格封顶 16，绝不出现 18/16） */
export function applyStaminaDelta(profile: EconomyProfile, delta: number): { changed: number; capped: boolean } {
  const before = profile.stamina;
  profile.stamina = Math.max(0, Math.min(MAX_STAMINA, profile.stamina + delta));
  return { changed: profile.stamina - before, capped: profile.stamina >= MAX_STAMINA };
}

/** 3. 开局扣体力：每关仅首次新开时扣1次，同关退出再进绝不重复扣 */
export function chargeStaminaIfNewRun(profile: EconomyProfile, levelId: number): boolean {
  if (profile.chargedLevelId === levelId) return true; // 断点续玩，不重复扣费
  if (profile.stamina < LEVEL_STAMINA_COST) return false;
  profile.stamina -= LEVEL_STAMINA_COST;
  profile.chargedLevelId = levelId;
  return true;
}

/** 4. 通关结算：真实推进 5 关宝箱（满5立刻发 🪙+30 & 💡+1 并归0）+ 3连胜送⚡+2 */
export function settleLevelVictory(profile: EconomyProfile): {
  baseCoins: number;
  chestCoins: number;
  chestOpened: boolean;
  chestDisplay: string; // e.g. "1/5" .. "5/5"
  isStreakBonus: boolean;
  streakBonusStamina: number;
} {
  profile.chargedLevelId = null; // 本关已结清
  const baseCoins = 5;
  applyCoinDelta(profile, baseCoins);

  // 3连胜回血（满体力时同样视为达成3连胜）
  profile.winStreak += 1;
  const isStreakBonus = profile.winStreak % 3 === 0;
  let streakBonusStamina = 0;
  if (isStreakBonus) {
    const res = applyStaminaDelta(profile, 2);
    streakBonusStamina = res.changed;
  }

  // 5关宝箱真实记账（严禁写死5/5！）
  profile.chestProgress += 1;
  let chestOpened = false;
  let chestCoins = 0;
  const displayCount = profile.chestProgress;
  if (profile.chestProgress >= CHEST_TARGET) {
    chestOpened = true;
    chestCoins = 30;
    applyCoinDelta(profile, chestCoins);
    profile.hints += 1;
    profile.chestProgress = 0; // 发完奖立刻归零，下一关从 1/5 重新累计
  }

  return {
    baseCoins,
    chestCoins,
    chestOpened,
    chestDisplay: `${displayCount}/${CHEST_TARGET}`,
    isStreakBonus,
    streakBonusStamina,
  };
}

/**
 * 5. 通关后点「下一关」体力不足 -> 领完体力后无缝自动进入下一关（严禁退回旧关未结算状态！）
 * 用法：
 *   let pendingNextLevel: number | null = null;
 *   点「下一关」时若 stamina < 2：设置 pendingNextLevel = nextLevelId，打开领体力弹窗；
 *   领体力广告回调成功后：先 applyStaminaDelta(profile, 6)，若 pendingNextLevel !== null，
 *   立刻关闭弹窗、清空 pendingNextLevel 并调用 startLevel(targetLevelId)！
 */
