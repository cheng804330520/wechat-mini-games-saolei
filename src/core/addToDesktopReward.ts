/**
 * 《猫猫藏哪啦》添加到桌面 / 我的小程序 引导领奖模块（微信小游戏原生场景值 + H5 预览兼容）
 * ---------------------------------------------------------------------------------
 * 微信官方有效入口场景值：
 *   - 1023 : 安卓手机系统桌面快捷方式进入
 *   - 1104 : 微信「我的小程序」进入
 *   - 1089 : 微信聊天主界面下拉「最近使用」进入
 */

declare const wx: any;

export const DESKTOP_REWARD_COINS = 100;
export const DESKTOP_REWARD_HINTS = 1;

const STORAGE_CLAIMED_KEY = 'maomao_desktop_reward_claimed';
const VALID_WX_SCENES = new Set([1023, 1104, 1089]);

export interface DesktopGuideStep {
  step: number;
  title: string;
  desc: string;
}

export const ADD_TO_DESKTOP_STEPS: DesktopGuideStep[] = [
  { step: 1, title: '第一步', desc: '点击屏幕右上角「···」菜单图标' },
  { step: 2, title: '第二步', desc: '选择「添加到我的小程序」或「添加到桌面」' },
  { step: 3, title: '第三步', desc: '从桌面或「我的小程序」重新进入游戏即可领奖！' },
];

export interface DesktopEntryStatus {
  isWeChat: boolean;
  /** 本次会话是否已通过有效桌面/小程序入口进入 */
  enteredFromDesktop: boolean;
  /** 是否已经领取过一次性奖励 */
  claimed: boolean;
  /** 当前弹窗是否可直接点击领取 */
  canClaimNow: boolean;
}

let enteredFromValidScene = false;

function readClaimed(): boolean {
  try {
    if (typeof wx !== 'undefined' && typeof wx.getStorageSync === 'function') {
      return wx.getStorageSync(STORAGE_CLAIMED_KEY) === '1';
    }
    return localStorage.getItem(STORAGE_CLAIMED_KEY) === '1';
  } catch {
    return false;
  }
}

function writeClaimed(): void {
  try {
    if (typeof wx !== 'undefined' && typeof wx.setStorageSync === 'function') {
      wx.setStorageSync(STORAGE_CLAIMED_KEY, '1');
    } else {
      localStorage.setItem(STORAGE_CLAIMED_KEY, '1');
    }
  } catch {
    // ignore
  }
}

/**
 * 在游戏启动入口调用一次，自动监听冷启动与热切回的场景值
 */
export function initAddToDesktopListener(onBecomeEligible?: () => void): void {
  if (typeof wx === 'undefined') return;
  try {
    if (typeof wx.getLaunchOptionsSync === 'function') {
      const opt = wx.getLaunchOptionsSync();
      if (opt && VALID_WX_SCENES.has(Number(opt.scene))) {
        enteredFromValidScene = true;
      }
    }
    if (typeof wx.onShow === 'function') {
      wx.onShow((res: any) => {
        if (res && VALID_WX_SCENES.has(Number(res.scene))) {
          const was = enteredFromValidScene;
          enteredFromValidScene = true;
          if (!was && !readClaimed() && onBecomeEligible) {
            onBecomeEligible();
          }
        }
      });
    }
  } catch {
    // ignore
  }
}

export function getDesktopEntryStatus(): DesktopEntryStatus {
  const isWeChat = typeof wx !== 'undefined' && typeof wx.getLaunchOptionsSync === 'function';
  const claimed = readClaimed();
  // H5 预览端允许直接体验领取；微信真机严格校验 scene 场景值
  const canClaimNow = !claimed && (!isWeChat || enteredFromValidScene);
  return {
    isWeChat,
    enteredFromDesktop: enteredFromValidScene,
    claimed,
    canClaimNow,
  };
}

/**
 * 执行领取「添加桌面」一次性奖励（调用方把 hints 走 grantHintsWithCap 5/5 溢出转金币）
 */
export function claimDesktopEntryReward(): {
  success: boolean;
  coins: number;
  hints: number;
} {
  const status = getDesktopEntryStatus();
  if (!status.canClaimNow) {
    return { success: false, coins: 0, hints: 0 };
  }
  writeClaimed();
  return {
    success: true,
    coins: DESKTOP_REWARD_COINS,
    hints: DESKTOP_REWARD_HINTS,
  };
}
