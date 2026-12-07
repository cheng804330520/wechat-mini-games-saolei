/**
 * 猫猫藏哪啦 v1.0.4 — 「⚡ 自动清格（连锁自动标×）」商业化特权管理器
 *
 * 设计目标：
 * 1. 默认关闭自动标 ×，保住原汁原味的推理难度与成就感（仅展示满盘炫酷爆破特效）；
 * 2. 将「自动标 ×」做成高转化核心激励广告位：看 1 次激励视频，畅享 3 局自动连锁清格！
 * 3. 在未开通微信流量主（REWARDED_AD_UNIT_ID 为空）期间，微信端严格合规不显示假广告，
 *    改为「50 金币开启 3 局」+ 每日免费体验 1 局，既消耗金币又培养玩家付费/看广告习惯。
 */

declare const wx: any;

export const AUTO_X_ROUNDS_PER_UNLOCK = 3;
export const AUTO_X_COIN_COST = 50;

const KEY_REMAINING_ROUNDS = 'maomao_autox_remaining_rounds_v1';
const KEY_FREE_TRIAL_DATE = 'maomao_autox_free_trial_date_v1';

function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function readVal(key: string): any {
  try {
    if (typeof wx !== 'undefined' && typeof wx.getStorageSync === 'function') {
      return wx.getStorageSync(key);
    }
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(key);
    }
  } catch {}
  return null;
}

function writeVal(key: string, val: any): void {
  try {
    if (typeof wx !== 'undefined' && typeof wx.setStorageSync === 'function') {
      wx.setStorageSync(key, val);
      return;
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, String(val));
    }
  } catch {}
}

export interface AutoXStatus {
  remainingRounds: number;     // 当前剩余生效局数（>0 表示本局自动标×已激活）
  canUseDailyFreeTrial: boolean; // 今日是否还可免费试用 1 局
  isActive: boolean;
}

export function getAutoXStatus(): AutoXStatus {
  const remaining = Math.max(0, Number(readVal(KEY_REMAINING_ROUNDS)) || 0);
  const lastTrial = String(readVal(KEY_FREE_TRIAL_DATE) || '');
  return {
    remainingRounds: remaining,
    canUseDailyFreeTrial: lastTrial !== todayStr(),
    isActive: remaining > 0,
  };
}

/** 领取每日免费试用 1 局（让新玩家尝鲜爽感，大幅提升后续广告转化率） */
export function activateDailyFreeTrial(): boolean {
  const st = getAutoXStatus();
  if (!st.canUseDailyFreeTrial) return false;
  writeVal(KEY_FREE_TRIAL_DATE, todayStr());
  writeVal(KEY_REMAINING_ROUNDS, st.remainingRounds + 1);
  return true;
}

/** 看完激励视频广告（或花 50 金币）后发放 3 局自动清格特权 */
export function grantAutoXRounds(rounds = AUTO_X_ROUNDS_PER_UNLOCK): number {
  const cur = getAutoXStatus().remainingRounds;
  const next = cur + rounds;
  writeVal(KEY_REMAINING_ROUNDS, next);
  return next;
}

/** 每局通关结算时扣减 1 局剩余次数（中途退出不扣减） */
export function consumeAutoXRoundOnWin(): number {
  const cur = getAutoXStatus().remainingRounds;
  if (cur <= 0) return 0;
  const next = cur - 1;
  writeVal(KEY_REMAINING_ROUNDS, next);
  return next;
}
