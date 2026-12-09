/**
 * 猫猫藏哪啦 v1.3.1 — 局内第二行状态栏（生命值 / 剩余萌宠 / 计时器 / ? 规则）放大高质感标准件
 *
 * 解决旧版“字体太小、信息费力看不清、扁平发灰”问题：
 * 1. 胶囊高度由 ~24px 放大至 34px，核心数字放大至 14.5px 加粗高对比；
 * 2. 统一采用与主界面顶栏、果冻规则条一致的「3D 柔白磨砂 + 浅色立体底边 + 轻投影」语言；
 * 3. 全矢量爱心/秒表图标 + 剩余数支持显示玩家当前萌宠小头像 + 宽容 44px 高的「? 规则」点击热区。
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

function drawGlossyHeart(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, alive: boolean): void {
  const r = size * 0.5;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, r * 0.68);
  ctx.bezierCurveTo(-r * 1.15, -r * 0.05, -r * 0.95, -r * 0.95, 0, -r * 0.34);
  ctx.bezierCurveTo(r * 0.95, -r * 0.95, r * 1.15, -r * 0.05, 0, r * 0.68);
  ctx.closePath();
  ctx.fillStyle = alive ? '#fb7185' : '#cbd5e1';
  ctx.fill();
  if (alive) {
    ctx.fillStyle = '#fecdd3';
    ctx.beginPath();
    ctx.ellipse(-r * 0.34, -r * 0.28, r * 0.22, r * 0.13, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawStopwatchVector(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.save();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy + 1, r, 0, Math.PI * 2);
  ctx.stroke();
  // 顶部按键
  ctx.beginPath();
  ctx.moveTo(cx - 2.5, cy - r - 1.5);
  ctx.lineTo(cx + 2.5, cy - r - 1.5);
  // 表针
  ctx.moveTo(cx, cy + 1);
  ctx.lineTo(cx, cy - r * 0.45);
  ctx.moveTo(cx, cy + 1);
  ctx.lineTo(cx + r * 0.48, cy + 1);
  ctx.stroke();
  ctx.restore();
}

function draw3dStatusPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  bgTop: string,
  bgBottom: string,
  lipColor: string,
  borderColor: string
): void {
  const r = h / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.07)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 2.5;
  ctx.fillStyle = lipColor;
  roundRectPath(ctx, x, y + 2.2, w, h, r);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, bgTop);
  g.addColorStop(1, bgBottom);
  ctx.fillStyle = g;
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fill();

  ctx.lineWidth = 1.3;
  ctx.strokeStyle = borderColor;
  ctx.stroke();
  ctx.restore();
}

export interface InGameStatusBarOptions {
  /** 左边距（建议与棋盘左缘对齐，如 16~20） */
  x: number;
  /** 中心 Y（放在顶部返回/关卡栏与三段规则条正中间） */
  centerY: number;
  /** 总可用宽度（与棋盘同宽） */
  width: number;
  lives: number;
  maxLives: number;
  remainingPets: number;
  /** 格式化后的时间字符串，如 "00:08" */
  timeText: string;
  /** 可选：计时器文字颜色（如每日挑战 <=15s 变红） */
  timeColor?: string;
  /** 可选：计时器脉冲缩放比例 */
  timePulseScale?: number;
  /** 可选：玩家当前穿戴萌宠的 _open 图片 */
  petAvatar?: CanvasImageSource | null;
}

export interface InGameStatusBarHitBoxes {
  rulesBtn: HitBox;
}

/**
 * 绘制升级放大版局内第二行状态栏（34px 高、大字清晰、3D 磨砂质感），返回「? 规则」热区
 */
