/**
 * 猫猫藏哪啦 v1.4.0 — 萌宠全收集习惯引擎（里程碑送宠 + 稀有度排序 + 新宠报到弹窗 + 主题集邮条）
 *
 * 敲定配置：
 * - 固定高人气里程碑送宠（如已拥有自动折算等额金币返还）：
 *   - 第 3 关  -> R   奶牛猫（cow_cat）
 *   - 第 12 关 -> SR  哈士奇（husky）
 *   - 第 35 关 -> SSR 卡皮巴拉（capybara）
 *   - 第 100 关 -> SP  国宝滚滚·熊猫（panda）
 * - 图鉴「全部」标签按稀有度规范排序：R -> SR -> SSR -> SP（同稀有度内按价格升序），告别乱序。
 * - 9 大主题集邮进度条：集齐任一分类额外领 500 金币，直接拉动全收集与 10 倍视频广告转化。
 */

const FONT_FAMILY = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';

export interface HitBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PetMilestoneDef {
  level: number;
  petId: string;
  rarity: 'R' | 'SR' | 'SSR' | 'SP';
  displayName: string;
  fallbackCoins: number;
  welcomeQuote: string;
}

export const PET_MILESTONES: PetMilestoneDef[] = [
  {
    level: 3,
    petId: 'cow_cat',
    rarity: 'R',
    displayName: '奶牛猫',
    fallbackCoins: 200,
    welcomeQuote: '喵哈哈！本猫界哈士奇正式入队！',
  },
  {
    level: 12,
    petId: 'husky',
    rarity: 'SR',
    displayName: '哈士奇',
    fallbackCoins: 500,
    welcomeQuote: '嗷呜！带我上场，保证不拆棋盘~',
  },
  {
    level: 35,
    petId: 'capybara',
    rarity: 'SSR',
    displayName: '卡皮巴拉',
    fallbackCoins: 1400,
    welcomeQuote: '情绪稳定报到，佛系陪你轻松连胜~',
  },
  {
    level: 100,
    petId: 'panda',
    rarity: 'SP',
    displayName: '国宝滚滚',
    fallbackCoins: 3500,
    welcomeQuote: '顶流 SP 国宝降临！金色星星眼为你点亮！',
  },
];

const RARITY_ORDER: Record<string, number> = { R: 1, SR: 2, SSR: 3, SP: 4 };

/**
 * 图鉴「全部」标签按稀有度规范排序（R -> SR -> SSR -> SP，同档内按价格升序）
 */
export function sortPetsByRarity<T extends { rarity: string; price?: number; id: string }>(pets: T[]): T[] {
  return [...pets].sort((a, b) => {
    const ra = RARITY_ORDER[a.rarity] ?? 99;
    const rb = RARITY_ORDER[b.rarity] ?? 99;
    if (ra !== rb) return ra - rb;
    const pa = a.price ?? 0;
    const pb = b.price ?? 0;
    if (pa !== pb) return pa - pb;
    return a.id.localeCompare(b.id);
  });
}

/** 获取当前玩家尚未达到的下一个送宠里程碑（100 关之后返回 null，自动切回 5 关宝箱） */
export function getNextPetMilestone(clearedLevel: number, claimedMilestoneLevels: number[]): PetMilestoneDef | null {
  for (const m of PET_MILESTONES) {
    if (!claimedMilestoneLevels.includes(m.level) && clearedLevel < m.level) {
      return m;
    }
  }
  return null;
}

