/**
 * 《猫猫藏哪啦》清脆连击音效 + 微信真机高响应震动反馈控制器
 * -----------------------------------------------------------------
 * 重点解决：
 *   1. 滑动批量划 × 时，每划过一格音高递增（1.0 -> 1.30），像捏泡泡纸/敲木琴一样极度解压！
 *   2. 微信小游戏真机在触摸同步栈内直接触发 wx.vibrateShort({ type: 'light' | 'medium' })，
 *      并加 35ms 节流防止连续滑屏卡顿马达。
 *   3. 注：iOS Safari / 微信内嵌 H5 网页因苹果系统限制不支持 navigator.vibrate，
 *      真机震动需在微信小游戏开发者工具/真机预览中体验。
 */

declare const wx: any;

let lastVibrateAt = 0;
let swipeComboCount = 0;
let lastSwipeAt = 0;

/**
 * 同步触发轻震动（滑动划 × / 单击按钮），带 35ms 节流防马达阻塞
 */
export function triggerCrispHaptic(
  type: 'light' | 'medium' | 'heavy',
  enabled: boolean
): void {
  if (!enabled) return;
  const now = Date.now();
  if (type === 'light' && now - lastVibrateAt < 35) return;
  lastVibrateAt = now;

  try {
    if (typeof wx !== 'undefined' && typeof wx.vibrateShort === 'function') {
      wx.vibrateShort({ type });
    } else if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(type === 'light' ? 12 : type === 'medium' ? 24 : 36);
    }
  } catch {
    // ignore unsupported environments
  }
}

/**
 * 计算滑动划 × 连击音高（1.00 ~ 1.32，450ms 无操作自动归零）
 * 传入 AudioBufferSourceNode.playbackRate 或 InnerAudioContext.playbackRate 即可。
 */
export function getNextSwipePitch(isDrag: boolean): number {
  const now = Date.now();
  if (!isDrag || now - lastSwipeAt > 450) {
    swipeComboCount = 0;
  } else {
    swipeComboCount = Math.min(swipeComboCount + 1, 12);
  }
  lastSwipeAt = now;
  const jitter = (Math.random() - 0.5) * 0.03;
  return Number((1.0 + swipeComboCount * 0.025 + jitter).toFixed(3));
}

export const CRISP_SFX_PATHS = {
  cross: 'assets/audio/sfx_cross_crisp.mp3',
  uncross: 'assets/audio/sfx_uncross_crisp.mp3',
  revealPop: 'assets/audio/sfx_reveal_pop_crisp.mp3',
  button: 'assets/audio/sfx_btn_crisp.mp3',
  coinFly: 'assets/audio/sfx_coin_fly_crisp.mp3',
} as const;
