/**
 * 猫猫藏哪啦 v1.3.2 — 6 套治愈底纹主题引擎 + 实时窗口预览标准件（零图片体积、纯 Canvas 2D 矢量）
 *
 * 解决：
 * 1. 旧版 6 种底色只是单调圆点换色 -> 升级为 6 套专属治愈底纹：
 *    0 薄荷青（猫爪印） / 1 晴空蓝（软云朵） / 2 樱花粉（樱花瓣） /
 *    3 芋泥紫（星月芒） / 4 奶油杏（暖菱格） / 5 抹茶森（小嫩叶）
 * 2. 旧版切换底色被图鉴弹窗挡住看不到效果 -> 点击任意色块弹出「主题实时预览窗」，
 *    直接用玩家当前穿戴的 3D 萌宠 + 真实渐变底纹渲染迷你主界面预览，支持左右切主题与一键应用！
 */

const FONT_FAMILY = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';

export interface HitBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type ThemePatternKind = 'paw' | 'cloud' | 'sakura' | 'star_moon' | 'diamond' | 'leaf';

export interface HomeThemeDef {
  index: number;
  id: string;
  name: string;
  subtitle: string;
  bgTop: string;
  bgBottom: string;
  patternColor: string;
  swatchBorder: string;
  pattern: ThemePatternKind;
}

export const HOME_THEMES: HomeThemeDef[] = [
  {
    index: 0,
    id: 'mint',
    name: '薄荷奶绿',
    subtitle: '治愈猫爪底纹',
    bgTop: '#f0fdf4',
    bgBottom: '#dcfce7',
    patternColor: 'rgba(34, 197, 94, 0.11)',
    swatchBorder: '#22c55e',
    pattern: 'paw',
  },
  {
    index: 1,
    id: 'sky',
    name: '晴空云朵',
    subtitle: '软绵浮云底纹',
    bgTop: '#f0f9ff',
    bgBottom: '#dbeafe',
    patternColor: 'rgba(56, 189, 248, 0.14)',
    swatchBorder: '#38bdf8',
    pattern: 'cloud',
  },
  {
    index: 2,
    id: 'pink',
    name: '樱花蜜桃',
    subtitle: '浪漫花瓣底纹',
    bgTop: '#fff1f2',
    bgBottom: '#fce7f3',
    patternColor: 'rgba(244, 114, 182, 0.13)',
    swatchBorder: '#f472b6',
    pattern: 'sakura',
  },
  {
    index: 3,
    id: 'lavender',
    name: '芋泥星梦',
    subtitle: '微光星月底纹',
    bgTop: '#f5f3ff',
    bgBottom: '#ede9fe',
    patternColor: 'rgba(139, 92, 246, 0.12)',
    swatchBorder: '#8b5cf6',
    pattern: 'star_moon',
  },
  {
    index: 4,
    id: 'cream',
    name: '奶油暖阳',
    subtitle: '温柔菱格底纹',
    bgTop: '#fffbeb',
    bgBottom: '#fef3c7',
    patternColor: 'rgba(245, 158, 11, 0.12)',
    swatchBorder: '#f59e0b',
    pattern: 'diamond',
  },
  {
    index: 5,
    id: 'forest',
    name: '抹茶森语',
    subtitle: '清新嫩叶底纹',
    bgTop: '#ecfdf5',
    bgBottom: '#d1fae5',
    patternColor: 'rgba(16, 185, 129, 0.13)',
    swatchBorder: '#10b981',
    pattern: 'leaf',
  },
];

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

