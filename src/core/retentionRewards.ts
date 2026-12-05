/**
 * 《猫猫藏哪啦》留存双引擎：连续 7 日签到 + 每日首胜奖励（纯本地日期驱动，H5 & 微信小游戏双端通用）
 * -----------------------------------------------------------------------------------------
 * 7 天累计白嫖 1,050 金币 + 2 提示（走 5/5 软上限溢出转 +30 🪙），让玩家每天上线都能稳定攒皮肤！
 */

export interface CheckinDayReward {
  day: number; // 1..7
  coins: number;
  hints: number;
  label: string;
}

export const CHECKIN_7DAY_REWARDS: CheckinDayReward[] = [
  { day: 1, coins: 50,  hints: 0, label: '50 金币' },
  { day: 2, coins: 80,  hints: 0, label: '80 金币' },
  { day: 3, coins: 100, hints: 1, label: '100 金币 + 1 提示' },
  { day: 4, coins: 120, hints: 0, label: '120 金币' },
  { day: 5, coins: 150, hints: 0, label: '150 金币' },
  { day: 6, coins: 200, hints: 0, label: '200 金币' },
  { day: 7, coins: 350, hints: 1, label: '350 金币 + 1 提示' },
];

export const DAILY_FIRST_WIN_COINS = 60;
export const DAILY_FIRST_WIN_AD_COINS = 120;

export interface RetentionSaveState {
  /** 上次签到的本地日期 YYYY-MM-DD */
  lastCheckinDate: string;
  /** 当前 7 日循环已签到天数 (0..7) */
  checkinDayCount: number;
  /** 上次领取每日首胜奖励的本地日期 YYYY-MM-DD */
  lastFirstWinDate: string;
}

export function getLocalDateKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultRetentionState(): RetentionSaveState {
  return {
    lastCheckinDate: '',
    checkinDayCount: 0,
    lastFirstWinDate: '',
  };
}

/** 今日是否可签到（用于首页「签到」按钮红点提醒 & 每日首次自动弹出） */
export function canCheckinToday(state: RetentionSaveState, today = getLocalDateKey()): boolean {
  return state.lastCheckinDate !== today;
}

/** 计算今天签到对应的第几天 (1..7) */
export function getNextCheckinDay(state: RetentionSaveState): number {
  return (state.checkinDayCount % 7) + 1;
}

/** 执行今日签到，返回更新后的状态与奖励明细 */
export function claimDailyCheckin(
  state: RetentionSaveState,
  today = getLocalDateKey()
): { claimed: boolean; reward: CheckinDayReward | null; nextState: RetentionSaveState } {
  if (!canCheckinToday(state, today)) {
    return { claimed: false, reward: null, nextState: state };
  }
  const day = getNextCheckinDay(state);
  const reward = CHECKIN_7DAY_REWARDS[day - 1];
  return {
    claimed: true,
    reward,
    nextState: {
      ...state,
      lastCheckinDate: today,
      checkinDayCount: day,
    },
  };
}

/** 今日是否尚未领取“每日首胜”奖励 */
export function isDailyFirstWinAvailable(state: RetentionSaveState, today = getLocalDateKey()): boolean {
  return state.lastFirstWinDate !== today;
}

/** 标记今日首胜已领 */
export function markDailyFirstWinClaimed(
  state: RetentionSaveState,
  today = getLocalDateKey()
): RetentionSaveState {
  return { ...state, lastFirstWinDate: today };
}
