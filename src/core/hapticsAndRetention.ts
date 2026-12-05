/**
 * 《猫猫藏哪啦》双端轻震动反馈 + 连胜退出挽留 + 色盲花纹辅助工具
 */

declare const wx: any;

const VIBRATION_STORAGE_KEY = 'maomao_vibration_enabled';

let vibrationEnabled = true;

export function initVibrationSetting(): boolean {
  try {
    const saved =
      typeof wx !== 'undefined' && typeof wx.getStorageSync === 'function'
        ? wx.getStorageSync(VIBRATION_STORAGE_KEY)
        : localStorage.getItem(VIBRATION_STORAGE_KEY);
    if (saved === false || saved === 'false' || saved === '0') {
      vibrationEnabled = false;
    } else {
      vibrationEnabled = true;
    }
  } catch {
    vibrationEnabled = true;
  }
  return vibrationEnabled;
}

export function isVibrationEnabled(): boolean {
  return vibrationEnabled;
}

export function setVibrationEnabled(enabled: boolean): void {
  vibrationEnabled = enabled;
  try {
    if (typeof wx !== 'undefined' && typeof wx.setStorageSync === 'function') {
      wx.setStorageSync(VIBRATION_STORAGE_KEY, enabled);
    } else {
      localStorage.setItem(VIBRATION_STORAGE_KEY, enabled ? '1' : '0');
    }
  } catch {
    // ignore storage errors
  }
}

/** 极轻触感：划 ×、点按钮 */
export function vibrateLight(): void {
  if (!vibrationEnabled) return;
  try {
    if (typeof wx !== 'undefined' && typeof wx.vibrateShort === 'function') {
      wx.vibrateShort({ type: 'light' });
    } else if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(12);
    }
  } catch {
    // ignore
  }
}

/** 清脆确认：翻出萌宠、过关庆祝 */
export function vibrateMedium(): void {
  if (!vibrationEnabled) return;
  try {
    if (typeof wx !== 'undefined' && typeof wx.vibrateShort === 'function') {
      wx.vibrateShort({ type: 'medium' });
    } else if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(24);
    }
  } catch {
    // ignore
  }
}

/**
 * 退出当前关卡时是否弹出“连胜挽留弹窗”
 */
export function shouldShowStreakExitGuard(currentStreak: number, hasProgressInLevel: boolean): boolean {
  return currentStreak >= 1 && hasProgressInLevel;
}

/**
 * 色盲/花纹辅助模式：为 10 种色块提供高辨识度角标符号（开启后显示在格子左上角微弱水印）
 */
export const COLORBLIND_SYMBOLS = ['●', '▲', '■', '★', '♦', '♥', '✚', '◆', '☀', '✿'];

export function getColorblindSymbol(regionId: number): string {
  return COLORBLIND_SYMBOLS[((regionId % COLORBLIND_SYMBOLS.length) + COLORBLIND_SYMBOLS.length) % COLORBLIND_SYMBOLS.length];
}
