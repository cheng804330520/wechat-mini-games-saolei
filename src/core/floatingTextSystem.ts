/**
 * 猫猫藏哪啦 v1.2.1 — 局内飘字、连击徽章与通关大字统一渲染器（零发挥标准件）
 *
 * 解决：
 * 1. 同屏飘字最多保留 2 条，通关瞬间自动清空所有残留普通飘字，杜绝 5 层字打架；
 * 2. 绘制前按 measureText() 强制限制 x 在屏幕安全边距 [pillW/2 + 16, canvasW - pillW/2 - 16]，绝不裁切；
 * 3. 统一治愈软萌视觉：磨砂柔白小胶囊（告别粗白描边紫字）+ 暖橙金连击徽章 + 糖果立体通关大字。
 */

export type ChipTone = 'clear' | 'praise' | 'warn';

interface FloatingChip {
  x: number;
  y: number;
  text: string;
  tone: ChipTone;
  bornAt: number;
  durationMs: number;
}

interface VictoryBanner {
  text: string;
  bornAt: number;
  durationMs: number;
}

const FONT_FAMILY = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';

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

export class FloatingTextManager {
  private chips: FloatingChip[] = [];
  private banner: VictoryBanner | null = null;

  /**
   * 触发一条简洁的磨砂白胶囊飘字（如 "清格 +5"、"超棒!"）
   * 同屏最多保留 2 条，旧飘字自动加速退场
   */
  public spawnChip(
    x: number,
    y: number,
    text: string,
    tone: ChipTone = 'clear',
    nowMs: number = Date.now()
  ): void {
    // 清理可能带入的原生彩虹 Emoji 与多余空格
    const cleanText = text.replace(/[🌈🎉✨]/g, '').trim();
    if (!cleanText) return;

    // 若当前已有通关大字，不再叠加杂乱小飘字
    if (this.banner && nowMs - this.banner.bornAt < this.banner.durationMs) return;

    // 限制同屏最多 2 条：超过时淘汰最早的一条
    while (this.chips.length >= 2) {
      this.chips.shift();
    }
    // 让前一条稍微加速淡出，减少重叠
    if (this.chips.length === 1) {
      const prev = this.chips[0];
      prev.durationMs = Math.min(prev.durationMs, (nowMs - prev.bornAt) + 320);
    }

    this.chips.push({
      x,
      y,
      text: cleanText,
      tone,
      bornAt: nowMs,
      durationMs: 920,
    });
  }

  /**
   * 触发通关大字（自动清空所有残留小飘字，只留干净主视觉！）
   */
  public triggerVictoryBanner(text: string = '太棒啦!', nowMs: number = Date.now()): void {
    this.chips = [];
    this.banner = {
      text,
      bornAt: nowMs,
      durationMs: 1350,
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
    // 1. 渲染磨砂白圆角胶囊飘字（强制屏幕安全边距，绝不裁切）
    for (let i = this.chips.length - 1; i >= 0; i--) {
      const c = this.chips[i];
      const elapsed = nowMs - c.bornAt;
      if (elapsed >= c.durationMs) {
        this.chips.splice(i, 1);
        continue;
      }
      const t = Math.max(0, Math.min(1, elapsed / c.durationMs));
      // 弹性入场 + 平滑上浮 + 尾段淡出
      const pop = t < 0.18 ? 0.76 + 0.28 * (t / 0.18) : t < 0.30 ? 1.04 - 0.04 * ((t - 0.18) / 0.12) : 1.0;
      const alpha = t < 0.12 ? t / 0.12 : t > 0.72 ? (1 - t) / 0.28 : 1.0;
      const driftY = -28 * (1 - Math.pow(1 - t, 2));

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.font = `700 15px ${FONT_FAMILY}`;
      const textW = ctx.measureText(c.text).width;
      const pillW = textW + 24;
      const pillH = 30;

      // 强制安全边距 16px，绝不飞出左右边缘
      const safeX = Math.max(pillW / 2 + 16, Math.min(canvasW - pillW / 2 - 16, c.x));
      const safeY = Math.max(96, Math.min(canvasH - 130, c.y + driftY));

      ctx.translate(safeX, safeY);
      ctx.scale(pop, pop);

      // 磨砂白胶囊底 + 极轻柔阴影
      ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      drawRoundRectPath(ctx, -pillW / 2, -pillH / 2, pillW, pillH, pillH / 2);
      ctx.fill();

      // 细边高光
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 1.2;
      ctx.strokeStyle =
        c.tone === 'clear'
          ? 'rgba(34, 197, 94, 0.35)'
          : c.tone === 'praise'
            ? 'rgba(249, 115, 22, 0.35)'
            : 'rgba(239, 68, 68, 0.35)';
      ctx.stroke();

      // 清晰高对比圆体字
      ctx.fillStyle =
        c.tone === 'clear' ? '#15803d' : c.tone === 'praise' ? '#ea580c' : '#dc2626';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(c.text, 0, 1);
      ctx.restore();
    }

    // 2. 渲染通关立体糖果大字（带柔光衬底，不被背景彩带糊住）
    if (this.banner) {
      const elapsed = nowMs - this.banner.bornAt;
      if (elapsed >= this.banner.durationMs) {
        this.banner = null;
      } else {
        const t = elapsed / this.banner.durationMs;
        const scale =
          t < 0.16
            ? 0.55 + 0.58 * (t / 0.16)
            : t < 0.28
              ? 1.13 - 0.13 * ((t - 0.16) / 0.12)
              : 1.0;
        const alpha = t < 0.10 ? t / 0.10 : t > 0.80 ? (1 - t) / 0.20 : 1.0;
        const cx = canvasW / 2;
        const cy = canvasH * 0.44;

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

        // 柔和径向亮白衬底光晕，把文字从彩带与棋盘中干净托出来
        const glow = ctx.createRadialGradient(cx, cy, 12, cx, cy, 138);
        glow.addColorStop(0, 'rgba(255, 251, 235, 0.88)');
        glow.addColorStop(0.55, 'rgba(255, 251, 235, 0.45)');
        glow.addColorStop(1, 'rgba(255, 251, 235, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, 138, 0, Math.PI * 2);
        ctx.fill();

        ctx.translate(cx, cy);
        ctx.scale(scale, scale);
        ctx.font = `900 44px ${FONT_FAMILY}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';

        // 第一层：柔和暖棕投影 + 纯白粗描边
        ctx.shadowColor = 'rgba(154, 52, 18, 0.28)';
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 5;
        ctx.lineWidth = 9;
        ctx.strokeStyle = '#ffffff';
        ctx.strokeText(this.banner.text, 0, 0);

        // 第二层：暖金橙糖果渐变填充
        ctx.shadowColor = 'transparent';
        const grad = ctx.createLinearGradient(0, -24, 0, 24);
        grad.addColorStop(0, '#fde047');
        grad.addColorStop(0.45, '#fb923c');
        grad.addColorStop(1, '#ea580c');
        ctx.fillStyle = grad;
        ctx.fillText(this.banner.text, 0, 0);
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
