/**
 * Dynamic 4-to-3 Bottom Toolbar & Daily-Once Assist Share Module (v1.5.0 Plan A)
 * - Fixed order (L -> R):
 *   4-button mode (mainline level >= 10 & not daily challenge & unused today):
 *     ['pattern', 'hint', 'find', 'assist']  ->  纹路 · 思路 · 查找 · 助力
 *   3-button mode (otherwise):
 *     ['pattern', 'hint', 'find']            ->  纹路 · 思路 · 查找
 * - Unified safeArea rects shared by Canvas drawing AND touch hit-testing.
 * - Compliant silent share (wx.shareAppMessage + wx.onShow >= 2.5s), zero inducing copy.
 * - Strictly compliant: NO ctx.roundRect(), NO Canvas Emoji, NO leading '/'.
 */

import { isPatternButtonVisible } from './preSubmitFixesV150';

export type DynamicToolbarId = 'pattern' | 'hint' | 'find' | 'assist';

export interface DynamicToolbarRect {
  id: DynamicToolbarId;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DynamicToolbarLayoutParams {
  screenW: number;
  screenH: number;
  safeAreaBottom: number; // px from bottom (screenH - safeArea.bottom; 0 on H5)
  level: number;
  isDailyChallenge: boolean;
  barHeight?: number;
  horizontalPadding?: number;
}

export const ASSIST_CONFIG = {
  UNLOCK_LEVEL: 10,
  MIN_RETURN_MS: 2500,
  STORAGE_KEY: 'maomao_v150_assist_used_date',
  BUTTON_LABEL: '助力',
  SHARE_TITLE_POOL: [
    '这关猫猫藏得太深了，快来帮我找一只！',
    '这盘棋卡住了，帮我看看猫猫藏哪啦？',
    '一起来找躲猫猫的小可爱，这关有点烧脑！',
  ],
};

export function getTodayKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getStorage(key: string): string {
  try {
    const g = globalThis as any;
    if (typeof g.wx !== 'undefined' && g.wx.getStorageSync) {
      return String(g.wx.getStorageSync(key) || '');
    }
    if (typeof localStorage !== 'undefined') {
      return String(localStorage.getItem(key) || '');
    }
  } catch {
    // ignore
  }
  return '';
}

function setStorage(key: string, val: string): void {
  try {
    const g = globalThis as any;
    if (typeof g.wx !== 'undefined' && g.wx.setStorageSync) {
      g.wx.setStorageSync(key, val);
    } else if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, val);
    }
  } catch {
    // ignore
  }
}

export function isAssistUsedToday(): boolean {
  return getStorage(ASSIST_CONFIG.STORAGE_KEY) === getTodayKey();
}

export function markAssistUsedToday(): void {
  setStorage(ASSIST_CONFIG.STORAGE_KEY, getTodayKey());
}

/**
 * Assist button is shown ONLY when:
 * 1) Not in Daily Challenge
 * 2) Mainline level >= 10
 * 3) Not yet used today (once per day per account)
 */
export function isAssistAvailableToday(level: number, isDailyChallenge: boolean): boolean {
  if (isDailyChallenge) return false;
  if (level < ASSIST_CONFIG.UNLOCK_LEVEL) return false;
  return !isAssistUsedToday();
}

export function computeDynamicToolbarLayout(
  params: DynamicToolbarLayoutParams
): DynamicToolbarRect[] {
  const {
    screenW,
    screenH,
    safeAreaBottom,
    level,
    isDailyChallenge,
    barHeight = 66,
    horizontalPadding = 14,
  } = params;

  const showPattern = isPatternButtonVisible(level, isDailyChallenge);
  const showAssist = isAssistAvailableToday(level, isDailyChallenge);
  const ids: DynamicToolbarId[] = [];
  if (showPattern) ids.push('pattern');
  ids.push('hint', 'find');
  if (showAssist) ids.push('assist');

  const gap = ids.length >= 4 ? 8 : 12;
  const safeOffset = Math.max(0, Math.min(safeAreaBottom, 44));
  const bottomMargin = 14 + safeOffset;
  const y = Math.round(screenH - bottomMargin - barHeight);

  const totalW = screenW - horizontalPadding * 2;
  const btnW = Math.floor((totalW - gap * (ids.length - 1)) / ids.length);
  const actualRowW = btnW * ids.length + gap * (ids.length - 1);
  const startX = Math.round((screenW - actualRowW) / 2);

  return ids.map((id, idx) => ({
    id,
    x: startX + idx * (btnW + gap),
    y,
    w: btnW,
    h: barHeight,
  }));
}

export function hitTestDynamicToolbar(
  touchX: number,
  touchY: number,
  rects: DynamicToolbarRect[]
): DynamicToolbarId | null {
  for (const r of rects) {
    if (touchX >= r.x && touchX <= r.x + r.w && touchY >= r.y && touchY <= r.y + r.h) {
      return r.id;
    }
  }
  return null;
}

/**
 * Compliant silent share trigger for daily-once Assist.
 * - WeChat Mini Game: calls wx.shareAppMessage and grants assist silently when user returns >= 2.5s.
 * - H5 preview (no wx): grants assist directly for testing.
 */
export function triggerAssistShare(opts: {
  shareImageUrl?: string;
  query?: string;
  onSuccess: () => void;
}): void {
  const g = globalThis as any;
  const title =
    ASSIST_CONFIG.SHARE_TITLE_POOL[
      Math.floor(Math.random() * ASSIST_CONFIG.SHARE_TITLE_POOL.length)
    ];

  if (typeof g.wx !== 'undefined' && typeof g.wx.shareAppMessage === 'function') {
    const startAt = Date.now();
    let handled = false;

    const handleShow = () => {
      if (handled) return;
      handled = true;
      if (typeof g.wx.offShow === 'function') {
        g.wx.offShow(handleShow);
      }
      if (Date.now() - startAt >= ASSIST_CONFIG.MIN_RETURN_MS) {
        markAssistUsedToday();
        opts.onSuccess();
      }
    };

    if (typeof g.wx.onShow === 'function') {
      g.wx.onShow(handleShow);
    }

    g.wx.shareAppMessage({
      title,
      imageUrl: opts.shareImageUrl || '',
      query: opts.query || 'from=assist',
    });
    return;
  }

  // H5 preview fallback
  markAssistUsedToday();
  opts.onSuccess();
}

/**
 * Pure Canvas 2D vector share badge icon (zero Emoji, zero ctx.roundRect).
 * Draws a crisp coral-red circular badge with 3 connected white nodes.
 */
export function drawShareBadgeIcon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius = 10
): void {
  ctx.save();

  // Circle badge background
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#F25C4D';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  // 3-node share glyph inside
  const rNode = Math.max(1.6, radius * 0.19);
  const lx = cx - radius * 0.34;
  const ly = cy;
  const rtx = cx + radius * 0.28;
  const rty = cy - radius * 0.34;
  const rbx = cx + radius * 0.28;
  const rby = cy + radius * 0.34;

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(1.3, radius * 0.14);
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.lineTo(rtx, rty);
  ctx.moveTo(lx, ly);
  ctx.lineTo(rbx, rby);
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  for (const [nx, ny] of [
    [lx, ly],
    [rtx, rty],
    [rbx, rby],
  ]) {
    ctx.beginPath();
    ctx.arc(nx, ny, rNode, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
