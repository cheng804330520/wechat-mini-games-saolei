/**
 * 猫猫藏哪啦 v1.2.1 — 局内顶部三段规则条（全关卡常驻 + 3D果冻微缩图示升级版，零发挥标准件）
 *
 * 特点：
 * 1. 全关卡常驻显示，保持顶部状态栏与棋盘之间的黄金视觉平衡；
 * 2. 外框升级为与新 3D 图标 / 磨砂飘字一致的「柔白磨砂胶囊 + 轻投影」质感；
 * 3. 三组 3×3 微缩示意格升级为圆角果冻块风格，中心支持直接绘制玩家当前穿戴的萌宠头像（无头像时自动画软萌猫爪圆点），
 *    彻底告别锯齿硬边方块与杂乱字体。
 */

const FONT_FAMILY = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';

function roundRect(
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

function drawMicroCross(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - r, cy - r);
  ctx.lineTo(cx + r, cy + r);
  ctx.moveTo(cx + r, cy - r);
  ctx.lineTo(cx - r, cy + r);
  ctx.stroke();
  ctx.restore();
}

function drawMiniJellyGrid(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  gridSize: number,
  kind: 'region' | 'rowcol' | 'adjacent',
  petAvatar?: CanvasImageSource | null
): void {
  const gap = 1.6;
  const cell = (gridSize - gap * 2) / 3;
  const r = Math.max(2, cell * 0.28);

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const cx = left + col * (cell + gap);
      const cy = top + row * (cell + gap);
      let fill = '#f1f5f9';
      let isPet = false;
      let hasX = false;
      let xColor = 'rgba(15, 23, 42, 0.55)';

      if (kind === 'region') {
        const inGreen = (row === 0) || (row === 1 && col === 0);
        fill = inGreen ? '#4ade80' : '#fde047';
        isPet = row === 0 && col === 0;
        hasX = inGreen && !isPet;
        xColor = '#14532d';
      } else if (kind === 'rowcol') {
        const inCross = row === 1 || col === 1;
        fill = inCross ? '#38bdf8' : '#e0f2fe';
        isPet = row === 1 && col === 1;
        hasX = inCross && !isPet;
        xColor = '#0c4a6e';
      } else {
        isPet = row === 1 && col === 1;
        fill = isPet ? '#fed7aa' : '#ffedd5';
        hasX = !isPet;
        xColor = '#9a3412';
      }

      // 迷你圆角果冻块 + 顶部微高光
      ctx.save();
      ctx.fillStyle = fill;
      roundRect(ctx, cx, cy, cell, cell, r);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
      roundRect(ctx, cx + 0.8, cy + 0.6, cell - 1.6, cell * 0.36, r * 0.7);
      ctx.fill();

      const midX = cx + cell / 2;
      const midY = cy + cell / 2;

      if (isPet) {
        if (petAvatar) {
          ctx.drawImage(petAvatar, cx - 0.8, cy - 0.8, cell + 1.6, cell + 1.6);
        } else {
          ctx.fillStyle = '#fb923c';
          ctx.beginPath();
          ctx.arc(midX, midY, cell * 0.34, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (hasX) {
        drawMicroCross(ctx, midX, midY, cell * 0.22, xColor);
      }
      ctx.restore();
    }
  }
}

export interface RuleBarOptions {
  x: number;
  y: number;
  width: number;
  height?: number;
  /** 玩家当前穿戴的萌宠 _open 图片（可选，传入后微缩示意格会直接显示玩家自己的萌宠） */
  petAvatar?: CanvasImageSource | null;
}

/**
 * 绘制升级版三段规则条（建议全关卡常驻，放在顶部状态栏与棋盘正中间）
 */
export function drawPolishedRuleBar(
  ctx: CanvasRenderingContext2D,
  opts: RuleBarOptions
): void {
  const { x, y, width, petAvatar } = opts;
  const height = opts.height ?? 44;
  const radius = height / 2;

  ctx.save();

  // 1. 柔白磨砂浮雕胶囊底（与新 3D 图标、磨砂白飘字视觉 100% 统一）
  ctx.shadowColor = 'rgba(15, 23, 42, 0.06)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  roundRect(ctx, x, y, width, height, radius);
  ctx.fill();

  // 2. 柔和浅青蓝细描边（告别厚重灰蓝底边）
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(148, 197, 178, 0.42)';
  ctx.stroke();

  // 3. 三栏均分布局
  const items: Array<{ kind: 'region' | 'rowcol' | 'adjacent'; pre: string; hi: string; post: string }> = [
    { kind: 'region', pre: '每色块', hi: '1只', post: '' },
    { kind: 'rowcol', pre: '每行每列', hi: '1只', post: '' },
    { kind: 'adjacent', pre: '周围', hi: '8格', post: '不碰' },
  ];

  const colW = width / 3;
  const gridSize = Math.min(26, height - 16);
  const fontSize = width < 330 ? 11.5 : 12.5;

  items.forEach((it, idx) => {
    const colLeft = x + idx * colW;

    // 极细竖向分隔线
    if (idx > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(colLeft, y + 11);
      ctx.lineTo(colLeft, y + height - 11);
      ctx.stroke();
      ctx.restore();
    }

    // 计算「微缩图 + 文案」整体居中
    ctx.font = `700 ${fontSize}px ${FONT_FAMILY}`;
    const wPre = ctx.measureText(it.pre).width;
    const wHi = ctx.measureText(it.hi).width;
    const wPost = ctx.measureText(it.post).width;
    const textTotalW = wPre + wHi + wPost;
    const gap = 5;
    const contentW = gridSize + gap + textTotalW;
    const startX = colLeft + (colW - contentW) / 2;
    const gridTop = y + (height - gridSize) / 2;

    drawMiniJellyGrid(ctx, startX, gridTop, gridSize, it.kind, petAvatar);

    // 精致双色排版：关键词（1只 / 8格）用暖翡翠色轻强调
    let tx = startX + gridSize + gap;
    const ty = y + height / 2 + 0.5;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    if (it.pre) {
      ctx.fillStyle = '#334155';
      ctx.fillText(it.pre, tx, ty);
      tx += wPre;
    }
    if (it.hi) {
      ctx.fillStyle = '#0f766e';
      ctx.fillText(it.hi, tx, ty);
      tx += wHi;
    }
    if (it.post) {
      ctx.fillStyle = '#334155';
      ctx.fillText(it.post, tx, ty);
    }
  });

  ctx.restore();
}