function drawMotif(
  ctx: CanvasRenderingContext2D,
  kind: ThemePatternKind,
  cx: number,
  cy: number,
  size: number,
  rot: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  const r = size * 0.5;

  if (kind === 'paw') {
    // 软萌小猫爪印
    ctx.beginPath();
    ctx.ellipse(0, r * 0.25, r * 0.48, r * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
    const toes = [
      [-r * 0.48, -r * 0.22],
      [-r * 0.17, -r * 0.44],
      [r * 0.17, -r * 0.44],
      [r * 0.48, -r * 0.22],
    ];
    for (const [tx, ty] of toes) {
      ctx.beginPath();
      ctx.arc(tx, ty, r * 0.19, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'cloud') {
    // 蓬松软云朵
    ctx.beginPath();
    ctx.arc(-r * 0.36, r * 0.12, r * 0.34, 0, Math.PI * 2);
    ctx.arc(0, -r * 0.08, r * 0.44, 0, Math.PI * 2);
    ctx.arc(r * 0.38, r * 0.12, r * 0.32, 0, Math.PI * 2);
    ctx.fillRect(-r * 0.38, r * 0.08, r * 0.76, r * 0.38);
    ctx.fill();
  } else if (kind === 'sakura') {
    // 浪漫五瓣小樱花
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 5);
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.42, r * 0.24, r * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (kind === 'star_moon') {
    // 闪烁四角星芒 + 小圆星点
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const rad = i % 2 === 0 ? r * 0.85 : r * 0.24;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(r * 0.85, -r * 0.72, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'diamond') {
    // 精致柔和圆角小菱格
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.78);
    ctx.lineTo(r * 0.62, 0);
    ctx.lineTo(0, r * 0.78);
    ctx.lineTo(-r * 0.62, 0);
    ctx.closePath();
    ctx.fill();
  } else {
    // 清新双瓣小嫩叶
    ctx.beginPath();
    ctx.ellipse(-r * 0.28, -r * 0.1, r * 0.42, r * 0.22, -0.65, 0, Math.PI * 2);
    ctx.ellipse(r * 0.28, r * 0.12, r * 0.42, r * 0.22, 0.65, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * 绘制任意区域内的完整主题渐变 + 专属矢量底纹（主界面背景与预览小窗共用同一套渲染，100% 所见即所得！）
 */
export function drawThemedBackground(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  themeIndex: number,
  densityScale: number = 1.0
): void {
  const theme = HOME_THEMES[Math.max(0, Math.min(HOME_THEMES.length - 1, themeIndex))] || HOME_THEMES[0];

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // 1. 温柔垂向渐变底色
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, theme.bgTop);
  g.addColorStop(1, theme.bgBottom);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);

  // 2. 顶部柔和日光晕，增加层次感
  const radG = ctx.createRadialGradient(x + w * 0.5, y + h * 0.25, 10, x + w * 0.5, y + h * 0.25, Math.max(w, h) * 0.65);
  radG.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
  radG.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = radG;
  ctx.fillRect(x, y, w, h);

  // 3. 错落排布的精致矢量主题底纹
  const stepX = Math.round(52 * densityScale);
  const stepY = Math.round(50 * densityScale);
  const motifSize = 18 * densityScale;
  ctx.fillStyle = theme.patternColor;

  let rowIdx = 0;
  for (let py = y + stepY * 0.45; py < y + h + stepY; py += stepY) {
    const offsetX = rowIdx % 2 === 1 ? stepX * 0.5 : 0;
    let colIdx = 0;
    for (let px = x + offsetX + stepX * 0.3; px < x + w + stepX; px += stepX) {
      const rot = ((rowIdx + colIdx) % 3 - 1) * 0.22;
      drawMotif(ctx, theme.pattern, px, py, motifSize, rot);
      colIdx++;
    }
    rowIdx++;
  }

  ctx.restore();
}

/**
 * 绘制图鉴底部升级版 6 枚带微缩底纹的「主界面底色」色块圆，返回 6 个点击热区
 */
export function drawThemeSwatchRow(
  ctx: CanvasRenderingContext2D,
  startX: number,
  centerY: number,
  activeThemeIndex: number,
  gap: number = 38
): HitBox[] {
  const boxes: HitBox[] = [];
  const r = 14;

  HOME_THEMES.forEach((theme, idx) => {
    const cx = startX + idx * gap;
    const isActive = idx === activeThemeIndex;

    ctx.save();
    // 裁切圆形并填充渐变 + 1 枚清晰主题微缩底纹
    ctx.beginPath();
    ctx.arc(cx, centerY, r, 0, Math.PI * 2);
    ctx.save();
    ctx.clip();
    const g = ctx.createLinearGradient(cx, centerY - r, cx, centerY + r);
    g.addColorStop(0, theme.bgTop);
    g.addColorStop(1, theme.bgBottom);
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, centerY - r, r * 2, r * 2);

    ctx.fillStyle = theme.swatchBorder;
    ctx.globalAlpha = 0.36;
    drawMotif(ctx, theme.pattern, cx, centerY, 15, -0.15);
    ctx.restore();

    // 选中态加粗亮色外环，未选中柔和灰边
    ctx.lineWidth = isActive ? 2.6 : 1.5;
    ctx.strokeStyle = isActive ? theme.swatchBorder : '#cbd5e1';
    ctx.stroke();

    if (isActive) {
      // 右下角极简选中绿勾小圆点
      ctx.fillStyle = theme.swatchBorder;
      ctx.beginPath();
      ctx.arc(cx + 9.5, centerY + 9.5, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + 7.2, centerY + 9.5);
      ctx.lineTo(cx + 8.9, centerY + 11.2);
      ctx.lineTo(cx + 12.0, centerY + 7.8);
      ctx.stroke();
    }
    ctx.restore();

    boxes.push({ x: cx - 18, y: centerY - 18, w: 36, h: 36 });
  });

  return boxes;
}

export interface ThemePreviewModalOptions {
  canvasW: number;
  canvasH: number;
  /** 正在预览的主题索引 0..5 */
  previewThemeIndex: number;
  /** 当前已生效的主题索引 0..5 */
  activeThemeIndex: number;
  /** 玩家当前穿戴的 3D 萌宠 _open 头像，直接展示在迷你预览窗里 */
  petAvatar?: CanvasImageSource | null;
}

export interface ThemePreviewModalHitBoxes {
  card: HitBox;
  close: HitBox;
  prevTheme: HitBox;
  nextTheme: HitBox;
  cancel: HitBox;
  apply: HitBox;
}

/**
 * 绘制「主界面底色实时预览窗口」（点击任意底色圆圈弹出，支持左右切换与一键应用）
 */
export function drawThemePreviewModal(
  ctx: CanvasRenderingContext2D,
  opts: ThemePreviewModalOptions
): ThemePreviewModalHitBoxes {
  const { canvasW, canvasH, previewThemeIndex, activeThemeIndex, petAvatar } = opts;
  const theme = HOME_THEMES[Math.max(0, Math.min(HOME_THEMES.length - 1, previewThemeIndex))] || HOME_THEMES[0];
  const isAlreadyActive = previewThemeIndex === activeThemeIndex;

  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.54)';
  ctx.fillRect(0, 0, canvasW, canvasH);

  const cardW = Math.min(326, canvasW - 40);
  const cardH = 418;
  const cardX = (canvasW - cardW) / 2;
  const cardY = (canvasH - cardH) / 2;
  const cardR = 26;

  // 外卡片
  ctx.shadowColor = 'rgba(15, 23, 42, 0.26)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#ffffff';
  roundRectPath(ctx, cardX, cardY, cardW, cardH, cardR);
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // 标题 + 副标题
  ctx.font = `900 18.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#1e293b';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`主题预览 · ${theme.name}`, canvasW / 2, cardY + 30);

  ctx.font = `600 12.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#64748b';
  ctx.fillText(`${theme.subtitle}（${previewThemeIndex + 1} / ${HOME_THEMES.length}）`, canvasW / 2, cardY + 52);

  // 右上角关闭按钮
  const closeCx = cardX + cardW - 26;
  const closeCy = cardY + 26;
  ctx.fillStyle = '#f1f5f9';
  ctx.beginPath();
  ctx.arc(closeCx, closeCy, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(closeCx - 4.5, closeCy - 4.5);
  ctx.lineTo(closeCx + 4.5, closeCy + 4.5);
  ctx.moveTo(closeCx + 4.5, closeCy - 4.5);
  ctx.lineTo(closeCx - 4.5, closeCy + 4.5);
  ctx.stroke();

  // 中央「迷你主界面实时预览画框」
  const preW = 190;
  const preH = 258;
  const preX = canvasW / 2 - preW / 2;
  const preY = cardY + 72;

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 4;
  roundRectPath(ctx, preX, preY, preW, preH, 20);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // 裁切进圆角画框，真实渲染新底纹 + 迷你主界面元素
  roundRectPath(ctx, preX, preY, preW, preH, 20);
  ctx.clip();
  drawThemedBackground(ctx, preX, preY, preW, preH, previewThemeIndex, 0.68);

  // 迷你顶栏示意
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  roundRectPath(ctx, preX + 12, preY + 14, 22, 22, 8); ctx.fill();
  roundRectPath(ctx, preX + 40, preY + 15, 48, 20, 10); ctx.fill();
  roundRectPath(ctx, preX + 94, preY + 15, 58, 20, 10); ctx.fill();

  // 迷你左右侧入口示意
  ctx.fillStyle = 'rgba(255,255,255,0.86)';
  for (let i = 0; i < 3; i++) {
    roundRectPath(ctx, preX + 12, preY + 48 + i * 36, 28, 30, 9); ctx.fill();
    roundRectPath(ctx, preX + preW - 40, preY + 48 + i * 36, 28, 30, 9); ctx.fill();
  }

  // 迷你标题徽标 + 玩家当前 3D 萌宠
  ctx.font = `900 13px ${FONT_FAMILY}`;
  ctx.fillStyle = '#ea580c';
  ctx.textAlign = 'center';
  ctx.fillText('猫猫藏哪啦', canvasW / 2, preY + 72);

  if (petAvatar) {
    ctx.drawImage(petAvatar, canvasW / 2 - 42, preY + 86, 84, 84);
  } else {
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.arc(canvasW / 2, preY + 128, 32, 0, Math.PI * 2);
    ctx.fill();
  }

  // 迷你 3D 暖橙主按钮
  const mbW = 114;
  const mbH = 28;
  const mbX = canvasW / 2 - mbW / 2;
  const mbY = preY + 188;
  ctx.fillStyle = '#c2410c';
  roundRectPath(ctx, mbX, mbY + 2.5, mbW, mbH, mbH / 2); ctx.fill();
  const mg = ctx.createLinearGradient(0, mbY, 0, mbY + mbH);
  mg.addColorStop(0, '#ffb84d');
  mg.addColorStop(1, '#f05a0c');
  ctx.fillStyle = mg;
  roundRectPath(ctx, mbX, mbY, mbW, mbH, mbH / 2); ctx.fill();
  ctx.font = `800 11px ${FONT_FAMILY}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('开始游戏', canvasW / 2, mbY + mbH / 2 + 0.5);
  ctx.restore();

  // 预览画框细描边
  ctx.lineWidth = 2;
  ctx.strokeStyle = theme.swatchBorder;
  roundRectPath(ctx, preX, preY, preW, preH, 20);
  ctx.stroke();

  // 左右快速切换主题箭头按钮
  const arrowY = preY + preH / 2;
  const leftCx = cardX + 26;
  const rightCx = cardX + cardW - 26;
  const drawArrowBtn = (ax: number, dir: -1 | 1) => {
    ctx.save();
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.arc(ax, arrowY, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(ax - dir * 3, arrowY - 6);
    ctx.lineTo(ax + dir * 4, arrowY);
    ctx.lineTo(ax - dir * 3, arrowY + 6);
    ctx.stroke();
    ctx.restore();
  };
  drawArrowBtn(leftCx, -1);
  drawArrowBtn(rightCx, 1);

  // 底部按钮：左「关闭」 + 右「使用此主题 / 当前使用中」
  const btnY = cardY + cardH - 64;
  const btnH = 44;
  const padX = 20;
  const gap = 12;
  const cancelW = 94;
  const applyW = cardW - padX * 2 - cancelW - gap;

  ctx.fillStyle = '#f1f5f9';
  roundRectPath(ctx, cardX + padX, btnY, cancelW, btnH, btnH / 2);
  ctx.fill();
  ctx.font = `700 14.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#475569';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('关闭', cardX + padX + cancelW / 2, btnY + btnH / 2 + 0.5);

  const applyX = cardX + padX + cancelW + gap;
  if (isAlreadyActive) {
    ctx.fillStyle = '#e2e8f0';
    roundRectPath(ctx, applyX, btnY, applyW, btnH, btnH / 2);
    ctx.fill();
    ctx.font = `800 15px ${FONT_FAMILY}`;
    ctx.fillStyle = '#64748b';
    ctx.fillText('当前使用中', applyX + applyW / 2, btnY + btnH / 2 + 0.5);
  } else {
    ctx.fillStyle = '#15803d';
    roundRectPath(ctx, applyX, btnY + 3, applyW, btnH, btnH / 2);
    ctx.fill();
    const ag = ctx.createLinearGradient(0, btnY, 0, btnY + btnH);
    ag.addColorStop(0, '#4ade80');
    ag.addColorStop(1, '#22c55e');
    ctx.fillStyle = ag;
    roundRectPath(ctx, applyX, btnY, applyW, btnH, btnH / 2);
    ctx.fill();
    ctx.font = `800 15px ${FONT_FAMILY}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText('使用此主题', applyX + applyW / 2, btnY + btnH / 2 + 0.5);
  }

  ctx.restore();

  return {
    card: { x: cardX, y: cardY, w: cardW, h: cardH },
    close: { x: closeCx - 20, y: closeCy - 20, w: 40, h: 40 },
    prevTheme: { x: leftCx - 22, y: arrowY - 26, w: 44, h: 52 },
    nextTheme: { x: rightCx - 22, y: arrowY - 26, w: 44, h: 52 },
    cancel: { x: cardX + padX, y: btnY, w: cancelW, h: btnH },
    apply: { x: applyX, y: btnY, w: applyW, h: btnH + 3 },
  };
}
