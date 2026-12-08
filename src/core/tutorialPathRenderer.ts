/**
 * 猫猫藏哪啦 v1.4.0 — 第 1 关新手划动引导「圆润流光轨迹」渲染标准件
 *
 * 解决旧版“蓝色直角虚线画在蓝色果冻块上看不清且生硬”问题：
 * 1. 所有拐点自动用 quadraticCurveTo 渲染圆润弧角（告别丑直角）；
 * 2. 采用「深色半透明柔影衬底 + 高对比纯白粗圆滑轨 + 暖金流动光点 + 呼吸箭头」三层高对比设计，
 *    无论底层是蓝色、黄色、粉色、绿色还是紫色果冻块，100% 一眼清晰且高级！
 */

export interface GridPoint {
  x: number;
  y: number;
}

/**
 * 绘制圆润转角 + 流动发光点的高对比划动引导轨迹
 * @param points 按顺序经过的格子中心坐标数组（至少 2 个点）
 * @param nowMs 当前时间戳（用于柔和流动光点）
 */
export function drawPolishedTutorialSwipePath(
  ctx: CanvasRenderingContext2D,
  points: GridPoint[],
  nowMs: number
): void {
  if (!points || points.length < 2) return;

  // 构造圆润圆弧转角路径
  const buildSmoothPath = (c: CanvasRenderingContext2D) => {
    c.beginPath();
    c.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length - 1; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const next = points[i + 1];

      const v1x = prev.x - curr.x;
      const v1y = prev.y - curr.y;
      const v2x = next.x - curr.x;
      const v2y = next.y - curr.y;
      const len1 = Math.hypot(v1x, v1y) || 1;
      const len2 = Math.hypot(v2x, v2y) || 1;
      const cornerR = Math.min(20, len1 * 0.36, len2 * 0.36);

      const p1x = curr.x + (v1x / len1) * cornerR;
      const p1y = curr.y + (v1y / len1) * cornerR;
      const p2x = curr.x + (v2x / len2) * cornerR;
      const p2y = curr.y + (v2y / len2) * cornerR;

      c.lineTo(p1x, p1y);
      c.quadraticCurveTo(curr.x, curr.y, p2x, p2y);
    }
    const last = points[points.length - 1];
    c.lineTo(last.x, last.y);
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 1. 底层深色柔光外衬（保证在亮黄、天蓝、浅粉等任意浅色果冻块上都 100% 清晰凸显）
  buildSmoothPath(ctx);
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.36)';
  ctx.lineWidth = 10;
  ctx.stroke();

  // 2. 中层纯净柔白流动圆点轨道
  buildSmoothPath(ctx);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.lineWidth = 5.5;
  ctx.setLineDash([12, 10]);
  ctx.lineDashOffset = -(nowMs * 0.045) % 22;
  ctx.stroke();

  // 3. 顶层暖金点缀微光
  buildSmoothPath(ctx);
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([6, 16]);
  ctx.lineDashOffset = -(nowMs * 0.045) % 22;
  ctx.stroke();
  ctx.setLineDash([]);

  // 4. 起点发光小圆珠
  const p0 = points[0];
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(15, 23, 42, 0.35)';
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.arc(p0.x, p0.y, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fb923c';
  ctx.beginPath();
  ctx.arc(p0.x, p0.y, 3.6, 0, Math.PI * 2);
  ctx.fill();

  // 5. 终点清晰方向箭头
  const pEnd = points[points.length - 1];
  const pPrev = points[points.length - 2];
  const ang = Math.atan2(pEnd.y - pPrev.y, pEnd.x - pPrev.x);
  ctx.save();
  ctx.translate(pEnd.x, pEnd.y);
  ctx.rotate(ang);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(9, 0);
  ctx.lineTo(-6, -8);
  ctx.lineTo(-3, 0);
  ctx.lineTo(-6, 8);
  ctx.closePath();
  ctx.stroke();
  ctx.fill();
  ctx.restore();

  ctx.restore();
}
