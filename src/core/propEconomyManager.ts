/**
 * 猫猫藏哪啦 v1.0.9 (修正终版) — 双道具「2/2 槽位上限 + 解锁强引导试用 + 广告拉取无限次」经济管理器
 *
 * 精确规则：
 * 1. 道具槽位硬上限：💡 思路 最多存 2 次 (0/2 ~ 2/2)；🔍 查找 最多存 2 次 (0/2 ~ 2/2)；
 *    奖励发放超过 2 次直接溢出截断（防止玩家囤积道具不看广告）。
 * 2. 开局解锁各送 1 次 + 强引导立刻用掉看效果：
 *    - Lv 3 解锁「💡 思路」时送 1 次，强引导玩家立刻点一次并点「快速应用」感受聚光灯解题；
 *    - Lv 5 解锁「🔍 查找」时送 1 次，强引导玩家立刻点一次感受直接翻猫。
 * 3. 看广告次数不设上限：
 *    - 只要槽位为 0/2，点击即拉起激励视频（看完立刻生效 1 次），单局/每日想看几次都行，绝不限制广告拉取次数！
 *    - 微信未开流量主期 (REWARDED_AD_UNIT_ID === '') 走合规金币兜底（思路 30 币 / 查找 50 币，同样不限次）。
 */

declare const wx: any;

export const MAX_PROP_SLOT_CAP = 2; // 每个道具槽位硬上限：2 次（多了溢出）
export const UNLOCK_TRIAL_GRANT = 1; // 解锁引导时各送 1 次，引导强行用掉看效果

export const LOGIC_HINT_COIN_COST = 30;
export const FIND_CAT_COIN_COST = 50;

const KEY_PROP_INVENTORY = 'maomao_prop_inventory_cap2_v1';

export interface PropInventory {
  logicHints: number; // 0..2
  findCats: number;   // 0..2
  guidedLogicHintDone: boolean; // 是否已完成 Lv 3 思路强引导试用
  guidedFindCatDone: boolean;   // 是否已完成 Lv 5 查找强引导试用
}

function clampCap(v: number): number {
  return Math.max(0, Math.min(MAX_PROP_SLOT_CAP, Math.floor(v) || 0));
}

function loadInventory(): PropInventory {
  try {
    const raw =
      typeof wx !== 'undefined' && typeof wx.getStorageSync === 'function'
        ? wx.getStorageSync(KEY_PROP_INVENTORY)
        : typeof localStorage !== 'undefined'
        ? JSON.parse(localStorage.getItem(KEY_PROP_INVENTORY) || 'null')
        : null;
    if (raw && typeof raw === 'object') {
      return {
        logicHints: clampCap(raw.logicHints),
        findCats: clampCap(raw.findCats),
        guidedLogicHintDone: Boolean(raw.guidedLogicHintDone),
        guidedFindCatDone: Boolean(raw.guidedFindCatDone),
      };
    }
  } catch {}
  const init: PropInventory = {
    logicHints: 0,
    findCats: 0,
    guidedLogicHintDone: false,
    guidedFindCatDone: false,
  };
  saveInventory(init);
  return init;
}

function saveInventory(inv: PropInventory): void {
  try {
    if (typeof wx !== 'undefined' && typeof wx.setStorageSync === 'function') {
      wx.setStorageSync(KEY_PROP_INVENTORY, inv);
      return;
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(KEY_PROP_INVENTORY, JSON.stringify(inv));
    }
  } catch {}
}

export function getPropInventory(): PropInventory {
  return loadInventory();
}

/**
 * 发放道具奖励：每个槽位最多累计 2 次，超过 2 次直接溢出！
 * 返回实际入账数量和是否发生溢出（便于 UI 给出「思路已满 2/2」轻提示）
 */
export function grantPropsWithCap(delta: { logicHints?: number; findCats?: number }): {
  inventory: PropInventory;
  overflowedLogic: boolean;
  overflowedFind: boolean;
} {
  const inv = loadInventory();
  let overflowedLogic = false;
  let overflowedFind = false;

  if (delta.logicHints && delta.logicHints > 0) {
    const next = inv.logicHints + delta.logicHints;
    if (next > MAX_PROP_SLOT_CAP) overflowedLogic = true;
    inv.logicHints = clampCap(next);
  }
  if (delta.findCats && delta.findCats > 0) {
    const next = inv.findCats + delta.findCats;
    if (next > MAX_PROP_SLOT_CAP) overflowedFind = true;
    inv.findCats = clampCap(next);
  }

  saveInventory(inv);
  return { inventory: inv, overflowedLogic, overflowedFind };
}

