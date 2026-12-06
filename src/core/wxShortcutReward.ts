/**
 * 猫猫藏哪啦 v1.0.1 — 「添加桌面 / 我的小程序」500金币+1提示 奖励检测与发放模块
 *
 * 修复真机领不到奖的 3 个根因：
 * 1. 热启动漏监听：玩家添加后切回桌面再进游戏，微信走的是 wx.onShow(res) 而非冷启动！
 * 2. 场景值不全：补齐 1023(桌面) / 1104(下拉我的小程序) / 1103(发现-我的小程序) / 1089(下拉最近使用) / 1223(安卓桌面小游戏)。
 * 3. 主动查询兜底：调用 wx.checkIsAddedToMyMiniProgram 直接查询是否已添加至「我的小程序」，避免用户没杀进程重进就领不到！
 */

declare const wx: any;

export const SHORTCUT_REWARD_COINS = 500;
export const SHORTCUT_REWARD_HINTS = 1;

const STORAGE_KEY_CLAIMED = 'maomao_shortcut_reward_claimed_v1';
const STORAGE_KEY_ELIGIBLE = 'maomao_shortcut_reward_eligible_v1';

/** 微信官方文档中与「桌面 / 我的小程序」相关的全部有效场景值 */
const VALID_SHORTCUT_SCENES = new Set<number>([
  1023, // 安卓系统桌面图标
  1089, // 微信聊天主界面下拉，「最近使用」栏
  1103, // 发现栏小程序主入口，「我的小程序」列表
  1104, // 微信聊天主界面下拉，「我的小程序」栏
  1223, // 安卓桌面快捷方式进入小游戏
]);

export interface ShortcutRewardState {
  eligible: boolean; // 已满足条件，可立即领取
  claimed: boolean;  // 已领取完毕
}

function readBool(key: string): boolean {
  try {
    if (typeof wx !== 'undefined' && typeof wx.getStorageSync === 'function') {
      return Boolean(wx.getStorageSync(key));
    }
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(key) === '1';
    }
  } catch {}
  return false;
}

function writeBool(key: string, val: boolean): void {
  try {
    if (typeof wx !== 'undefined' && typeof wx.setStorageSync === 'function') {
      wx.setStorageSync(key, val ? 1 : 0);
      return;
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, val ? '1' : '0');
    }
  } catch {}
}

export function getShortcutRewardState(): ShortcutRewardState {
  const claimed = readBool(STORAGE_KEY_CLAIMED);
  const eligible = claimed ? true : readBool(STORAGE_KEY_ELIGIBLE);
  return { eligible, claimed };
}

function markEligible(onStateChange?: (s: ShortcutRewardState) => void): void {
  if (readBool(STORAGE_KEY_CLAIMED)) return;
  if (!readBool(STORAGE_KEY_ELIGIBLE)) {
    writeBool(STORAGE_KEY_ELIGIBLE, true);
    onStateChange?.(getShortcutRewardState());
  }
}

/**
 * 主动检测是否已满足「添加桌面 / 我的小程序」领奖条件
 * 在游戏启动时、wx.onShow 时、以及每次打开「添加桌面」弹窗时调用！
 */
export function checkShortcutEligibility(
  scene?: number,
  onStateChange?: (s: ShortcutRewardState) => void
): void {
  if (readBool(STORAGE_KEY_CLAIMED)) return;

  // 1) 场景值命中（冷启动或热切回）
  if (typeof scene === 'number' && VALID_SHORTCUT_SCENES.has(scene)) {
    markEligible(onStateChange);
    return;
  }

  // 2) 微信官方接口主动检测是否已添加到「我的小程序」（基础库 >= 2.30.3）
  if (typeof wx !== 'undefined' && typeof wx.checkIsAddedToMyMiniProgram === 'function') {
    try {
      wx.checkIsAddedToMyMiniProgram({
        success: (res: { added?: boolean }) => {
          if (res && res.added) {
            markEligible(onStateChange);
          }
        },
        fail: () => {},
      });
    } catch {}
  }
}

/**
 * 在小游戏入口初始化时调用一次：同时监听冷启动 + 热切回（wx.onShow）
 */
export function initShortcutRewardListener(
  onBecameEligible?: (s: ShortcutRewardState) => void
): void {
  if (typeof wx === 'undefined') return;

  try {
    if (typeof wx.getLaunchOptionsSync === 'function') {
      const launch = wx.getLaunchOptionsSync();
      checkShortcutEligibility(launch?.scene, onBecameEligible);
    }
    if (typeof wx.onShow === 'function') {
      wx.onShow((res: { scene?: number }) => {
        checkShortcutEligibility(res?.scene, onBecameEligible);
      });
    }
  } catch (err) {
    console.warn('[wxShortcutReward] init failed:', err);
  }
}

/**
 * 玩家点击「立即领取 500 金币 + 1 提示」时调用
 * @returns true 表示发放成功（调用方加 500 金币 + 1 提示）；false 表示未达标或已领过
 */
export function claimShortcutReward(): boolean {
  const state = getShortcutRewardState();
  if (state.claimed || !state.eligible) return false;
  writeBool(STORAGE_KEY_CLAIMED, true);
  return true;
}