export function drawPolishedInGameStatusBar(
  ctx: CanvasRenderingContext2D,
  opts: InGameStatusBarOptions
): InGameStatusBarHitBoxes {
  const { x, centerY, width, lives, maxLives, remainingPets, timeText, timeColor, timePulseScale = 1, petAvatar } = opts;
  const h = 34;
  const y = centerY - h / 2;
  const gap = 7;

  // 按总宽度比例分配 4 个清晰胶囊：生命值(20%) / 剩余(28%) / 计时(28%) / ?规则(24%)
  const usableW = width - gap * 3;
  const wLives = Math.round(usableW * 0.21);
  const wRemain = Math.round(usableW * 0.28);
  const wTime = Math.round(usableW * 0.28);
  const wRule = usableW - wLives - wRemain - wTime;

  const x1 = x;
  const x2 = x1 + wLives + gap;
  const x3 = x2 + wRemain + gap;
  const x4 = x3 + wTime + gap;

  ctx.save();

  // 1. 生命值胶囊（更大更立体红心）
  draw3dStatusPill(ctx, x1, y, wLives, h, '#ffffff', '#fff1f2', '#fecdd3', 'rgba(251, 113, 133, 0.35)');
  const heartCount = Math.max(1, maxLives);
  const heartSz = heartCount <= 2 ? 16 : 13.5;
  const heartStep = heartCount <= 2 ? 21 : 16;
  const heartsStart = x1 + wLives / 2 - ((heartCount - 1) * heartStep) / 2;
  for (let i = 0; i < heartCount; i++) {
    drawGlossyHeart(ctx, heartsStart + i * heartStep, centerY + 0.5, heartSz, i < lives);
  }

  // 2. 剩余萌宠数胶囊（当前萌宠小头像 + 清晰加粗「剩 X」）
  draw3dStatusPill(ctx, x2, y, wRemain, h, '#ffffff', '#fffbeb', '#fde68a', 'rgba(245, 158, 11, 0.32)');
  const preText = '剩 ';
  const numText = String(remainingPets);
  ctx.font = `700 13.5px ${FONT_FAMILY}`;
  const preW = ctx.measureText(preText).width;
  ctx.font = `900 16px ${FONT_FAMILY}`;
  const numW = ctx.measureText(numText).width;
  const avSz = 20;
  const contentW2 = avSz + 5 + preW + numW;
  const sx2 = x2 + (wRemain - contentW2) / 2;

  if (petAvatar) {
    ctx.drawImage(petAvatar, sx2, centerY - avSz / 2, avSz, avSz);
  } else {
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.arc(sx2 + avSz / 2, centerY, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `700 13.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#475569';
  ctx.fillText(preText, sx2 + avSz + 5, centerY + 0.5);
  ctx.font = `900 16px ${FONT_FAMILY}`;
  ctx.fillStyle = '#d97706';
  ctx.fillText(numText, sx2 + avSz + 5 + preW, centerY + 0.5);

  // 3. 计时器胶囊（高清矢量秒表 + 14.5px 加粗清晰数字，仅绘制一次防重叠）
  draw3dStatusPill(ctx, x3, y, wTime, h, '#ffffff', '#f8fafc', '#cbd5e1', 'rgba(148, 163, 184, 0.35)');
  ctx.font = `800 14.5px ${FONT_FAMILY}`;
  const tw = ctx.measureText(timeText).width;
  const sx3 = x3 + (wTime - (16 + 6 + tw)) / 2;
  drawStopwatchVector(ctx, sx3 + 7, centerY, 6.5);
  ctx.save();
  ctx.translate(sx3 + 20 + tw / 2, centerY + 0.5);
  if (timePulseScale !== 1) {
    ctx.scale(timePulseScale, timePulseScale);
  }
  ctx.fillStyle = timeColor || '#334155';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(timeText, 0, 0);
  ctx.restore();

  // 4. 「? 规则」天蓝 3D 胶囊按钮（清晰醒目 + 宽容 44px 高点击热区）
  draw3dStatusPill(ctx, x4, y, wRule, h, '#f0f9ff', '#e0f2fe', '#bae6fd', 'rgba(56, 189, 248, 0.45)');
  ctx.font = `800 14px ${FONT_FAMILY}`;
  ctx.fillStyle = '#0369a1';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('? 规则', x4 + wRule / 2, centerY + 0.5);

  ctx.restore();

  return {
    rulesBtn: { x: x4 - 4, y: centerY - 22, w: wRule + 8, h: 44 },
  };
}