/** 通关第 clearedLevel 关时检查是否正好解锁某档里程碑送宠 */
export function checkTriggeredMilestone(
  clearedLevel: number,
  claimedMilestoneLevels: number[]
): PetMilestoneDef | null {
  for (const m of PET_MILESTONES) {
    if (clearedLevel >= m.level && !claimedMilestoneLevels.includes(m.level)) {
      return m;
    }
  }
  return null;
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

/**
 * 胜利弹窗内「下只免费萌宠进度条」（100 关前替代 5 关宝箱条，极大提升点「下一关」冲动）
 */
export function drawVictoryMilestoneBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  clearedLevel: number,
  milestone: PetMilestoneDef,
  petAvatar?: CanvasImageSource | null
): void {
  const prevTarget =
    PET_MILESTONES.find((m, idx) => PET_MILESTONES[idx + 1]?.level === milestone.level)?.level ?? 0;
  const span = Math.max(1, milestone.level - prevTarget);
  const progress = Math.max(0.05, Math.min(1, (clearedLevel - prevTarget) / span));
  const remain = Math.max(1, milestone.level - clearedLevel);

  ctx.save();
  ctx.fillStyle = '#fffbeb';
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.38)';
  ctx.stroke();

  // 左侧萌宠预览小头像
  const avSz = h - 14;
  if (petAvatar) {
    ctx.drawImage(petAvatar, x + 10, y + 7, avSz, avSz);
  }
  const textX = x + 16 + avSz;
  const rightX = x + w - 12;

  ctx.font = `800 12.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#92400e';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`再过 ${remain} 关免费领 ${milestone.rarity} ${milestone.displayName}`, textX, y + 18, rightX - textX);

  // 进度条
  const barX = textX;
  const barY = y + h - 18;
  const barW = rightX - barX;
  const barH = 8;
  ctx.fillStyle = '#fde68a';
  roundRectPath(ctx, barX, barY, barW, barH, barH / 2);
  ctx.fill();

  const fillW = Math.max(barH, barW * progress);
  const g = ctx.createLinearGradient(barX, barY, barX + fillW, barY);
  g.addColorStop(0, '#fb923c');
  g.addColorStop(1, '#f59e0b');
  ctx.fillStyle = g;
  roundRectPath(ctx, barX, barY, fillW, barH, barH / 2);
  ctx.fill();
  ctx.restore();
}

export interface NewPetArrivalOptions {
  canvasW: number;
  canvasH: number;
  petName: string;
  rarity: 'R' | 'SR' | 'SSR' | 'SP';
  quote: string;
  petAvatar?: CanvasImageSource | null;
  /** 若玩家此前已买过，提示自动折算金币数（0 表示新解锁） */
  refundedCoins?: number;
  /** 是否顺势提示开启「百变混搭」（如第 3 关首次拥有 2 只宠时传 true） */
  suggestMixMode?: boolean;
  nowMs: number;
}

export interface NewPetArrivalHitBoxes {
  equipNow: HitBox;
  enableMix?: HitBox;
  close: HitBox;
}

/**
 * 「新萌宠报到！」高光仪式感开箱弹窗（领里程碑宠或新购萌宠时弹出）
 */
export function drawNewPetArrivalModal(
  ctx: CanvasRenderingContext2D,
  opts: NewPetArrivalOptions
): NewPetArrivalHitBoxes {
  const { canvasW, canvasH, petName, rarity, quote, petAvatar, refundedCoins, suggestMixMode, nowMs } = opts;

  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.56)';
  ctx.fillRect(0, 0, canvasW, canvasH);

  const cardW = Math.min(326, canvasW - 40);
  const cardH = suggestMixMode ? 412 : 362;
  const cardX = (canvasW - cardW) / 2;
  const cardY = (canvasH - cardH) / 2;
  const cardR = 26;

  ctx.shadowColor = 'rgba(15, 23, 42, 0.25)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = '#ffffff';
  roundRectPath(ctx, cardX, cardY, cardW, cardH, cardR);
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // 顶部柔光底色
  ctx.save();
  roundRectPath(ctx, cardX, cardY, cardW, cardH, cardR);
  ctx.clip();
  const hg = ctx.createLinearGradient(0, cardY, 0, cardY + 180);
  hg.addColorStop(0, rarity === 'SP' ? '#fef9c3' : rarity === 'SSR' ? '#f3e8ff' : '#ecfdf5');
  hg.addColorStop(1, '#ffffff');
  ctx.fillStyle = hg;
  ctx.fillRect(cardX, cardY, cardW, 180);
  ctx.restore();

  // 顶部标题
  ctx.font = `900 20px ${FONT_FAMILY}`;
  ctx.fillStyle = '#1e293b';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(refundedCoins ? '里程碑奖励到账！' : '新萌宠报到！', canvasW / 2, cardY + 34);

  // 旋转放射光环 + 大萌宠
  const petCx = canvasW / 2;
  const petCy = cardY + 132;
  ctx.save();
  ctx.translate(petCx, petCy);
  ctx.rotate(nowMs * 0.0005);
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-10, -74);
    ctx.lineTo(10, -74);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  if (petAvatar) {
    const hop = Math.sin(nowMs * 0.005) * 4;
    ctx.drawImage(petAvatar, petCx - 58, petCy - 58 + hop, 116, 116);
  }

  // 稀有度徽章 + 名字
  const badgeColor =
    rarity === 'SP' ? '#dc2626' : rarity === 'SSR' ? '#ca8a04' : rarity === 'SR' ? '#7c3aed' : '#2563eb';
  ctx.font = `900 18px ${FONT_FAMILY}`;
  const nameW = ctx.measureText(petName).width;
  const bW = 40;
  const startX = canvasW / 2 - (bW + 8 + nameW) / 2;

  ctx.fillStyle = badgeColor;
  roundRectPath(ctx, startX, cardY + 206, bW, 22, 11);
  ctx.fill();
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(rarity, startX + bW / 2, cardY + 217.5);

  ctx.font = `900 18px ${FONT_FAMILY}`;
  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'left';
  ctx.fillText(petName, startX + bW + 8, cardY + 217.5);

  // 台词或折算金币提示
  ctx.font = `600 13px ${FONT_FAMILY}`;
  ctx.fillStyle = '#64748b';
  ctx.textAlign = 'center';
  const sub = refundedCoins ? `你已拥有该萌宠，已自动返还 +${refundedCoins} 金币！` : `“${quote}”`;
  ctx.fillText(sub, canvasW / 2, cardY + 248, cardW - 36);

  // 主按钮：「立即换上出战」
  const padX = 22;
  const btnW = cardW - padX * 2;
  const btnX = cardX + padX;
  const btnY = cardY + 276;
  const btnH = 48;

  ctx.fillStyle = '#15803d';
  roundRectPath(ctx, btnX, btnY + 3.5, btnW, btnH, btnH / 2);
  ctx.fill();
  const bg = ctx.createLinearGradient(0, btnY, 0, btnY + btnH);
  bg.addColorStop(0, '#4ade80');
  bg.addColorStop(1, '#22c55e');
  ctx.fillStyle = bg;
  roundRectPath(ctx, btnX, btnY, btnW, btnH, btnH / 2);
  ctx.fill();
  ctx.font = `900 16px ${FONT_FAMILY}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(refundedCoins ? '收下金币' : '立即换上出战', canvasW / 2, btnY + btnH / 2 + 0.5);

  let enableMixHit: HitBox | undefined;
  if (suggestMixMode) {
    const mixY = btnY + 62;
    ctx.fillStyle = '#f0fdf4';
    roundRectPath(ctx, btnX, mixY, btnW, 40, 20);
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(34, 197, 94, 0.4)';
    ctx.stroke();
    ctx.font = `700 13px ${FONT_FAMILY}`;
    ctx.fillStyle = '#15803d';
    ctx.fillText('顺便开启「百变混搭」（每关轮流上场）', canvasW / 2, mixY + 20.5);
    enableMixHit = { x: btnX, y: mixY, w: btnW, h: 40 };
  }

  // 右上角关闭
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

  ctx.restore();

  return {
    equipNow: { x: btnX, y: btnY, w: btnW, h: btnH + 4 },
    enableMix: enableMixHit,
    close: { x: closeCx - 20, y: closeCy - 20, w: 40, h: 40 },
  };
}

