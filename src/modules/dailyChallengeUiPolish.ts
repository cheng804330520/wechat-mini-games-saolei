/**
 * Daily Challenge Entry Modal — 3D Frosted Rounded Drop-in Renderer (v1.5.0)
 * Strictly compliant: NO ctx.roundRect(), NO Canvas Emoji, NO leading '/'.
 */

import { DAILY_ENTRY_RULE_TEXT } from './dailyChallengeFixesV150';

export const DAILY_SETTLEMENT_DOUBLE_BTN_TEXT = '看视频双倍领取 (+300金币)';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DailyEntryModalRects {
  card: Rect;
  closeBtn: Rect;
  startBtn: Rect;
}

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function drawDailyChallengeEntryModal(
  ctx: CanvasRenderingContext2D,
  screenW: number,
  screenH: number
): DailyEntryModalRects {
  ctx.save();

  // Dim backdrop
  ctx.fillStyle = 'rgba(20, 26, 36, 0.48)';
  ctx.fillRect(0, 0, screenW, screenH);

  // Card dimensions (compact, centered, zero blue rectangular border)
  const cardW = Math.min(336, Math.round(screenW * 0.88));
  const cardH = 336;
  const cardX = Math.round((screenW - cardW) / 2);
  const cardY = Math.round((screenH - cardH) / 2);

  // Soft drop shadow + rounded white card
  ctx.save();
  ctx.shadowColor = 'rgba(42, 34, 62, 0.22)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  traceRoundedRect(ctx, cardX, cardY, cardW, cardH, 22);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  // Subtle warm inner border
  traceRoundedRect(ctx, cardX, cardY, cardW, cardH, 22);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(230, 220, 245, 0.9)';
  ctx.stroke();

  // Close button (top-right, generous 36x36 hit area)
  const closeSize = 36;
  const closeBtn: Rect = {
    x: cardX + cardW - closeSize - 10,
    y: cardY + 10,
    w: closeSize,
    h: closeSize,
  };
  const cx = closeBtn.x + closeBtn.w / 2;
  const cy = closeBtn.y + closeBtn.h / 2;
  ctx.strokeStyle = '#8B8499';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 6, cy - 6);
  ctx.lineTo(cx + 6, cy + 6);
  ctx.moveTo(cx + 6, cy - 6);
  ctx.lineTo(cx - 6, cy + 6);
  ctx.stroke();

  // Purple jelly title pill
  const pillW = Math.min(224, cardW - 64);
  const pillH = 38;
  const pillX = Math.round(cardX + (cardW - pillW) / 2);
  const pillY = cardY + 24;
  const titleGrad = ctx.createLinearGradient(pillX, pillY, pillX, pillY + pillH);
  titleGrad.addColorStop(0, '#9B5CFF');
  titleGrad.addColorStop(1, '#7B3FE4');
  traceRoundedRect(ctx, pillX, pillY, pillW, pillH, pillH / 2);
  ctx.fillStyle = titleGrad;
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('每日挑战 · 全服同题', pillX + pillW / 2, pillY + pillH / 2 + 1);

  // 3 warm-tinted info pills
  const rows: Array<{
    tag: string;
    text: string;
    highlight?: string;
    suffix?: string;
  }> = [
    { tag: '限时挑战', text: '60秒倒计时 · 7×7～8×8硬核棋盘' },
    { tag: '高额奖励', text: '通关 ', highlight: '+150金币', suffix: '（双倍+300金币）' },
    { tag: '挑战规则', text: DAILY_ENTRY_RULE_TEXT },
  ];

  const rowX = cardX + 18;
  const rowW = cardW - 36;
  const rowH = 44;
  const rowGap = 10;
  let curY = pillY + pillH + 20;

  for (const row of rows) {
    traceRoundedRect(ctx, rowX, curY, rowW, rowH, 12);
    ctx.fillStyle = '#FFF7F0';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(240, 198, 165, 0.55)';
    ctx.stroke();

    const midY = curY + rowH / 2 + 0.5;
    // Left tag pill
    const tagW = 64;
    const tagH = 24;
    traceRoundedRect(ctx, rowX + 10, curY + (rowH - tagH) / 2, tagW, tagH, 8);
    ctx.fillStyle = '#FFE5CE';
    ctx.fill();

    ctx.fillStyle = '#8C4A1C';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(row.tag, rowX + 10 + tagW / 2, midY);

    // Right description text
    const textX = rowX + 10 + tagW + 10;
    ctx.textAlign = 'left';
    if (row.highlight) {
      ctx.font = '12.5px sans-serif';
      ctx.fillStyle = '#5A3E2B';
      ctx.fillText(row.text, textX, midY);
      const w1 = ctx.measureText(row.text).width;

      ctx.font = 'bold 13px sans-serif';
      ctx.fillStyle = '#D95D24';
      ctx.fillText(row.highlight, textX + w1, midY);
      const w2 = ctx.measureText(row.highlight).width;

      if (row.suffix) {
        ctx.font = '12px sans-serif';
        ctx.fillStyle = '#7A5B47';
        ctx.fillText(row.suffix, textX + w1 + w2, midY);
      }
    } else {
      ctx.font = '12.5px sans-serif';
      ctx.fillStyle = '#5A3E2B';
      ctx.fillText(row.text, textX, midY);
    }

    curY += rowH + rowGap;
  }

  // 3D purple jelly start button
  const btnW = cardW - 44;
  const btnH = 48;
  const btnX = Math.round(cardX + (cardW - btnW) / 2);
  const btnY = cardY + cardH - btnH - 22;
  const startBtn: Rect = { x: btnX, y: btnY, w: btnW, h: btnH };

  // Bottom 3D lip
  traceRoundedRect(ctx, btnX, btnY + 4, btnW, btnH, btnH / 2);
  ctx.fillStyle = '#6228C8';
  ctx.fill();

  // Main button surface
  const btnGrad = ctx.createLinearGradient(btnX, btnY, btnX, btnY + btnH);
  btnGrad.addColorStop(0, '#A56BFF');
  btnGrad.addColorStop(1, '#7E3FF2');
  traceRoundedRect(ctx, btnX, btnY, btnW, btnH, btnH / 2);
  ctx.fillStyle = btnGrad;
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('立即开始挑战', btnX + btnW / 2, btnY + btnH / 2 + 1);

  ctx.restore();
  return {
    card: { x: cardX, y: cardY, w: cardW, h: cardH },
    closeBtn,
    startBtn,
  };
}

export function hitTestDailyEntryModal(
  touchX: number,
  touchY: number,
  rects: DailyEntryModalRects
): 'start' | 'close' | null {
  const inRect = (r: Rect) =>
    touchX >= r.x && touchX <= r.x + r.w && touchY >= r.y && touchY <= r.y + r.h;
  if (inRect(rects.startBtn)) return 'start';
  if (inRect(rects.closeBtn)) return 'close';
  return null;
}
