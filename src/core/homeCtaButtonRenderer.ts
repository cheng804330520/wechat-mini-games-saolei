/**
 * 猫猫藏哪啦 v1.3.0 — 主界面「第 X 关 / 继续第 X 关」3D 果冻立体主按钮标准件
 *
 * 视觉升级：
 * 1. 告别生硬矩形白块高光与拥挤单行文字；
 * 2. 温暖 3D 果冻厚底立体按钮 + 柔和顶部弧形高光 + 3.6s 优雅流光扫过 + 微呼吸弹性；
 * 3. 主次清晰的双层信息排版：大号粗圆体「第 27 关」（或「继续第 27 关」）+ 右侧精致微胶囊「[3D闪电] -2」；
 * 4. 100% 手写 quadraticCurveTo 圆角路径，零原生 ctx.roundRect 兼容风险，零 Emoji 缺字。
 */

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

export interface HomeCtaButtonOptions {
  /** 按钮中心 X */
  cx: number;
  /** 按钮中心 Y */
  cy: number;
  /** 按钮宽度（建议 228~252） */
  width?: number;
  /** 按钮高度（建议 56~60） */
  height?: number;
  /** 主文案，如 "第 27 关" 或 "继续第 27 关" */
  label: string;
  /** 体力消耗数字（默认 2，传 0 时隐藏右侧体力徽章） */
  staminaCost?: number;
  /** 当前时间戳（用于柔和呼吸与流光动画） */
  nowMs: number;
  /** 是否处于按下状态 */
  pressed?: boolean;
  /** 可选：绘制 3D 闪电图标回调 (ctx, ix, iy, size) => drawUiIcon(ctx, 'energy', ix, iy, size) */
  drawEnergyIcon?: (ctx: CanvasRenderingContext2D, ix: number, iy: number, size: number) => void;
}

/**
 * 绘制升级版 3D 果冻立体主开始按钮，返回按钮包围盒供点击热区复用
 */
