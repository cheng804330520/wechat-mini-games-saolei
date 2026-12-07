/**
 * 猫猫藏哪啦 v1.3.1 — 主界面「游戏设置」与局内「设置与暂停」统一高质感弹窗标准件
 *
 * 彻底告别简陋白底 + 扁平绿“开/关” + 刺眼紫按钮 + 底部大块空白：
 * 1. 紧凑自适应卡片高度（彻底消除底部多余空白）；
 * 2. 顶部暖薄荷柔光头栏 + 3D 设置齿轮徽标 + 磨砂圆关闭按钮（保留标题 7 连点隐藏开发者菜单热区）；
 * 3. 每行配纯 Canvas 矢量圆角小图标 + iOS/任天堂风 3D 滑动拨动开关（立体白圆滑块）；
 * 4. 特效风格胶囊升级为柔和清透靛蓝/琥珀样式；底部按钮统一为 3D 果冻厚底立体按钮。
 */

import { getSettingsIconImage, HitBox } from './topHudRenderer';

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

type RowIconKind = 'bgm' | 'sfx' | 'haptic' | 'pattern' | 'fx';

function drawRowVectorIcon(ctx: CanvasRenderingContext2D, kind: RowIconKind, cx: number, cy: number): void {
  const bgMap: Record<RowIconKind, string> = {
    bgm: '#e0f2fe',
    sfx: '#dcfce7',
    haptic: '#fef3c7',
    pattern: '#fce7f3',
    fx: '#ede9fe',
  };
  const fgMap: Record<RowIconKind, string> = {
    bgm: '#0284c7',
    sfx: '#16a34a',
    haptic: '#d97706',
    pattern: '#db2777',
    fx: '#7c3aed',
  };

  ctx.save();
  ctx.fillStyle = bgMap[kind];
  roundRectPath(ctx, cx - 15, cy - 15, 30, 30, 10);
  ctx.fill();

  const fg = fgMap[kind];
  ctx.strokeStyle = fg;
  ctx.fillStyle = fg;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (kind === 'bgm') {
    // 双音符
    ctx.beginPath();
    ctx.moveTo(cx - 3, cy + 4);
    ctx.lineTo(cx - 3, cy - 6);
    ctx.lineTo(cx + 6, cy - 8);
    ctx.lineTo(cx + 6, cy + 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - 5.5, cy + 4.5, 2.7, 0, Math.PI * 2);
    ctx.arc(cx + 3.5, cy + 2.5, 2.7, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'sfx') {
    // 小喇叭 + 声波
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy - 2.5);
    ctx.lineTo(cx - 3.5, cy - 2.5);
    ctx.lineTo(cx + 1, cy - 6.5);
    ctx.lineTo(cx + 1, cy + 6.5);
    ctx.lineTo(cx - 3.5, cy + 2.5);
    ctx.lineTo(cx - 7, cy + 2.5);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 2.5, cy, 4.2, -0.65, 0.65);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 2.5, cy, 7.2, -0.65, 0.65);
    ctx.stroke();
  } else if (kind === 'haptic') {
    // 手机震动
    roundRectPath(ctx, cx - 4.5, cy - 7, 9, 14, 2.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 8.5, cy - 3.5);
    ctx.lineTo(cx - 8.5, cy + 3.5);
    ctx.moveTo(cx + 8.5, cy - 3.5);
    ctx.lineTo(cx + 8.5, cy + 3.5);
    ctx.stroke();
  } else if (kind === 'pattern') {
    // 2×2 四格色盲纹路
    const s = 5.5;
    roundRectPath(ctx, cx - s - 1, cy - s - 1, s, s, 1.8); ctx.fill();
    roundRectPath(ctx, cx + 1, cy - s - 1, s, s, 1.8); ctx.stroke();
    roundRectPath(ctx, cx - s - 1, cy + 1, s, s, 1.8); ctx.stroke();
    roundRectPath(ctx, cx + 1, cy + 1, s, s, 1.8); ctx.fill();
  } else {
    // 四角星芒特效
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const r = i % 2 === 0 ? 7.5 : 2.6;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** 绘制立体 iOS/任天堂风滑动拨动开关 */
function drawSlideToggle(
  ctx: CanvasRenderingContext2D,
  rightEdgeX: number,
  cy: number,
  on: boolean
): HitBox {
  const w = 54;
  const h = 30;
  const x = rightEdgeX - w;
  const y = cy - h / 2;

  ctx.save();
  // 轨道
  if (on) {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#4ade80');
    g.addColorStop(1, '#16a34a');
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = '#cbd5e1';
  }
  roundRectPath(ctx, x, y, w, h, h / 2);
  ctx.fill();

  // 立体白色圆形滑块
  const knobR = 11.5;
  const knobX = on ? x + w - 15 : x + 15;
  ctx.shadowColor = 'rgba(15, 23, 42, 0.22)';
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 1.5;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(knobX, cy, knobR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  return { x: x - 6, y: y - 6, w: w + 12, h: h + 12 };
}

function draw3dActionPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  style: 'green' | 'sky' | 'ghost'
): HitBox {
  const r = h / 2;
  ctx.save();
  if (style === 'green') {
    ctx.fillStyle = '#15803d';
    roundRectPath(ctx, x, y + 3.5, w, h, r);
    ctx.fill();

    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#4ade80');
    g.addColorStop(1, '#22c55e');
    ctx.fillStyle = g;
    roundRectPath(ctx, x, y, w, h, r);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    roundRectPath(ctx, x + 14, y + 3, w - 28, h * 0.34, r);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
  } else if (style === 'sky') {
    ctx.fillStyle = '#bae6fd';
    roundRectPath(ctx, x, y + 2.5, w, h, r);
    ctx.fill();

    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#f0f9ff');
    g.addColorStop(1, '#e0f2fe');
    ctx.fillStyle = g;
    roundRectPath(ctx, x, y, w, h, r);
    ctx.fill();

    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.stroke();

    ctx.fillStyle = '#0369a1';
  } else {
    ctx.fillStyle = '#f1f5f9';
    roundRectPath(ctx, x, y, w, h, r);
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.stroke();
    ctx.fillStyle = '#475569';
  }

  ctx.font = `800 15.5px ${FONT_FAMILY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 0.5);
  ctx.restore();

  return { x, y, w, h: h + 4 };
}

export interface SettingsModalOptions {
  mode: 'home' | 'ingame';
  canvasW: number;
  canvasH: number;
  bgmOn: boolean;
  sfxOn: boolean;
  hapticOn: boolean;
  patternOn: boolean;
  effectStyleName: string;
}

export interface SettingsModalHitBoxes {
  card: HitBox;
  close: HitBox;
  title: HitBox; // 保留 7 连点隐藏开发者菜单热区！
  bgm: HitBox;
  sfx: HitBox;
  haptic: HitBox;
  pattern?: HitBox;
  effectStyle: HitBox;
  tutorial?: HitBox;
  resume?: HitBox;
  backHome?: HitBox;
}

/**
 * 统一绘制「游戏设置」（mode='home'）与「设置与暂停」（mode='ingame'）高质感弹窗
 */
export function drawPolishedSettingsModal(
  ctx: CanvasRenderingContext2D,
  opts: SettingsModalOptions
): SettingsModalHitBoxes {
  const { mode, canvasW, canvasH, bgmOn, sfxOn, hapticOn, patternOn, effectStyleName } = opts;

  // 1. 柔和半透明遮罩
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.48)';
  ctx.fillRect(0, 0, canvasW, canvasH);

  // 2. 自适应紧凑卡片尺寸（彻底告别底部大块空白！）
  const cardW = Math.min(340, canvasW - 36);
  const headerH = mode === 'ingame' ? 76 : 64;
  const rowH = 52;
  const rowGap = 10;
  const rowCount = mode === 'home' ? 5 : 4;
  const rowsBlockH = rowCount * rowH + (rowCount - 1) * rowGap;
  const footerH = mode === 'home' ? 62 : 114;
  const cardH = headerH + 14 + rowsBlockH + 18 + footerH + 18;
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

  // 顶部柔光头栏（浅薄荷奶油渐变，裁切到圆角内）
  ctx.save();
  roundRectPath(ctx, cardX, cardY, cardW, cardH, cardR);
  ctx.clip();
  const hGrad = ctx.createLinearGradient(0, cardY, 0, cardY + headerH);
  hGrad.addColorStop(0, '#f0fdf4');
  hGrad.addColorStop(1, '#ffffff');
  ctx.fillStyle = hGrad;
  ctx.fillRect(cardX, cardY, cardW, headerH);
  ctx.restore();

  // 卡片外细边
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.9)';
  roundRectPath(ctx, cardX, cardY, cardW, cardH, cardR);
  ctx.stroke();

  // 标题 + 左侧 3D 小齿轮徽标
  const titleText = mode === 'home' ? '游戏设置' : '设置与暂停';
  const titleY = cardY + (mode === 'ingame' ? 30 : 34);
  const gearImg = getSettingsIconImage();

  ctx.font = `900 19px ${FONT_FAMILY}`;
  const titleW = ctx.measureText(titleText).width;
  const iconSz = 22;
  const titleStartX = canvasW / 2 - (titleW + iconSz + 6) / 2;

  if (gearImg) {
    ctx.drawImage(gearImg, titleStartX, titleY - iconSz / 2, iconSz, iconSz);
  }
  ctx.fillStyle = '#1e293b';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(titleText, titleStartX + iconSz + 6, titleY + 0.5);

  if (mode === 'ingame') {
    ctx.font = `600 12.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'center';
    ctx.fillText('计时器已暂停，随时可以继续推理~', canvasW / 2, cardY + 56);
  }

  // 右上角磨砂圆形关闭按钮（38×38 宽容热区）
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

  // 3. 设置项卡片列表
  const padX = 18;
  const rowX = cardX + padX;
  const rowW = cardW - padX * 2;
  let curY = cardY + headerH + 10;

  const drawRowBase = (y: number, icon: RowIconKind, label: string) => {
    ctx.save();
    ctx.fillStyle = '#f8fafc';
    roundRectPath(ctx, rowX, y, rowW, rowH, 16);
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.85)';
    ctx.stroke();

    drawRowVectorIcon(ctx, icon, rowX + 25, y + rowH / 2);

    ctx.font = `700 15px ${FONT_FAMILY}`;
    ctx.fillStyle = '#1e293b';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, rowX + 50, y + rowH / 2 + 0.5);
    ctx.restore();
  };

  drawRowBase(curY, 'bgm', '背景音乐');
  const bgmHit = drawSlideToggle(ctx, rowX + rowW - 12, curY + rowH / 2, bgmOn);
  curY += rowH + rowGap;

  drawRowBase(curY, 'sfx', '游戏音效');
  const sfxHit = drawSlideToggle(ctx, rowX + rowW - 12, curY + rowH / 2, sfxOn);
  curY += rowH + rowGap;

  drawRowBase(curY, 'haptic', '震动反馈');
  const hapticHit = drawSlideToggle(ctx, rowX + rowW - 12, curY + rowH / 2, hapticOn);
  curY += rowH + rowGap;

  let patternHit: HitBox | undefined;
  if (mode === 'home') {
    drawRowBase(curY, 'pattern', '色盲纹路模式');
    patternHit = drawSlideToggle(ctx, rowX + rowW - 12, curY + rowH / 2, patternOn);
    curY += rowH + rowGap;
  }

  // 特效风格切换胶囊（柔和清透薰衣草蓝，告别刺眼亮紫）
  drawRowBase(curY, 'fx', '特效风格');
  const fxRight = rowX + rowW - 12;
  const fxCy = curY + rowH / 2;
  const fxLabel = `${effectStyleName}  ›`;
  ctx.font = `700 13px ${FONT_FAMILY}`;
  const fxW = Math.max(96, Math.ceil(ctx.measureText(fxLabel).width + 26));
  const fxH = 30;
  const fxX = fxRight - fxW;
  const fxY = fxCy - fxH / 2;

  ctx.save();
  const fxG = ctx.createLinearGradient(fxX, fxY, fxRight, fxY + fxH);
  fxG.addColorStop(0, '#eef2ff');
  fxG.addColorStop(1, '#e0e7ff');
  ctx.fillStyle = fxG;
  roundRectPath(ctx, fxX, fxY, fxW, fxH, fxH / 2);
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(99, 102, 241, 0.35)';
  ctx.stroke();

  ctx.fillStyle = '#4338ca';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(fxLabel, fxX + fxW / 2, fxCy + 0.5);
  ctx.restore();
  const effectStyleHit: HitBox = { x: fxX - 4, y: fxY - 6, w: fxW + 8, h: fxH + 12 };

  curY += rowH + 18;

  // 4. 底部操作按钮区
  let tutorialHit: HitBox | undefined;
  let resumeHit: HitBox | undefined;
  let backHomeHit: HitBox | undefined;

  if (mode === 'home') {
    tutorialHit = draw3dActionPill(ctx, rowX, curY, rowW, 46, '玩法教学 · 重温互动引导', 'sky');
  } else {
    resumeHit = draw3dActionPill(ctx, rowX, curY, rowW, 46, '继续游戏', 'green');
    backHomeHit = draw3dActionPill(ctx, rowX, curY + 58, rowW, 44, '返回主页（保留进度）', 'ghost');
  }

  ctx.restore();

  return {
    card: { x: cardX, y: cardY, w: cardW, h: cardH },
    close: { x: closeCx - 22, y: closeCy - 22, w: 44, h: 44 },
    title: { x: cardX + 44, y: cardY + 6, w: cardW - 88, h: 48 },
    bgm: bgmHit,
    sfx: sfxHit,
    haptic: hapticHit,
    pattern: patternHit,
    effectStyle: effectStyleHit,
    tutorial: tutorialHit,
    resume: resumeHit,
    backHome: backHomeHit,
  };
}
