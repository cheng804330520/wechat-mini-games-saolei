/**
 * Daily Challenge v1.5.0 Final Release Fixes (Drop-in Standard Module)
 * 1. Fixes double countdown text bug: renders ONE unified timer text inside the top pill.
 * 2. Disables BOTH "思路" (hint) and "查找" (find) in Daily Challenge for normal players,
 *    while allowing BOTH when hidden Developer Mode (工程模式) is enabled for debugging.
 * 3. Strictly compliant: NO ctx.roundRect(), NO Canvas Emoji, NO leading '/'.
 */

export interface TimerPillStyle {
  text: string;
  textColor: string;
  pulseScale: number;
}

/**
 * Compute single unified timer display for the top status pill.
 * IMPORTANT: Replace BOTH the normal timer text AND any extra daily-countdown text
 * with this single output so two timers NEVER overlap.
 */
export function getUnifiedTimerDisplay(opts: {
  isDailyChallenge: boolean;
  elapsedSec: number;
  dailyRemainingSec: number;
  nowMs?: number;
}): TimerPillStyle {
  const sec = opts.isDailyChallenge
    ? Math.max(0, Math.ceil(opts.dailyRemainingSec))
    : Math.max(0, Math.floor(opts.elapsedSec));

  const mm = String(Math.floor(sec / 60)).padStart(2, '0');
  const ss = String(sec % 60).padStart(2, '0');
  const text = `${mm}:${ss}`;

  if (opts.isDailyChallenge && sec <= 15) {
    const t = (opts.nowMs ?? Date.now()) / 220;
    const pulseScale = 1 + 0.06 * Math.abs(Math.sin(t));
    return {
      text,
      textColor: '#E53935',
      pulseScale,
    };
  }

  return {
    text,
    textColor: '#3B4252',
    pulseScale: 1,
  };
}

export interface DailyToolAccess {
  hintDisabled: boolean;
  findDisabled: boolean;
  autoClearDisabled: boolean;
  hintLabel: string;
  findLabel: string;
}

/**
 * Daily Challenge tool access control with Dev Mode (工程模式) override.
 * - Normal player in Daily Challenge: hint & find & autoClear are ALL disabled ("挑战禁用").
 * - Dev Mode ON in Daily Challenge: hint & find are ENABLED for debugging.
 * - Mainline levels: all enabled normally.
 */
export function getDailyToolAccess(
  isDailyChallenge: boolean,
  isDevModeEnabled: boolean
): DailyToolAccess {
  if (!isDailyChallenge) {
    return {
      hintDisabled: false,
      findDisabled: false,
      autoClearDisabled: false,
      hintLabel: '思路',
      findLabel: '查找',
    };
  }

  if (isDevModeEnabled) {
    return {
      hintDisabled: false,
      findDisabled: false,
      autoClearDisabled: true,
      hintLabel: '思路(调试)',
      findLabel: '查找(调试)',
    };
  }

  return {
    hintDisabled: true,
    findDisabled: true,
    autoClearDisabled: true,
    hintLabel: '挑战禁用',
    findLabel: '挑战禁用',
  };
}

/** Updated rule text for the 3rd info row in Daily Challenge Entry Modal. */
export const DAILY_ENTRY_RULE_TEXT = '免费不扣体力 · 禁用思路、查找与自动清格';
