/**
 * 猫猫藏哪啦 v1.0.1 — 7日无限轮回签到状态机（第1轮 -> 第2轮 -> 第3轮... 永不断档）
 *
 * 规则：
 * - 每轮 7 天，每天最多签到 1 次（按本地自然日 YYYY-MM-DD 判断，无需连续，断签不归零）。
 * - 第 7 天领完后，当天仍展示 7/7 已完成状态；
 * - 到了次日（自然日切换），自动开启下一轮（cycle + 1，claimedDays 归零为 0），循环领取！
 */

declare const wx: any;

export interface CheckInDayReward {
  day: number;        // 1..7
  coins: number;      // 金币数
  hints: number;      // 提示道具数
  label: string;      // 展示文案
}

export const CHECKIN_7DAY_REWARDS: CheckInDayReward[] = [
  { day: 1, coins: 50,  hints: 0, label: '50 金币' },
  { day: 2, coins: 80,  hints: 0, label: '80 金币' },
  { day: 3, coins: 120, hints: 0, label: '120 金币' },
  { day: 4, coins: 150, hints: 0, label: '150 金币' },
  { day: 5, coins: 0,   hints: 1, label: '1 提示' },
  { day: 6, coins: 250, hints: 0, label: '250 金币' },
  { day: 7, coins: 400, hints: 1, label: '400 金币 + 1 提示' },
];

export interface CheckInLoopState {
  cycle: number;              // 当前第几轮（从 1 开始无限递增）
  claimedDaysInCycle: number; // 本轮已签天数（0..7）
  lastClaimDate: string;      // 上次签到日期 'YYYY-MM-DD'
}

const STORAGE_KEY = 'maomao_checkin_loop_v2';

function getTodayStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function loadRawState(): CheckInLoopState {
  try {
    let raw: any = null;
    if (typeof wx !== 'undefined' && typeof wx.getStorageSync === 'function') {
      raw = wx.getStorageSync(STORAGE_KEY);
    } else if (typeof localStorage !== 'undefined') {
      const s = localStorage.getItem(STORAGE_KEY);
      raw = s ? JSON.parse(s) : null;
    }
    if (raw && typeof raw === 'object') {
      return {
        cycle: Math.max(1, Number(raw.cycle) || 1),
        claimedDaysInCycle: Math.max(0, Math.min(7, Number(raw.claimedDaysInCycle) || 0)),
        lastClaimDate: typeof raw.lastClaimDate === 'string' ? raw.lastClaimDate : '',
      };
    }
  } catch {}
  return { cycle: 1, claimedDaysInCycle: 0, lastClaimDate: '' };
}

function saveRawState(state: CheckInLoopState): void {
  try {
    if (typeof wx !== 'undefined' && typeof wx.setStorageSync === 'function') {
      wx.setStorageSync(STORAGE_KEY, state);
      return;
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch {}
}

/**
 * 获取当前最新签到状态（若上一轮已签满 7 天且已跨自然日，自动滚入下一轮！）
 */
export function getCheckInLoopStatus(): {
  state: CheckInLoopState;
  canClaimToday: boolean;
  nextReward: CheckInDayReward | null;
} {
  const state = loadRawState();
  const today = getTodayStr();

  // 核心轮回逻辑：上轮签满 7 天 + 已过零点进入新的一天 => 自动开启新一轮！
  if (state.claimedDaysInCycle >= 7 && state.lastClaimDate !== today) {
    state.cycle += 1;
    state.claimedDaysInCycle = 0;
    saveRawState(state);
  }

  const canClaimToday = state.lastClaimDate !== today && state.claimedDaysInCycle < 7;
  const nextReward = canClaimToday ? CHECKIN_7DAY_REWARDS[state.claimedDaysInCycle] : null;
  return { state, canClaimToday, nextReward };
}

/**
 * 执行今日签到，返回本次应发放的奖励（若今日已签则返回 null）
 */
export function claimTodayCheckIn(): {
  reward: CheckInDayReward;
  state: CheckInLoopState;
} | null {
  const { state, canClaimToday, nextReward } = getCheckInLoopStatus();
  if (!canClaimToday || !nextReward) return null;

  state.claimedDaysInCycle += 1;
  state.lastClaimDate = getTodayStr();
  saveRawState(state);
  return { reward: nextReward, state };
}
