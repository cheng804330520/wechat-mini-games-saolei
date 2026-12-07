/**
 * 猫猫藏哪啦 v1.3.1 — 「自动清格特权」高质感弹窗标准件（零发挥）
 *
 * 解决旧版“红绿灯三连扁平大按钮挤爆底部、主次不分”问题：
 * 1. 顶部暖金柔光头栏 + 3D 闪电徽标 + 磨砂圆关闭按钮；
 * 2. 清晰状态徽章 + 精炼说明（已修正全角叹号！）；
 * 3. 主次分明按钮布局：
 *    - 第一顺位主推 3D 果冻厚底暖橙大按钮：「看视频免费领 3 局」（带柔和「推荐」小角标）；
 *    - 下方并排两个精致次级按钮（或单按钮）：「免费试 1 局」（当日未试用时显示）+「50 币 / 3局」（带 3D 金币图标），
 *      底部留足 20px 舒适留白，绝不贴边。
 */

import { HitBox } from './topHudRenderer';

const FONT_FAMILY = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';

function roundRectPath(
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

function drawPlayIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.28, cy - r * 0.42);
  ctx.lineTo(cx + r * 0.46, cy);
  ctx.lineTo(cx - r * 0.28, cy + r * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export interface AutoClearModalOptions {
  canvasW: number;
  canvasH: number;
  /** 当前剩余自动清格局数（0 表示未激活） */
  remainingGames: number;
  /** 当日是否还可免费试用 1 局 */
  canDailyFreeTrial: boolean;
  /** 金币解锁价格（默认 50） */
  coinCost?: number;
  drawEnergyIcon?: (ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) => void;
  drawCoinIcon?: (ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) => void;
}

export interface AutoClearModalHitBoxes {
  card: HitBox;
  close: HitBox;
  watchAd: HitBox;
  freeTrial?: HitBox;
  buyCoin: HitBox;
}

export function drawPolishedAutoClearModal(
  ctx: CanvasRenderingContext2D,
  opts: AutoClearModalOptions
): AutoClearModalHitBoxes {
  const { canvasW, canvasH, remainingGames, canDailyFreeTrial, drawEnergyIcon, drawCoinIcon } = opts;
  const coinCost = opts.coinCost ?? 50;

  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.48)';
  ctx.fillRect(0, 0, canvasW, canvasH);

  const cardW = Math.min(336, canvasW - 36);
  const cardH = 342;
  const cardX = (canvasW - cardW) / 2;
  const cardY = (canvasH - cardH) / 2;
  const cardR = 26;

  // 卡片阴影 + 纯白圆角主体
  ctx.shadowColor = 'rgba(15, 23, 42, 0.22)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#ffffff';
  roundRectPath(ctx, cardX, cardY, cardW, cardH, cardR);
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // 顶部暖琥珀柔光头栏
  ctx.save();
  roundRectPath(ctx, cardX, cardY, cardW, cardH, cardR);
  ctx.clip();
  const hGrad = ctx.createLinearGradient(0, cardY, 0, cardY + 86);
  hGrad.addColorStop(0, '#fff7ed');
  hGrad.addColorStop(1, '#ffffff');
  ctx.fillStyle = hGrad;
  ctx.fillRect(cardX, cardY, cardW, 86);
  ctx.restore();

  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(251, 146, 60, 0.28)';
  roundRectPath(ctx, cardX, cardY, cardW, cardH, cardR);
  ctx.stroke();

  // 右上角磨砂圆关闭按钮
  const closeCx = cardX + cardW - 28;
  const closeCy = cardY + 28;
  ctx.fillStyle = '#f1f5f9';
  ctx.beginPath();
  ctx.arc(closeCx, closeCy, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(closeCx - 5, closeCy - 5);
  ctx.lineTo(closeCx + 5, closeCy + 5);
  ctx.moveTo(closeCx + 5, closeCy - 5);
  ctx.lineTo(closeCx - 5, closeCy + 5);
  ctx.stroke();

  // 顶部 3D 闪电圆形徽章 + 标题
  const badgeCy = cardY + 42;
  const badgeCx = canvasW / 2;
  ctx.fillStyle = '#ffedd5';
  ctx.beginPath();
  ctx.arc(badgeCx - 66, badgeCy, 17, 0, Math.PI * 2);
  ctx.fill();
  if (drawEnergyIcon) {
    drawEnergyIcon(ctx, badgeCx - 66, badgeCy, 22);
  }
  ctx.font = `900 20px ${FONT_FAMILY}`;
  ctx.fillStyle = '#1e293b';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('自动清格特权', badgeCx - 42, badgeCy + 0.5);

  // 说明文案（干净清晰 + 全角叹号！）
  ctx.font = `600 13.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#475569';
  ctx.textAlign = 'center';
  ctx.fillText('找对萌宠后，自动用丝滑波浪连锁标满', canvasW / 2, cardY + 90);
  ctx.fillText('同行 / 同列 / 同色块 / 周围 8 格的 ×！', canvasW / 2, cardY + 112);

  // 状态微胶囊
  const isActive = remainingGames > 0;
  const statusText = isActive
    ? `生效中 · 剩余 ${remainingGames} 局（通关才扣）`
    : '当前未激活 · 通关才扣局数';
  ctx.font = `700 12.5px ${FONT_FAMILY}`;
  const stW = Math.min(cardW - 44, ctx.measureText(statusText).width + 28);
  const stH = 28;
  const stX = canvasW / 2 - stW / 2;
  const stY = cardY + 134;

  ctx.fillStyle = isActive ? '#dcfce7' : '#fef3c7';
  roundRectPath(ctx, stX, stY, stW, stH, stH / 2);
  ctx.fill();
  ctx.fillStyle = isActive ? '#15803d' : '#b45309';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(statusText, canvasW / 2, stY + stH / 2 + 0.5);

  // 主推按钮：3D 果冻厚底暖橙「看视频免费领 3 局」
  const padX = 20;
  const btnX = cardX + padX;
  const btnW = cardW - padX * 2;
  const adY = cardY + 184;
  const adH = 52;

  ctx.save();
  ctx.shadowColor = 'rgba(234, 88, 12, 0.28)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = '#c2410c';
  roundRectPath(ctx, btnX, adY + 4, btnW, adH, adH / 2);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  const adG = ctx.createLinearGradient(0, adY, 0, adY + adH);
  adG.addColorStop(0, '#ffb84d');
  adG.addColorStop(0.5, '#ff851b');
  adG.addColorStop(1, '#ea580c');
  ctx.fillStyle = adG;
  roundRectPath(ctx, btnX, adY, btnW, adH, adH / 2);
  ctx.fill();

  // 柔和顶部高光
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  roundRectPath(ctx, btnX + 16, adY + 3, btnW - 32, adH * 0.34, adH / 2);
  ctx.fill();

  const adLabel = '看视频免费领 3 局';
  ctx.font = `900 16.5px ${FONT_FAMILY}`;
  const adTextW = ctx.measureText(adLabel).width;
  const adStartX = canvasW / 2 - (adTextW + 28) / 2;
  drawPlayIcon(ctx, adStartX + 10, adY + adH / 2, 10.5);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(adLabel, adStartX + 26, adY + adH / 2 + 0.5);

  // 右上角精致「推荐」小角标
  const tagW = 40;
  const tagH = 19;
  const tagX = btnX + btnW - tagW - 8;
  const tagY = adY - 8;
  ctx.fillStyle = '#ef4444';
  roundRectPath(ctx, tagX, tagY, tagW, tagH, tagH / 2);
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  ctx.font = `800 10.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('推荐', tagX + tagW / 2, tagY + tagH / 2 + 0.5);
  ctx.restore();

  const watchAdHit: HitBox = { x: btnX, y: adY, w: btnW, h: adH + 4 };

  // 次级按钮区（距底部留足 24px 舒适留白！）
  const subY = cardY + 258;
  const subH = 46;
  let freeTrialHit: HitBox | undefined;
  let buyCoinHit: HitBox;

  if (canDailyFreeTrial) {
    const gap = 12;
    const halfW = (btnW - gap) / 2;

    // 左：清爽翡翠绿「免费试 1 局」
    ctx.save();
    ctx.fillStyle = '#bbf7d0';
    roundRectPath(ctx, btnX, subY + 2.5, halfW, subH, subH / 2);
    ctx.fill();
    ctx.fillStyle = '#f0fdf4';
    roundRectPath(ctx, btnX, subY, halfW, subH, subH / 2);
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(34, 197, 94, 0.45)';
    ctx.stroke();
    ctx.font = `800 14.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#15803d';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('免费试 1 局', btnX + halfW / 2, subY + subH / 2 + 0.5);
    ctx.restore();
    freeTrialHit = { x: btnX, y: subY, w: halfW, h: subH + 3 };

    // 右：柔和暖金磨砂「50 币 / 3 局」
    const rightX = btnX + halfW + gap;
    ctx.save();
    ctx.fillStyle = '#fde68a';
    roundRectPath(ctx, rightX, subY + 2.5, halfW, subH, subH / 2);
    ctx.fill();
    ctx.fillStyle = '#fffbeb';
    roundRectPath(ctx, rightX, subY, halfW, subH, subH / 2);
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
    ctx.stroke();

    const cLabel = `${coinCost} 币 / 3局`;
    ctx.font = `800 14px ${FONT_FAMILY}`;
    const cw = ctx.measureText(cLabel).width;
    const cStart = rightX + (halfW - (cw + 22)) / 2;
    if (drawCoinIcon) {
      drawCoinIcon(ctx, cStart + 8, subY + subH / 2, 18);
    }
    ctx.fillStyle = '#92400e';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(cLabel, cStart + 21, subY + subH / 2 + 0.5);
    ctx.restore();
    buyCoinHit = { x: rightX, y: subY, w: halfW, h: subH + 3 };
  } else {
    // 居中单按钮：柔和暖金磨砂「50 金币开启 3 局」
    ctx.save();
    ctx.fillStyle = '#fde68a';
    roundRectPath(ctx, btnX, subY + 2.5, btnW, subH, subH / 2);
    ctx.fill();
    ctx.fillStyle = '#fffbeb';
    roundRectPath(ctx, btnX, subY, btnW, subH, subH / 2);
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
    ctx.stroke();

    const cLabel = `${coinCost} 金币开启 3 局`;
    ctx.font = `800 15px ${FONT_FAMILY}`;
    const cw = ctx.measureText(cLabel).width;
    const cStart = canvasW / 2 - (cw + 24) / 2;
    if (drawCoinIcon) {
      drawCoinIcon(ctx, cStart + 9, subY + subH / 2, 19);
    }
    ctx.fillStyle = '#92400e';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(cLabel, cStart + 23, subY + subH / 2 + 0.5);
    ctx.restore();
    buyCoinHit = { x: btnX, y: subY, w: btnW, h: subH + 3 };
  }

  ctx.restore();

  return {
    card: { x: cardX, y: cardY, w: cardW, h: cardH },
    close: { x: closeCx - 22, y: closeCy - 22, w: 44, h: 44 },
    watchAd: watchAdHit,
    freeTrial: freeTrialHit,
    buyCoin: buyCoinHit,
  };
}
