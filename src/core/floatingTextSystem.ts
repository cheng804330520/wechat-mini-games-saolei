/**
 * 猫猫藏哪啦 v1.5.4 — 方案 A · 热烈版（21px 多彩跳色 3D 果冻艺术字 + 严密防超框）
 *
 * 升级亮点：
 * 1. 局内找猫短语（'praise'）与 3 连+ 夸奖（'combo'）全面升级为方案 A 21px 多彩跳色 3D 果冻艺术字：
 *    纯白粗描边 + 暖棕立体底影 + 逐字糖果跳色，彻底告别单调静态白胶囊「超棒!」；
 * 2. 严密屏幕边界钳制 + 超宽自动等比缩字：在 320px/375px 小屏最左/最右列也绝不裁切或溢出；
 * 3. 通关大字升级为统一方案 A 立体果冻大字 + 两侧矢量四角星闪光（零系统 Emoji，杜绝微信安卓豆腐块）。
 */

export type ChipTone = 'clear' | 'praise' | 'combo' | 'warn';

interface FloatingChip {
  x: number;
  y: number;
  text: string;
  tone: ChipTone;
  bornAt: number;
  durationMs: number;
  paletteOffset: number;
}

interface VictoryBanner {
  text: string;
  bornAt: number;
  durationMs: number;
}

const FONT_FAMILY = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';

// 方案 A · 热烈版糖果多彩跳色盘（高饱和、暖亮、在浅绿/浅彩棋盘上清晰度极高）
const CANDY_JUMP_PALETTE = [
  '#ff5e8e', // 蜜桃粉
  '#ff8a1e', // 焦糖橙
  '#10b981', // 薄荷绿
  '#3b82f6', // 蓝莓蓝
  '#a855f7', // 香芋紫
  '#f59e0b', // 柠檬金
];

const COMBO_JUMP_PALETTE = [
  '#ef4444', // 莓果红
  '#f97316', // 活力橙
  '#eab308', // 闪耀金
  '#ec4899', // 樱桃粉
  '#8b5cf6', // 葡萄紫
];

