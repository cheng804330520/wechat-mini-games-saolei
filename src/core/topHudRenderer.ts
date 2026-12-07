/**
 * 猫猫藏哪啦 v1.3.1 — 顶部 HUD（放大易点 3D 设置齿轮 + 3D 磨砂金币/体力胶囊）标准件
 *
 * 解决：
 * 1. 设置齿轮太小不好点 -> 视觉放大至 38×38 3D 磨砂圆角卡片 + 48×48 宽容点击热区，并换用 3D 软萌齿轮图标；
 * 2. 金币/体力白胶囊扁平简陋、50 后面留白过多 -> 升级为柔白磨砂 + 浅色立体厚底 + 自适应紧凑宽度 + 立体翠绿 + 号（36×36 易点热区）；
 * 3. 主界面与局内顶部设置按钮统一调用 drawSettingsButton，视觉与手感 100% 一致。
 */

const FONT_FAMILY = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';

export interface HitBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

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

/** 独立预加载 3D 设置齿轮图标（assets/ui_icons/ic_settings.png，仅 2.2 KB） */
let settingsIconImg: CanvasImageSource | null = null;
let settingsIconStarted = false;

export function preloadSettingsIcon(): void {
  if (settingsIconStarted) return;
  settingsIconStarted = true;
  const img: any =
    typeof (globalThis as any).wx !== 'undefined' && typeof (globalThis as any).wx.createImage === 'function'
      ? (globalThis as any).wx.createImage()
      : new Image();
  img.onload = () => {
    settingsIconImg = img;
  };
  img.src = 'assets/ui_icons/ic_settings.png';
}

export function getSettingsIconImage(): CanvasImageSource | null {
  if (!settingsIconStarted) preloadSettingsIcon();
  return settingsIconImg;
}

/**
 * 绘制放大易点的 3D 磨砂设置按钮（主界面与局内通用），返回 48×48 宽容点击热区
 */
