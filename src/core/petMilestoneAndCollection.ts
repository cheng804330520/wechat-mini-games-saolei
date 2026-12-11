/**
 * 猫猫藏哪啦 v1.4.1 — 萌宠全收集习惯引擎（升级“冲刺终点感”胜利弹窗里程碑进度条）
 *
 * v1.4.1 优化：
 * - 去掉「R 奶牛猫」里生硬的稀有度字母，直接亲切写「免费领 奶牛猫 / 哈士奇 / 卡皮巴拉 / 国宝滚滚」；
 * - 将目标萌宠头像从左侧移到进度条**最右端（终点线！）**，让 3D 糖果高光进度条直接“冲向萌宠”；
 * - 进度条加粗至 12px + 柔白顶部高光 + 前端亮珠 + 右侧萌宠金色柔光圈；仅差 1 关时在萌宠下方亮起「下关领」暖红微标，
 *   心理距离瞬间拉近到“触手可及”！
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
    welcomeQuote: '顶流典藏国宝降临！金色星星眼为你点亮！',
  },
];

const RARITY_ORDER: Record<string, number> = { R: 1, SR: 2, SSR: 3, SP: 4 };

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

export function getNextPetMilestone(clearedLevel: number, claimedMilestoneLevels: number[]): PetMilestoneDef | null {
  for (const m of PET_MILESTONES) {
    if (!claimedMilestoneLevels.includes(m.level) && clearedLevel < m.level) {
      return m;
    }
  }
  return null;
}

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
 * 胜利弹窗「冲刺终点感」下只免费萌宠进度条（目标萌宠在最右端终点，3D 糖果条直接冲向萌宠！）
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
  const doneInStage = Math.max(0, clearedLevel - prevTarget);
  const progress = Math.max(0.08, Math.min(0.96, doneInStage / span));
  const remain = Math.max(1, milestone.level - clearedLevel);
  const isAlmost = remain === 1;

  ctx.save();
  // 1. 柔暖奶油渐变卡片 + 轻阴影
  ctx.shadowColor = 'rgba(245, 158, 11, 0.12)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 2;
  const cardG = ctx.createLinearGradient(x, y, x + w, y + h);
  cardG.addColorStop(0, '#fffdf7');
  cardG.addColorStop(1, '#fff7ed');
  ctx.fillStyle = cardG;
  roundRectPath(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.shadowColor = 'transparent';

  ctx.lineWidth = 1.5;
  ctx.strokeStyle = isAlmost ? 'rgba(249, 115, 22, 0.55)' : 'rgba(245, 158, 11, 0.35)';
  ctx.stroke();

  // 2. 右侧终点线：金色柔光圆环 + 萌宠大头像（进度条冲向它！）
  const avSize = Math.min(44, h - 8);
  const avCx = x + w - 12 - avSize / 2;
  const avCy = y + h / 2;

  // 柔和发光底环
  const glowR = avSize * 0.64;
  const glowG = ctx.createRadialGradient(avCx, avCy, avSize * 0.2, avCx, avCy, glowR);
  glowG.addColorStop(0, isAlmost ? 'rgba(251, 146, 60, 0.45)' : 'rgba(253, 224, 71, 0.38)');
  glowG.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = glowG;
  ctx.beginPath();
  ctx.arc(avCx, avCy, glowR, 0, Math.PI * 2);
  ctx.fill();

  // 白底描边圆托
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(avCx, avCy, avSize * 0.52, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = isAlmost ? '#fb923c' : '#fbbf24';
  ctx.stroke();

  if (petAvatar) {
    ctx.drawImage(petAvatar, avCx - avSize * 0.48, avCy - avSize * 0.48, avSize * 0.96, avSize * 0.96);
  }

  // 仅差 1 关时在头像底部挂「下关领」暖红微标
  if (isAlmost) {
    const tagW = 38;
    const tagH = 15;
    const tagX = avCx - tagW / 2;
    const tagY = avCy + avSize * 0.36;
    ctx.fillStyle = '#ef4444';
    roundRectPath(ctx, tagX, tagY, tagW, tagH, tagH / 2);
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.font = `800 9.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('下关领', avCx, tagY + tagH / 2 + 0.5);
  }

  // 3. 左侧文案区（去掉 R/SR 字母，直接写「再过 1 关免费领 奶牛猫」+ 右侧「2/3」）
  const leftPad = 14;
  const barLeft = x + leftPad;
  const barRight = avCx - avSize * 0.56 - 8;
  const barW = Math.max(80, barRight - barLeft);

  const preText = isAlmost ? '再过 1 关免费领 ' : `再过 ${remain} 关免费领 `;
  const nameText = milestone.displayName;
  const fracText = `${doneInStage}/${span}`;
  const textY = y + 18;

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `700 12.5px ${FONT_FAMILY}`;
  const preW = ctx.measureText(preText).width;
  ctx.fillStyle = '#78350f';
  ctx.fillText(preText, barLeft, textY);

  ctx.font = `900 13.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#ea580c';
  ctx.fillText(nameText, barLeft + preW, textY);

  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#b45309';
  ctx.textAlign = 'right';
  ctx.fillText(fracText, barRight, textY);

  // 4. 加粗 12px 3D 糖果高光进度条（直冲右侧萌宠！）
  const barH = 12;
  const barY = y + h - 22;

  // 内凹底槽
  ctx.fillStyle = '#fde68a';
  roundRectPath(ctx, barLeft, barY, barW, barH, barH / 2);
  ctx.fill();

  // 暖橙金糖果进度填充
  const fillW = Math.max(barH, barW * progress);
  const fg = ctx.createLinearGradient(barLeft, barY, barLeft + fillW, barY);
  fg.addColorStop(0, '#fbbf24');
  fg.addColorStop(0.55, '#fb923c');
  fg.addColorStop(1, '#f97316');
  ctx.fillStyle = fg;
  roundRectPath(ctx, barLeft, barY, fillW, barH, barH / 2);
  ctx.fill();

  // 顶部柔白果冻高光条
  ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
  roundRectPath(ctx, barLeft + 3, barY + 2, Math.max(6, fillW - 6), 3.6, 2);
  ctx.fill();

  // 进度条最前端亮白脉冲珠（增强“即将撞线”视觉张力）
  const tipX = barLeft + fillW - barH / 2;
  const tipY = barY + barH / 2;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(tipX, tipY, 3.4, 0, Math.PI * 2);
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
  refundedCoins?: number;
  suggestMixMode?: boolean;
  nowMs: number;
}

export interface NewPetArrivalHitBoxes {
  equipNow: HitBox;
  enableMix?: HitBox;
  close: HitBox;
}

export function drawNewPetArrivalModal(
  ctx: CanvasRenderingContext2D,
  opts: NewPetArrivalOptions
): NewPetArrivalHitBoxes {
  const { canvasW, canvasH, petName, rarity, quote, petAvatar, refundedCoins, suggestMixMode, nowMs } = opts;

  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.56)';
  ctx.fillRect(0, 0, canvasW, canvasH);

  const cardW = Math.min(326, canvasW - 40);
  const showMixTip = Boolean(suggestMixMode && !refundedCoins);
  const cardH = showMixTip ? 434 : 356;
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

  ctx.save();
  roundRectPath(ctx, cardX, cardY, cardW, cardH, cardR);
  ctx.clip();
  const hg = ctx.createLinearGradient(0, cardY, 0, cardY + 180);
  hg.addColorStop(0, rarity === 'SP' ? '#fef9c3' : rarity === 'SSR' ? '#f3e8ff' : '#ecfdf5');
  hg.addColorStop(1, '#ffffff');
  ctx.fillStyle = hg;
  ctx.fillRect(cardX, cardY, cardW, 180);
  ctx.restore();

  ctx.font = `900 20px ${FONT_FAMILY}`;
  ctx.fillStyle = '#1e293b';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(refundedCoins ? '里程碑奖励到账！' : '新萌宠报到！', canvasW / 2, cardY + 34);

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

  ctx.font = `600 13px ${FONT_FAMILY}`;
  ctx.fillStyle = '#64748b';
  ctx.textAlign = 'center';
  const sub = refundedCoins ? `你已拥有该萌宠，已自动返还 +${refundedCoins} 金币！` : `“${quote}”`;
  ctx.fillText(sub, canvasW / 2, cardY + 248, cardW - 36);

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

  // 纯展示玩法提示卡（不可点击，避免与主按钮混淆，强化「萌宠百变混搭」卖点）
  if (showMixTip) {
    const tipY = btnY + 62;
    const tipH = 68;
    const tipInnerMaxW = btnW - 24;

    ctx.save();
    ctx.fillStyle = '#fffbeb';
    roundRectPath(ctx, btnX, tipY, btnW, tipH, 14);
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.38)';
    ctx.stroke();

    // 第一行：暖橙小徽章「百变混搭」+ 加粗引导标题（自动居中且防超框）
    const tagText = '百变混搭';
    const titleText = '萌宠商店可一键开启';
    ctx.font = `800 10.5px ${FONT_FAMILY}`;
    const tagW = ctx.measureText(tagText).width + 14;
    const tagH = 18;
    ctx.font = `800 13px ${FONT_FAMILY}`;
    const titleW = Math.min(ctx.measureText(titleText).width, tipInnerMaxW - tagW - 8);
    const row1W = tagW + 7 + titleW;
    const row1X = canvasW / 2 - row1W / 2;
    const row1Cy = tipY + 23;

    const tagGrad = ctx.createLinearGradient(row1X, row1Cy - tagH / 2, row1X + tagW, row1Cy + tagH / 2);
    tagGrad.addColorStop(0, '#fb923c');
    tagGrad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = tagGrad;
    roundRectPath(ctx, row1X, row1Cy - tagH / 2, tagW, tagH, 9);
    ctx.fill();

    ctx.font = `800 10.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tagText, row1X + tagW / 2, row1Cy + 0.5);

    ctx.font = `800 13px ${FONT_FAMILY}`;
    ctx.fillStyle = '#92400e';
    ctx.textAlign = 'left';
    ctx.fillText(titleText, row1X + tagW + 7, row1Cy + 0.5, tipInnerMaxW - tagW - 8);

    // 第二行：副文案说明玩法收益
    ctx.font = `600 11.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#b45309';
    ctx.textAlign = 'center';
    ctx.fillText('已拥有萌宠同盘轮流上场，每关都有新惊喜！', canvasW / 2, tipY + 48, tipInnerMaxW);
    ctx.restore();
  }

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
    close: { x: closeCx - 20, y: closeCy - 20, w: 40, h: 40 },
  };
}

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