function drawRoundRectPath(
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

/** 矢量四角星装饰（替代系统 Emoji 🎉 / ✨，全机型 100% 锐利无豆腐块） */
function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  fill: string,
  stroke?: string
): void {
  const innerR = outerR * 0.36;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (stroke) {
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

/** 逐字绘制方案 A · 3D 立体果冻跳色艺术字（居中于当前原点 0,0） */
function drawCandy3DTextCentered(
  ctx: CanvasRenderingContext2D,
  text: string,
  fontSize: number,
  palette: string[],
  paletteOffset: number,
  maxWidth: number
): void {
  const chars = Array.from(text);
  if (chars.length === 0) return;

  let actualFontSize = fontSize;
  ctx.font = `900 ${actualFontSize}px ${FONT_FAMILY}`;
  let widths = chars.map((ch) => ctx.measureText(ch).width);
  let totalW = widths.reduce((acc, w) => acc + w, 0);

  // 超宽自动等比缩字，确保在 320px/375px 屏宽下绝不溢出
  if (totalW > maxWidth && totalW > 0) {
    const shrink = maxWidth / totalW;
    actualFontSize = Math.max(13, Math.floor(fontSize * shrink * 10) / 10);
    ctx.font = `900 ${actualFontSize}px ${FONT_FAMILY}`;
    widths = chars.map((ch) => ctx.measureText(ch).width);
    totalW = widths.reduce((acc, w) => acc + w, 0);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const outlineW = Math.max(4.5, actualFontSize * 0.28);
  const startX = -totalW / 2;

  // 第一遍：暖棕立体底投影 + 纯白粗果冻描边
  let cursorX = startX;
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const cw = widths[i];
    const cx = cursorX + cw / 2;
    const bounceY = (i % 2 === 0 ? -1 : 1) * Math.min(1.6, actualFontSize * 0.07);

    ctx.save();
    ctx.shadowColor = 'rgba(124, 45, 18, 0.28)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 3;
    ctx.lineWidth = outlineW;
    ctx.strokeStyle = '#ffffff';
    ctx.strokeText(ch, cx, bounceY);
    ctx.restore();

    cursorX += cw;
  }

  // 第二遍：逐字糖果多彩填充 + 顶部微亮高光感
  cursorX = startX;
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const cw = widths[i];
    const cx = cursorX + cw / 2;
    const bounceY = (i % 2 === 0 ? -1 : 1) * Math.min(1.6, actualFontSize * 0.07);
    const col = palette[(i + paletteOffset) % palette.length];

    ctx.fillStyle = col;
    ctx.fillText(ch, cx, bounceY);
    cursorX += cw;
  }
}

export class FloatingTextManager {
  private chips: FloatingChip[] = [];
  private banner: VictoryBanner | null = null;
  private paletteCounter = 0;

  /**
   * 触发一条局内飘字：
   * - 'praise' / 'combo'：方案 A · 21px 多彩跳色 3D 果冻艺术字
   * - 'clear' / 'warn'：紧凑磨砂白圆角胶囊
   * 同屏最多保留 2 条，旧飘字自动加速退场
   */
  public spawnChip(
    x: number,
    y: number,
    text: string,
    tone: ChipTone = 'clear',
    nowMs: number = Date.now()
  ): void {
    const cleanText = text.replace(/[🌈🎉✨🔥⚡]/g, '').trim();
    if (!cleanText) return;

    // 若当前已有通关大字，不再叠加杂乱小飘字
    if (this.banner && nowMs - this.banner.bornAt < this.banner.durationMs) return;

    // 限制同屏最多 2 条：超过时淘汰最早的一条
    while (this.chips.length >= 2) {
      this.chips.shift();
    }
    if (this.chips.length === 1) {
      const prev = this.chips[0];
      prev.durationMs = Math.min(prev.durationMs, (nowMs - prev.bornAt) + 340);
    }

    this.paletteCounter = (this.paletteCounter + 1) % CANDY_JUMP_PALETTE.length;
    this.chips.push({
      x,
      y,
      text: cleanText,
      tone,
      bornAt: nowMs,
      durationMs: tone === 'combo' ? 1050 : tone === 'praise' ? 980 : 880,
      paletteOffset: this.paletteCounter,
    });
  }

  /**
   * 触发通关大字（自动清空所有残留小飘字，只留干净主视觉！）
   */
  public triggerVictoryBanner(text: string = '满盘通关!', nowMs: number = Date.now()): void {
    const cleanText = text.replace(/[🌈🎉✨🔥⚡]/g, '').trim() || '满盘通关!';
    this.chips = [];
    this.banner = {
      text: cleanText,
      bornAt: nowMs,
      durationMs: 1400,
    };
  }

  /** 切关 / 重开 / 回主页时立刻清空 */
  public clearAll(): void {
    this.chips = [];
    this.banner = null;
  }

  /** 每帧调用：渲染所有活跃飘字与通关大字 */
  public render(
    ctx: CanvasRenderingContext2D,
    canvasW: number,
    canvasH: number,
    nowMs: number = Date.now()
  ): void {
    const safeMarginX = 18;
    const maxAllowedW = Math.max(160, canvasW - safeMarginX * 2);

    // 1. 渲染局内飘字（方案 A 21px 多彩果冻艺术字 + 清格紧凑胶囊）
    for (let i = this.chips.length - 1; i >= 0; i--) {
      const c = this.chips[i];
      const elapsed = nowMs - c.bornAt;
      if (elapsed >= c.durationMs) {
        this.chips.splice(i, 1);
        continue;
      }
      const t = Math.max(0, Math.min(1, elapsed / c.durationMs));
      // Q 弹果冻入场 + 平滑上浮 + 尾段柔出
      const pop =
        t < 0.16
          ? 0.68 + 0.42 * (t / 0.16)
          : t < 0.28
            ? 1.10 - 0.10 * ((t - 0.16) / 0.12)
            : 1.0;
      const alpha = t < 0.10 ? t / 0.10 : t > 0.72 ? (1 - t) / 0.28 : 1.0;
      const driftY = -30 * (1 - Math.pow(1 - t, 2));

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

      if (c.tone === 'praise' || c.tone === 'combo') {
        const baseFontSize = c.tone === 'combo' ? 21.5 : 21;
        ctx.font = `900 ${baseFontSize}px ${FONT_FAMILY}`;
        const rawW = ctx.measureText(c.text).width;
        const clampedW = Math.min(rawW + 10, maxAllowedW);

        // 严密屏幕安全边界钳制，最左/最右列也绝不裁切
        const safeX = Math.max(
          clampedW / 2 + safeMarginX,
          Math.min(canvasW - clampedW / 2 - safeMarginX, c.x)
        );
        const safeY = Math.max(96, Math.min(canvasH - 130, c.y + driftY));

        ctx.translate(safeX, safeY);
        ctx.scale(pop, pop);

        const pal = c.tone === 'combo' ? COMBO_JUMP_PALETTE : CANDY_JUMP_PALETTE;
        drawCandy3DTextCentered(ctx, c.text, baseFontSize, pal, c.paletteOffset, maxAllowedW - 8);
      } else {
        // 'clear'（如 清格 +5）与 'warn' 保留清爽磨砂白胶囊，避免和 21px 艺术字抢主次
        ctx.font = `700 13.5px ${FONT_FAMILY}`;
        const rawTextW = ctx.measureText(c.text).width;
        const innerMaxW = maxAllowedW - 24;
        const textW = Math.min(rawTextW, innerMaxW);
        const pillW = textW + 22;
        const pillH = 26;

        const safeX = Math.max(pillW / 2 + safeMarginX, Math.min(canvasW - pillW / 2 - safeMarginX, c.x));
        const safeY = Math.max(92, Math.min(canvasH - 130, c.y + driftY));

        ctx.translate(safeX, safeY);
        ctx.scale(pop, pop);

        ctx.shadowColor = 'rgba(15, 23, 42, 0.12)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 2;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
        drawRoundRectPath(ctx, -pillW / 2, -pillH / 2, pillW, pillH, pillH / 2);
        ctx.fill();

        ctx.shadowColor = 'transparent';
        ctx.lineWidth = 1.2;
        ctx.strokeStyle =
          c.tone === 'clear' ? 'rgba(34, 197, 94, 0.42)' : 'rgba(239, 68, 68, 0.42)';
        ctx.stroke();

        ctx.fillStyle = c.tone === 'clear' ? '#15803d' : '#dc2626';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(c.text, 0, 0.5, innerMaxW);
      }

      ctx.restore();
    }

    // 2. 渲染方案 A 通关立体果冻大字（含两侧矢量四角星，零 Emoji，绝不超屏宽）
    if (this.banner) {
      const elapsed = nowMs - this.banner.bornAt;
      if (elapsed >= this.banner.durationMs) {
        this.banner = null;
      } else {
        const t = elapsed / this.banner.durationMs;
        const scale =
          t < 0.16
            ? 0.52 + 0.62 * (t / 0.16)
            : t < 0.28
              ? 1.14 - 0.14 * ((t - 0.16) / 0.12)
              : 1.0;
        const alpha = t < 0.10 ? t / 0.10 : t > 0.80 ? (1 - t) / 0.20 : 1.0;
        const cx = canvasW / 2;
        const cy = canvasH * 0.44;

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

        // 柔和径向暖白光晕衬底，让主字从烟花彩带中干干净净跳出来
        const glowR = Math.min(156, canvasW * 0.42);
        const glow = ctx.createRadialGradient(cx, cy, 14, cx, cy, glowR);
        glow.addColorStop(0, 'rgba(255, 251, 235, 0.92)');
        glow.addColorStop(0.58, 'rgba(255, 251, 235, 0.52)');
        glow.addColorStop(1, 'rgba(255, 251, 235, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
        ctx.fill();

        ctx.translate(cx, cy);
        ctx.scale(scale, scale);

        // 动态适配字号，保证「左星 + 大字 + 右星」严格落在屏幕宽度内
        const starAllowance = 56;
        const maxBannerTextW = Math.max(160, canvasW - 44 - starAllowance);
        let bannerFontSize = 40;
        ctx.font = `900 ${bannerFontSize}px ${FONT_FAMILY}`;
        let bannerTextW = ctx.measureText(this.banner.text).width;
        if (bannerTextW > maxBannerTextW && bannerTextW > 0) {
          bannerFontSize = Math.max(24, Math.floor((bannerFontSize * maxBannerTextW) / bannerTextW));
          ctx.font = `900 ${bannerFontSize}px ${FONT_FAMILY}`;
          bannerTextW = ctx.measureText(this.banner.text).width;
        }

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        // 暖棕投影 + 厚白果冻外描边
        ctx.shadowColor = 'rgba(154, 52, 18, 0.30)';
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 5;
        ctx.lineWidth = Math.max(7, bannerFontSize * 0.23);
        ctx.strokeStyle = '#ffffff';
        ctx.strokeText(this.banner.text, 0, 0);

        // 暖金橙蜜桃糖果渐变填充
        ctx.shadowColor = 'transparent';
        const grad = ctx.createLinearGradient(0, -bannerFontSize * 0.55, 0, bannerFontSize * 0.55);
        grad.addColorStop(0, '#fde047');
        grad.addColorStop(0.45, '#fb923c');
        grad.addColorStop(1, '#f43f5e');
        ctx.fillStyle = grad;
        ctx.fillText(this.banner.text, 0, 0);

        // 两侧矢量四角星闪烁点缀（替代旧版 🎉 Emoji）
        const starPulse = 0.88 + 0.16 * Math.sin(elapsed * 0.018);
        const sideX = bannerTextW / 2 + 20;
        drawFourPointStar(ctx, -sideX, -8, 12 * starPulse, '#facc15', '#ffffff');
        drawFourPointStar(ctx, sideX, -10, 11 * starPulse, '#fb7185', '#ffffff');
        drawFourPointStar(ctx, -sideX + 10, 14, 6.5 * starPulse, '#38bdf8', '#ffffff');
        drawFourPointStar(ctx, sideX - 8, 13, 6.5 * starPulse, '#4ade80', '#ffffff');

        ctx.restore();
      }
    }
  }
}

/**
 * 绘制右上角连击徽章（暖橙金渐变胶囊，文案精简为 "X 连破"）
 * @param drawStreakIcon 可选回调，用于绘制 3D 小火苗图标 drawUiIcon(ctx, 'streak', ix, iy, 16)
 */
export function drawComboBadge(
  ctx: CanvasRenderingContext2D,
  rightEdgeX: number,
  centerY: number,
  comboCount: number,
  drawStreakIcon?: (ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) => void
): void {
  if (comboCount < 2) return;
  const label = `${comboCount} 连破`;
  ctx.save();
  ctx.font = `800 13px ${FONT_FAMILY}`;
  const textW = ctx.measureText(label).width;
  const iconSpace = 18;
  const pillW = textW + iconSpace + 22;
  const pillH = 26;
  const leftX = rightEdgeX - pillW;

  ctx.shadowColor = 'rgba(234, 88, 12, 0.25)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 2;
  const grad = ctx.createLinearGradient(leftX, centerY - pillH / 2, rightEdgeX, centerY + pillH / 2);
  grad.addColorStop(0, '#fb923c');
  grad.addColorStop(1, '#f59e0b');
  ctx.fillStyle = grad;
  drawRoundRectPath(ctx, leftX, centerY - pillH / 2, pillW, pillH, pillH / 2);
  ctx.fill();

  ctx.shadowColor = 'transparent';
  if (drawStreakIcon) {
    drawStreakIcon(ctx, leftX + 16, centerY, 16);
  }
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, leftX + 27, centerY + 0.5);
  ctx.restore();
}

export const floatingText = new FloatingTextManager();