export function drawSettingsButton(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  visualSize: number = 38
): HitBox {
  if (!settingsIconStarted) preloadSettingsIcon();
  const half = visualSize / 2;
  const radius = 13;

  ctx.save();
  // 立体浅青蓝底边 + 柔和投影（与皮肤/签到卡片同款质感）
  ctx.shadowColor = 'rgba(15, 23, 42, 0.09)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = '#cbd5e1';
  roundRectPath(ctx, cx - half, cy - half + 2.5, visualSize, visualSize, radius);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  const bgGrad = ctx.createLinearGradient(0, cy - half, 0, cy + half);
  bgGrad.addColorStop(0, '#ffffff');
  bgGrad.addColorStop(1, '#f1f5f9');
  ctx.fillStyle = bgGrad;
  roundRectPath(ctx, cx - half, cy - half, visualSize, visualSize, radius);
  ctx.fill();

  ctx.lineWidth = 1.4;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.stroke();

  if (settingsIconImg) {
    const iconSz = visualSize * 0.68;
    ctx.drawImage(settingsIconImg, cx - iconSz / 2, cy - iconSz / 2, iconSz, iconSz);
  } else {
    // 矢量兜底齿轮（加载前不闪白）
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, visualSize * 0.22, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // 返回 48×48 宽容热区，手机单手极易点中
  const hit = Math.max(48, visualSize + 10);
  return { x: cx - hit / 2, y: cy - hit / 2, w: hit, h: hit };
}

export interface HomeTopHudOptions {
  /** 左边距（建议 12~14） */
  leftX: number;
  /** 顶部中线 Y（与微信胶囊垂直对齐） */
  centerY: number;
  /** 右侧安全边界 X（微信胶囊或游戏圈按钮左侧 - 8px） */
  maxRightX: number;
  coins: number;
  stamina: number;
  maxStamina: number;
  drawCoinIcon: (ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) => void;
  drawEnergyIcon: (ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) => void;
}

export interface HomeTopHudHitBoxes {
  settings: HitBox;
  staminaPlus: HitBox;
}

/**
 * 绘制升级版主界面左上角 HUD（设置齿轮 + 紧凑 3D 金币胶囊 + 紧凑 3D 体力胶囊）
 */
export function drawPolishedHomeTopHud(
  ctx: CanvasRenderingContext2D,
  opts: HomeTopHudOptions
): HomeTopHudHitBoxes {
  const { leftX, centerY, maxRightX, coins, stamina, maxStamina, drawCoinIcon, drawEnergyIcon } = opts;

  // 1. 放大易点的 3D 设置齿轮（38×38 视觉 + 48×48 热区）
  const setSize = 38;
  const setCx = leftX + setSize / 2;
  const settingsHit = drawSettingsButton(ctx, setCx, centerY, setSize);

  const pillH = 34;
  const gap = 8;
  const coinText = String(coins);
  const staminaText = `${stamina}/${maxStamina}`;

  ctx.save();
  ctx.font = `800 14.5px ${FONT_FAMILY}`;
  const coinTextW = ctx.measureText(coinText).width;
  const staminaTextW = ctx.measureText(staminaText).width;

  // 自适应紧凑宽度（告别 "50" 后面一大截空白！）
  let coinW = Math.max(66, Math.ceil(36 + coinTextW + 14));
  let staminaW = Math.max(96, Math.ceil(32 + staminaTextW + 34));

  const coinX = leftX + setSize + gap;
  let staminaX = coinX + coinW + gap;

  // 窄屏安全压缩，确保绝不撞到微信胶囊或 🎮+ 图标
  const overflow = staminaX + staminaW - maxRightX;
  if (overflow > 0) {
    const trim = Math.ceil(overflow / 2);
    coinW = Math.max(58, coinW - trim);
    staminaX = coinX + coinW + gap;
    staminaW = Math.max(88, maxRightX - staminaX);
  }

  // 2. 3D 磨砂金币胶囊（带柔和暖金底边）
  const drawPillShell = (x: number, w: number, lipColor: string, borderColor: string) => {
    const top = centerY - pillH / 2;
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.08)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = lipColor;
    roundRectPath(ctx, x, top + 2.2, w, pillH, pillH / 2);
    ctx.fill();

    ctx.shadowColor = 'transparent';
    const g = ctx.createLinearGradient(0, top, 0, top + pillH);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, '#fffdf7');
    ctx.fillStyle = g;
    roundRectPath(ctx, x, top, w, pillH, pillH / 2);
    ctx.fill();

    ctx.lineWidth = 1.4;
    ctx.strokeStyle = borderColor;
    ctx.stroke();
    ctx.restore();
  };

  drawPillShell(coinX, coinW, '#fde68a', 'rgba(245, 158, 11, 0.30)');
  drawCoinIcon(ctx, coinX + 18, centerY, 22);
  ctx.font = `800 14.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#451a03';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(coinText, coinX + 33, centerY + 0.5, coinW - 42);

  // 3. 3D 磨砂体力胶囊 + 立体翠绿 + 号按钮
  drawPillShell(staminaX, staminaW, '#fed7aa', 'rgba(249, 115, 22, 0.28)');
  drawEnergyIcon(ctx, staminaX + 16, centerY, 20);
  ctx.font = `800 14px ${FONT_FAMILY}`;
  ctx.fillStyle = '#431407';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(staminaText, staminaX + 29, centerY + 0.5, staminaW - 58);

  // 立体翠绿 + 号按钮
  const plusR = 11.5;
  const plusCx = staminaX + staminaW - 16;
  const plusCy = centerY;
  ctx.save();
  ctx.shadowColor = 'rgba(22, 163, 74, 0.30)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  const pg = ctx.createLinearGradient(0, plusCy - plusR, 0, plusCy + plusR);
  pg.addColorStop(0, '#4ade80');
  pg.addColorStop(1, '#16a34a');
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.arc(plusCx, plusCy, plusR, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(plusCx - 4.8, plusCy);
  ctx.lineTo(plusCx + 4.8, plusCy);
  ctx.moveTo(plusCx, plusCy - 4.8);
  ctx.lineTo(plusCx, plusCy + 4.8);
  ctx.stroke();
  ctx.restore();

  ctx.restore();

  // 返回宽容的体力补充点击热区（整个体力胶囊右侧及 + 号周围 38×38）
  return {
    settings: settingsHit,
    staminaPlus: { x: staminaX, y: centerY - 22, w: staminaW + 6, h: 44 },
  };
}