/**
 * 图鉴分类页顶部「集邮进度条」（集齐该分类领 500 金币，直接拉动全收集）
 */
export function drawCategoryCollectionBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  categoryName: string,
  ownedCount: number,
  totalCount: number,
  rewardCoins: number,
  alreadyClaimed: boolean
): HitBox | null {
  const h = 34;
  const canClaim = ownedCount >= totalCount && !alreadyClaimed;

  ctx.save();
  ctx.fillStyle = canClaim ? '#fef3c7' : '#f8fafc';
  roundRectPath(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = canClaim ? 'rgba(245, 158, 11, 0.55)' : 'rgba(226, 232, 240, 0.9)';
  ctx.stroke();

  ctx.font = `700 12.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#334155';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${categoryName}集邮 ${ownedCount}/${totalCount}`, x + 12, y + h / 2 + 0.5);

  const badgeW = 92;
  const badgeH = 24;
  const bx = x + w - badgeW - 8;
  const by = y + (h - badgeH) / 2;

  if (alreadyClaimed) {
    ctx.fillStyle = '#e2e8f0';
    roundRectPath(ctx, bx, by, badgeW, badgeH, 12);
    ctx.fill();
    ctx.font = `700 11.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'center';
    ctx.fillText('已领 500 币', bx + badgeW / 2, by + badgeH / 2 + 0.5);
    ctx.restore();
    return null;
  }

  ctx.fillStyle = canClaim ? '#f59e0b' : '#e0f2fe';
  roundRectPath(ctx, bx, by, badgeW, badgeH, 12);
  ctx.fill();
  ctx.font = `800 11.5px ${FONT_FAMILY}`;
  ctx.fillStyle = canClaim ? '#ffffff' : '#0369a1';
  ctx.textAlign = 'center';
  ctx.fillText(canClaim ? `领 +${rewardCoins} 币` : `集齐 +${rewardCoins} 币`, bx + badgeW / 2, by + badgeH / 2 + 0.5);
  ctx.restore();

  return canClaim ? { x: bx - 4, y: by - 4, w: badgeW + 8, h: badgeH + 8 } : null;
}
