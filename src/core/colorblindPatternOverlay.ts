/**
 * Balanced Vector Pattern Overlay for Colorblind / Texture Mode (v1.5.3 · 40% Sweet-Spot)
 * Strictly compliant: NO native roundRect, NO Canvas Emoji, 0 KB image asset overhead.
 *
 * Renders 10 distinct geometric textures at 40% ivory foreground + 14% cocoa shadow
 * with refined stroke weights (0.85x) so similar pastel tiles stay easy to tell apart
 * without competing with 3D pet portraits or white X exclusion marks.
 */

function traceTileClip(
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

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rOut: number,
  rIn: number
): void {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 4;
    const rr = i % 2 === 0 ? rOut : rIn;
    const px = cx + Math.cos(ang) * rr;
    const py = cy + Math.sin(ang) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawMiniHeart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number
): void {
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.85);
  ctx.bezierCurveTo(cx - s * 1.25, cy + s * 0.1, cx - s * 1.15, cy - s * 0.85, cx, cy - s * 0.22);
  ctx.bezierCurveTo(cx + s * 1.15, cy - s * 0.85, cx + s * 1.25, cy + s * 0.1, cx, cy + s * 0.85);
  ctx.closePath();
}

function renderPatternPass(
  ctx: CanvasRenderingContext2D,
  idx: number,
  half: number,
  cellSize: number,
  strokeColor: string,
  fillColor: string,
  dx: number,
  dy: number
): void {
  const ws = 0.85;
  ctx.save();
  ctx.translate(dx, dy);
  ctx.strokeStyle = strokeColor;
  ctx.fillStyle = fillColor;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (idx) {
    case 0: {
      // 0: 青苹果绿 -> 宽斜条纹 (///)
      const step = Math.max(10, cellSize * 0.28);
      ctx.lineWidth = Math.max(1.8, cellSize * 0.068 * ws);
      ctx.beginPath();
      for (let d = -cellSize; d <= cellSize; d += step) {
        ctx.moveTo(-half + d, half);
        ctx.lineTo(half + d, -half);
      }
      ctx.stroke();
      break;
    }
    case 1: {
      // 1: 葡萄软糖 -> 四角星芒
      const rBig = cellSize * 0.23;
      drawFourPointStar(ctx, 0, -cellSize * 0.03, rBig, rBig * 0.36);
      ctx.fill();
      const off = cellSize * 0.27;
      const rSm = cellSize * 0.095;
      drawFourPointStar(ctx, -off, -off, rSm, rSm * 0.38);
      ctx.fill();
      drawFourPointStar(ctx, off, off - cellSize * 0.04, rSm, rSm * 0.38);
      ctx.fill();
      break;
    }
    case 2: {
      // 2: 晴空天蓝 -> 三道波浪线
      const amp = Math.max(2.5, cellSize * 0.075);
      const rows = [-cellSize * 0.24, -cellSize * 0.02, cellSize * 0.2];
      ctx.lineWidth = Math.max(1.7, cellSize * 0.058 * ws);
      for (const ry of rows) {
        ctx.beginPath();
        ctx.moveTo(-half - 2, ry);
        ctx.quadraticCurveTo(-half * 0.5, ry - amp * 1.4, 0, ry);
        ctx.quadraticCurveTo(half * 0.5, ry + amp * 1.4, half + 2, ry);
        ctx.stroke();
      }
      break;
    }
    case 3: {
      // 3: 柠檬奶黄 -> 梅花波点阵列
      const rDot = Math.max(2.2, cellSize * 0.078);
      const off = cellSize * 0.24;
      const pts: Array<[number, number]> = [
        [0, -cellSize * 0.03],
        [-off, -off],
        [off, -off],
        [-off, off - cellSize * 0.05],
        [off, off - cellSize * 0.05],
      ];
      for (const [px, py] of pts) {
        ctx.beginPath();
        ctx.arc(px, py, rDot, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 4: {
      // 4: 樱花粉糖 -> 手绘实心小爱心（零 Emoji）
      const hs = Math.max(4.2, cellSize * 0.145);
      drawMiniHeart(ctx, 0, -cellSize * 0.03, hs);
      ctx.fill();
      const off = cellSize * 0.27;
      const sm = hs * 0.48;
      drawMiniHeart(ctx, -off, -off + 1, sm);
      ctx.fill();
      drawMiniHeart(ctx, off, off - cellSize * 0.06, sm);
      ctx.fill();
      break;
    }
    case 5: {
      // 5: 焦糖鲜橙 -> 正交井字网格 (#)
      const off = cellSize * 0.18;
      ctx.lineWidth = Math.max(1.7, cellSize * 0.055 * ws);
      ctx.beginPath();
      ctx.moveTo(-off, -half);
      ctx.lineTo(-off, half);
      ctx.moveTo(off, -half);
      ctx.lineTo(off, half);
      ctx.moveTo(-half, -off - 1);
      ctx.lineTo(half, -off - 1);
      ctx.moveTo(-half, off - 1);
      ctx.lineTo(half, off - 1);
      ctx.stroke();
      break;
    }
    case 6: {
      // 6: 草莓珊瑚 -> 双层菱形格
      const r1 = cellSize * 0.31;
      const r2 = cellSize * 0.15;
      ctx.lineWidth = Math.max(1.7, cellSize * 0.058 * ws);
      for (const r of [r1, r2]) {
        ctx.beginPath();
        ctx.moveTo(0, -r - cellSize * 0.03);
        ctx.lineTo(r, -cellSize * 0.03);
        ctx.lineTo(0, r - cellSize * 0.03);
        ctx.lineTo(-r, -cellSize * 0.03);
        ctx.closePath();
        ctx.stroke();
      }
      break;
    }
    case 7: {
      // 7: 薄荷苏打 -> 水平粗条纹
      const ys = [-cellSize * 0.25, -cellSize * 0.03, cellSize * 0.19];
      ctx.lineWidth = Math.max(2.0, cellSize * 0.072 * ws);
      ctx.beginPath();
      for (const y of ys) {
        ctx.moveTo(-half, y);
        ctx.lineTo(half, y);
      }
      ctx.stroke();
      break;
    }
    case 8: {
      // 8: 蓝莓气泡 -> 同心圆环
      const cy = -cellSize * 0.03;
      ctx.lineWidth = Math.max(1.7, cellSize * 0.058 * ws);
      ctx.beginPath();
      ctx.arc(0, cy, cellSize * 0.27, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, cy, cellSize * 0.12, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 9:
    default: {
      // 9: 奶茶太妃 -> 双层折线人字纹
      const amp = Math.max(4, cellSize * 0.13);
      const ys = [-cellSize * 0.14, cellSize * 0.12];
      ctx.lineWidth = Math.max(1.8, cellSize * 0.06 * ws);
      for (const y of ys) {
        ctx.beginPath();
        ctx.moveTo(-half + 2, y + amp * 0.5);
        ctx.lineTo(-half * 0.35, y - amp * 0.5);
        ctx.lineTo(0, y + amp * 0.5);
        ctx.lineTo(half * 0.35, y - amp * 0.5);
        ctx.lineTo(half - 2, y + amp * 0.5);
        ctx.stroke();
      }
      break;
    }
  }

  ctx.restore();
}

/**
 * Draws a balanced 40% dual-tone geometric pattern inside the jelly tile face.
 * Expects ctx origin to already be translated to the tile center (0, 0).
 */
export function drawColorblindPatternOverlay(
  ctx: CanvasRenderingContext2D,
  regionId: number,
  cellSize: number
): void {
  const idx = ((regionId % 10) + 10) % 10;
  const pad = Math.max(3, Math.round(cellSize * 0.07));
  const topW = cellSize - pad * 2;
  const topH = cellSize - pad * 2 - Math.max(3, Math.round(cellSize * 0.07));
  const x = -cellSize / 2 + pad;
  const y = -cellSize / 2 + pad;
  const half = cellSize / 2;

  ctx.save();
  traceTileClip(ctx, x, y, topW, topH, Math.max(6, cellSize * 0.16));
  ctx.clip();

  // Pass 1: Soft dark-cocoa shadow (14%) for clean figure-ground contrast on pastel tiles
  renderPatternPass(
    ctx,
    idx,
    half,
    cellSize,
    'rgba(42, 26, 16, 0.14)',
    'rgba(42, 26, 16, 0.13)',
    1.0,
    1.2
  );

  // Pass 2: Balanced ivory foreground (40%) — clear at a glance, never competes with pets or X
  renderPatternPass(
    ctx,
    idx,
    half,
    cellSize,
    'rgba(255, 255, 255, 0.40)',
    'rgba(255, 255, 255, 0.39)',
    0,
    0
  );

  ctx.restore();
}