/**
 * Lv 3 解锁「💡 思路」或 Lv 5 解锁「🔍 查找」进入关卡时调用：
 * 若尚未做过该工具的强引导试用，先发放 1 次免费存量，并返回 true 让 UI 启动强引导手势让玩家立刻点掉看效果！
 */
export function prepareGuidedUnlockTrial(tool: 'logic_hint' | 'find_cat'): boolean {
  const inv = loadInventory();
  if (tool === 'logic_hint' && !inv.guidedLogicHintDone) {
    inv.logicHints = clampCap(Math.max(inv.logicHints, UNLOCK_TRIAL_GRANT));
    saveInventory(inv);
    return true;
  }
  if (tool === 'find_cat' && !inv.guidedFindCatDone) {
    inv.findCats = clampCap(Math.max(inv.findCats, UNLOCK_TRIAL_GRANT));
    saveInventory(inv);
    return true;
  }
  return false;
}

export function markGuidedTrialDone(tool: 'logic_hint' | 'find_cat'): void {
  const inv = loadInventory();
  if (tool === 'logic_hint') inv.guidedLogicHintDone = true;
  if (tool === 'find_cat') inv.guidedFindCatDone = true;
  saveInventory(inv);
}

/** 消耗 1 次「💡 思路」存量；返回 false 表示已 0/2，应直接走无限次广告/金币拉取 */
export function consumeLogicHint(): boolean {
  const inv = loadInventory();
  if (inv.logicHints <= 0) return false;
  inv.logicHints -= 1;
  saveInventory(inv);
  return true;
}

/** 消耗 1 次「🔍 查找」存量；返回 false 表示已 0/2，应直接走无限次广告/金币拉取 */
export function consumeFindCat(): boolean {
  const inv = loadInventory();
  if (inv.findCats <= 0) return false;
  inv.findCats -= 1;
  saveInventory(inv);
  return true;
}

/** 7 日循环签到穿插奖励（与 2/2 槽位上限完美匹配，单次最多送 1~2 次） */
export const CHECKIN_7DAY_REWARDS_V2 = [
  { day: 1, coins: 50,  logicHints: 0, findCats: 0, label: '50 金币' },
  { day: 2, coins: 80,  logicHints: 1, findCats: 0, label: '80 金币 + 1 思路' },
  { day: 3, coins: 120, logicHints: 0, findCats: 0, label: '120 金币' },
  { day: 4, coins: 150, logicHints: 0, findCats: 1, label: '150 金币 + 1 查找' },
  { day: 5, coins: 100, logicHints: 1, findCats: 1, label: '100 金币 + 1 思路 + 1 查找' },
  { day: 6, coins: 250, logicHints: 0, findCats: 0, label: '250 金币' },
  { day: 7, coins: 400, logicHints: 1, findCats: 1, label: '400 金币 + 1 思路 + 1 查找' },
];

/** 每 5 关宝箱穿插奖励：单数宝箱送思路，双数宝箱送查找 */
export function getChestRewardForLevel(clearedLevel: number): {
  coins: number; logicHints: number; findCats: number; label: string;
} {
  const chestIndex = Math.max(1, Math.floor(clearedLevel / 5));
  if (chestIndex % 2 === 1) {
    return { coins: 30, logicHints: 1, findCats: 0, label: '30 金币 + 1 思路' };
  }
  return { coins: 30, logicHints: 0, findCats: 1, label: '30 金币 + 1 查找' };
}

/** 每连胜 3 关奖励 */
export const STREAK_3_REWARD = {
  coins: 20, logicHints: 1, findCats: 0, label: '+20 金币 + 1 思路',
};

/** 每日首胜奖励 */
export const DAILY_FIRST_WIN_REWARD = {
  coins: 60, logicHints: 0, findCats: 1, label: '+60 金币 + 1 查找',
};

/** 添加桌面 / 我的小程序奖励（各送 1 次刚好不溢出，另给 500 金币） */
export const SHORTCUT_REWARD_V2 = {
  coins: 500, logicHints: 1, findCats: 1, label: '+500 金币 + 1 思路 + 1 查找',
};
