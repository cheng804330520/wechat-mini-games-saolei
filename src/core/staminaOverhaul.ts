/**
 * 猫猫藏哪啦 v1.0.5 — 爽玩版「通关退体力 + 30上限 + 零死胡同补体力」系统
 *
 * 行业最爽休闲益智体力模型（对标 Royal Match / Candy Crush）：
 * 1. 上限提升至 30 点，每 5 分钟自然恢复 +2 点（支持离线时间累计）；
 * 2. 开局消耗 2 体力，【只要通关胜利立刻全额返还 +2 体力】——状态好连玩 100 关一路爽到底，
 *    只有失误耗尽红心失败时才净扣体力，极大拉升留存与冲刺 1000 UV 的分享率！
 * 3. 未开通流量主期间绝不卡死：点体力「+」可「每日免费领 3 次(+10体力)」或「30金币换+10体力」；
 *    开通流量主填上 REWARDED_AD_UNIT_ID 后，一键无缝切回「看广告领 +12 体力」。
 */

declare const wx: any;

export const MAX_STAMINA = 30;
export const LEVEL_ENTRY_COST = 2;
export const REGEN_INTERVAL_MS = 5 * 60 * 1000; // 每 5 分钟恢复 2 点
export const REGEN_AMOUNT = 2;

export const DAILY_FREE_REFILL_LIMIT = 3;
export const DAILY_FREE_REFILL_AMOUNT = 10;
export const COIN_REFILL_COST = 30;
export const COIN_REFILL_AMOUNT = 10;
export const AD_REFILL_AMOUNT = 12;

const KEY_STAMINA_STATE = 'maomao_stamina_v2';

export interface StaminaState {
  current: number;
  lastRegenTs: number;
  freeRefillDate: string;
  freeRefillUsedToday: number;
}

function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function loadRaw(): StaminaState {
  const now = Date.now();
  try {
    const raw =
      typeof wx !== 'undefined' && typeof wx.getStorageSync === 'function'
        ? wx.getStorageSync(KEY_STAMINA_STATE)
        : typeof localStorage !== 'undefined'
        ? JSON.parse(localStorage.getItem(KEY_STAMINA_STATE) || 'null')
        : null;
    if (raw && typeof raw === 'object') {
      return {
        current: Math.max(0, Number(raw.current) || 0),
        lastRegenTs: Number(raw.lastRegenTs) || now,
        freeRefillDate: String(raw.freeRefillDate || ''),
        freeRefillUsedToday: Number(raw.freeRefillUsedToday) || 0,
      };
    }
  } catch {}
  return { current: MAX_STAMINA, lastRegenTs: now, freeRefillDate: todayStr(), freeRefillUsedToday: 0 };
}

function saveRaw(s: StaminaState): void {
  try {
    if (typeof wx !== 'undefined' && typeof wx.setStorageSync === 'function') {
      wx.setStorageSync(KEY_STAMINA_STATE, s);
      return;
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(KEY_STAMINA_STATE, JSON.stringify(s));
    }
  } catch {}
}

/** 同步自然恢复与跨天免费次数，返回最新状态 */
export function syncAndGetStamina(): StaminaState & { freeRefillLeft: number; nextRegenSec: number } {
  const st = loadRaw();
  const now = Date.now();
  const today = todayStr();

  if (st.freeRefillDate !== today) {
    st.freeRefillDate = today;
    st.freeRefillUsedToday = 0;
  }

  if (st.current < MAX_STAMINA) {
    const elapsed = now - st.lastRegenTs;
    if (elapsed >= REGEN_INTERVAL_MS) {
      const ticks = Math.floor(elapsed / REGEN_INTERVAL_MS);
      st.current = Math.min(MAX_STAMINA, st.current + ticks * REGEN_AMOUNT);
      st.lastRegenTs = st.current >= MAX_STAMINA ? now : st.lastRegenTs + ticks * REGEN_INTERVAL_MS;
    }
  } else {
    st.lastRegenTs = now;
  }

  saveRaw(st);
  const nextRegenSec =
    st.current >= MAX_STAMINA ? 0 : Math.max(1, Math.ceil((REGEN_INTERVAL_MS - (now - st.lastRegenTs)) / 1000));
  return {
    ...st,
    freeRefillLeft: Math.max(0, DAILY_FREE_REFILL_LIMIT - st.freeRefillUsedToday),
    nextRegenSec,
  };
}

/** 开始新关卡扣除 2 体力（返回 false 表示体力不足，应弹出补体力窗口） */
export function spendStaminaForLevel(): boolean {
  const st = syncAndGetStamina();
  if (st.current < LEVEL_ENTRY_COST) return false;
  if (st.current >= MAX_STAMINA) st.lastRegenTs = Date.now();
  st.current -= LEVEL_ENTRY_COST;
  saveRaw(st);
  return true;
}

/** 通关胜利时全额返还本局消耗的 2 体力（赢了零消耗，爽玩到底！） */
export function refundStaminaOnWin(): number {
  const st = syncAndGetStamina();
  st.current = Math.min(MAX_STAMINA, st.current + LEVEL_ENTRY_COST);
  saveRaw(st);
  return st.current;
}

/** 每日免费领 +10 体力（未开流量主期间零死胡同兜底） */
export function claimDailyFreeStamina(): { ok: boolean; current: number; left: number } {
  const st = syncAndGetStamina();
  if (st.freeRefillLeft <= 0) {
    return { ok: false, current: st.current, left: 0 };
  }
  st.freeRefillUsedToday += 1;
  st.current = Math.min(MAX_STAMINA, st.current + DAILY_FREE_REFILL_AMOUNT);
  saveRaw(st);
  return { ok: true, current: st.current, left: DAILY_FREE_REFILL_LIMIT - st.freeRefillUsedToday };
}

/** 直接增加体力（用于 30 金币购买、激励视频发放、或开发者测试一键回满） */
export function addStamina(amount: number, allowOvercap = false): number {
  const st = syncAndGetStamina();
  st.current = allowOvercap ? st.current + amount : Math.min(MAX_STAMINA, st.current + amount);
  saveRaw(st);
  return st.current;
}