export function drawHomeCtaButton(
  ctx: CanvasRenderingContext2D,
  opts: HomeCtaButtonOptions
): { x: number; y: number; w: number; h: number } {
  const w = opts.width ?? 238;
  const h = opts.height ?? 58;
  const staminaCost = opts.staminaCost ?? 2;
  const pressed = Boolean(opts.pressed);

  // 极轻柔的呼吸微弹动（按下时取消呼吸并下沉 3px）
  const breath = pressed ? 0 : Math.sin(opts.nowMs * 0.0032) * 0.015;
  const scale = pressed ? 0.97 : 1 + breath;
  const pressOffsetY = pressed ? 3 : 0;
  const lipH = pressed ? 2.5 : 5.5;
  const radius = h / 2;

  ctx.save();
  ctx.translate(opts.cx, opts.cy + pressOffsetY);
  ctx.scale(scale, scale);

  const left = -w / 2;
  const top = -h / 2;

  // 1. 底部暖橘柔光投影
  ctx.save();
  ctx.shadowColor = 'rgba(234, 88, 12, 0.30)';
  ctx.shadowBlur = pressed ? 8 : 16;
  ctx.shadowOffsetY = pressed ? 3 : 7;
  ctx.fillStyle = '#c2410c';
  roundRectPath(ctx, left, top + lipH, w, h, radius);
  ctx.fill();
  ctx.restore();

  // 2. 3D 立体厚底唇边（纯色暖深橘，呈现按压厚度）
  const lipGrad = ctx.createLinearGradient(left, top + lipH, left + w, top + h + lipH);
  lipGrad.addColorStop(0, '#c2410c');
  lipGrad.addColorStop(0.5, '#d9480f');
  lipGrad.addColorStop(1, '#b45309');
  ctx.fillStyle = lipGrad;
  roundRectPath(ctx, left, top + lipH, w, h, radius);
  ctx.fill();

  // 3. 主按钮糖果暖橙金渐变面
  const bodyGrad = ctx.createLinearGradient(0, top, 0, top + h);
  bodyGrad.addColorStop(0, '#ffb84d');
  bodyGrad.addColorStop(0.45, '#ff8a1f');
  bodyGrad.addColorStop(1, '#f05a0c');
  ctx.fillStyle = bodyGrad;
  roundRectPath(ctx, left, top, w, h, radius);
  ctx.fill();

  // 4. 按钮内部裁切：柔和顶部月牙高光 + 3.6s 丝滑斜向扫光
  ctx.save();
  roundRectPath(ctx, left, top, w, h, radius);
  ctx.clip();

  // 顶部柔和高光（弧形渐变，彻底告别旧版生硬白框）
  const sheenGrad = ctx.createLinearGradient(0, top, 0, top + h * 0.52);
  sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0.44)');
  sheenGrad.addColorStop(0.65, 'rgba(255, 255, 255, 0.10)');
  sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sheenGrad;
  ctx.beginPath();
  ctx.ellipse(0, top + h * 0.10, w * 0.46, h * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();

  // 每 3.6 秒优雅流光斜扫一次
  const shimmerCycle = (opts.nowMs % 3600) / 3600;
  if (shimmerCycle < 0.24) {
    const p = shimmerCycle / 0.24; // 0..1
    const sx = left - 60 + (w + 120) * p;
    const sGrad = ctx.createLinearGradient(sx - 28, top, sx + 28, top + h);
    sGrad.addColorStop(0, 'rgba(255,255,255,0)');
    sGrad.addColorStop(0.5, 'rgba(255,255,255,0.28)');
    sGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sGrad;
    ctx.beginPath();
    ctx.moveTo(sx - 18, top);
    ctx.lineTo(sx + 22, top);
    ctx.lineTo(sx - 2, top + h);
    ctx.lineTo(sx - 42, top + h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 5. 极细外圈暖白亮边（提升果冻通透感）
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(255, 247, 237, 0.65)';
  roundRectPath(ctx, left + 0.8, top + 0.8, w - 1.6, h - 1.6, radius - 0.8);
  ctx.stroke();

  // 6. 主次清晰的双层排版：「第 27 关」大号主字 + 右侧精致「⚡-2」微胶囊
  const mainFontSize = opts.label.length >= 6 ? 20 : 22;
  ctx.font = `900 ${mainFontSize}px ${FONT_FAMILY}`;
  const labelW = ctx.measureText(opts.label).width;

  const hasCost = staminaCost > 0;
  const costText = `-${staminaCost}`;
  ctx.font = `800 13px ${FONT_FAMILY}`;
  const costTextW = hasCost ? ctx.measureText(costText).width : 0;
  const pillW = hasCost ? costTextW + 30 : 0;
  const pillH = 26;
  const gap = hasCost ? 10 : 0;

  const totalW = labelW + gap + pillW;
  const startX = -totalW / 2;

  // 主标题（纯白粗圆体 + 柔和暖棕底部文字投影）
  ctx.save();
  ctx.font = `900 ${mainFontSize}px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(154, 52, 18, 0.42)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(opts.label, startX, 1);
  ctx.restore();

  // 右侧体力消耗微胶囊
  if (hasCost) {
    const px = startX + labelW + gap;
    const py = -pillH / 2;
    ctx.save();
    ctx.fillStyle = 'rgba(124, 45, 18, 0.28)';
    roundRectPath(ctx, px, py, pillW, pillH, pillH / 2);
    ctx.fill();

    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255, 237, 213, 0.35)';
    ctx.stroke();

    if (opts.drawEnergyIcon) {
      opts.drawEnergyIcon(ctx, px + 13, 0, 15);
    } else {
      // 极简矢量闪电兜底（零 Emoji 依赖）
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(px + 14, -6);
      ctx.lineTo(px + 9, 1);
      ctx.lineTo(px + 13, 1);
      ctx.lineTo(px + 11, 6.5);
      ctx.lineTo(px + 17, -1);
      ctx.lineTo(px + 13, -1);
      ctx.closePath();
      ctx.fill();
    }

    ctx.font = `800 13px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fff7ed';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(costText, px + 22, 0.5);
    ctx.restore();
  }

  ctx.restore();

  return {
    x: opts.cx - w / 2,
    y: opts.cy - h / 2,
    w,
    h: h + lipH,
  };
}
