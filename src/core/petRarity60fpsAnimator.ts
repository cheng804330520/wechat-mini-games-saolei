/**
 * 猫猫藏哪啦 v1.1.3 — 按 R / SR / SSR / SP 四档稀有度分层的 60FPS 原生表情渲染器
 *
 * v1.1.3 更新：
 * - 彻底移除 SP 宠物点击后的 360° 水平翻转特效（spinT / spinScaleX），避免纸片翻转违和感；
 * - SP 戳戳互动改为：高弹性 Q 弹欢呼跃起 + 金色高光脉冲扩圈 + 金币/星星/皇冠雨 + 专属金色星星眼第 4 帧！
 * - 保持通关胜利弹窗 2.4 秒动态庆祝循环（睁眼欢呼 <-> 笑眯眼 / SSR Wink / SP 星星眼）。
 */

export type PetRarity = 'R' | 'SR' | 'SSR' | 'SP';
export type PortraitMode = 'home' | 'victory';

export interface PetFrameSet {
  open: CanvasImageSource | null;
  blink?: CanvasImageSource | null;
  smile?: CanvasImageSource | null;
  /** SSR(单眼Wink吐舌) / SP(闪耀金色星星眼) 专属第 4 表情帧 */
  special?: CanvasImageSource | null;
}

/** 全部 48 只宠物均已升级原生 3D 多表情帧（所在分包路径映射） */
export const PET_4F_DIR_MAP: Record<string, string> = {
  alpaca: 'subpackages/skins/pets_4f',
  american_shorthair: 'subpackages/skins/pets_4f',
  bear: 'subpackages/skins/pets_4f',
  beluga: 'subpackages/skins/pets_4f',
  border_collie: 'subpackages/skins/pets_4f',
  british_blue: 'subpackages/skins/pets_4f',
  bunny: 'subpackages/skins/pets_4f',
  calico: 'subpackages/skins/pets_4f',
  capybara: 'subpackages/skins/pets_4f',
  cat: 'subpackages/skins/pets_4f',
  chick: 'subpackages/skins/pets_4f',
  corgi: 'subpackages/skins/pets_4f',
  cow_cat: 'subpackages/skins/pets_4f',
  deer: 'subpackages/skins/pets_4f',
  dino: 'subpackages/skins/pets_4f',
  dolphin: 'subpackages/skins/pets_4f',
  duck: 'subpackages/skins/pets_4f',
  fox: 'subpackages/skins/pets_4f',
  french_bulldog: 'subpackages/skins/pets_4f',
  frog: 'subpackages/skins/pets_4f',
  golden: 'subpackages/skins/pets_4f',
  hamster: 'subpackages/skins/pets_4f',
  hedgehog: 'subpackages/skins/pets_4f',
  husky: 'subpackages/skins/pets_4f',
  koala: 'subpackages/skins2/pets_4f',
  loong: 'subpackages/skins2/pets_4f',
  lucky_cat: 'subpackages/skins2/pets_4f',
  malamute: 'subpackages/skins2/pets_4f',
  octopus: 'subpackages/skins2/pets_4f',
  otter: 'subpackages/skins2/pets_4f',
  owl: 'subpackages/skins2/pets_4f',
  panda: 'subpackages/skins2/pets_4f',
  penguin: 'subpackages/skins2/pets_4f',
  pig: 'subpackages/skins2/pets_4f',
  pomeranian: 'subpackages/skins2/pets_4f',
  pufferfish: 'subpackages/skins2/pets_4f',
  raccoon: 'subpackages/skins2/pets_4f',
  ragdoll: 'subpackages/skins2/pets_4f',
  red_panda: 'subpackages/skins2/pets_4f',
  samoyed: 'subpackages/skins2/pets_4f',
  scottish_fold: 'subpackages/skins2/pets_4f',
  seal: 'subpackages/skins2/pets_4f',
  sheep: 'subpackages/skins2/pets_4f',
  shiba: 'subpackages/skins2/pets_4f',
  siamese: 'subpackages/skins2/pets_4f',
  turtle: 'subpackages/skins2/pets_4f',
  unicorn: 'subpackages/skins2/pets_4f',
  whale: 'subpackages/skins2/pets_4f',
};
export const PETS_WITH_3F_SET = new Set<string>(Object.keys(PET_4F_DIR_MAP));
export const PETS_WITH_4F_SPECIAL_SET = new Set<string>(
  Object.keys(PET_4F_DIR_MAP).filter((k) => k !== 'cat' && k !== 'bear' && k !== 'shiba')
);

interface Spark {
  x: number; y: number; vx: number; vy: number; emoji: string; size: number; life: number;
}

export class PetRarity60FpsAnimator {
  private pokeT = 0;
  private spBurstT = 0;
  private smileUntil = 0;
  private smileBlend = 0;
  private specialUntil = 0;
  private specialBlend = 0;
  private nextBlinkTs = Date.now() + 1200;
  private blinkStartTs = -999;
  private doubleBlink = false;
  private nextSpecialTs = Date.now() + 4500;
  private sparks: Spark[] = [];

  /** 首页点击大萌宠「戳戳撸宠」按稀有度触发不同规格回馈（无任何水平翻转！） */
  public triggerPoke(cx: number, cy: number, rarity: PetRarity): void {
    this.pokeT = 1.0;
    const now = Date.now();
    if (rarity === 'SP') {
      this.spBurstT = 1.0;
      this.specialUntil = now + 1700;
      this.emitSparks(cx, cy, ['🪙', '✨', '👑', '💛', '🌟'], 10);
    } else if (rarity === 'SSR') {
      this.specialUntil = now + 1500;
      this.emitSparks(cx, cy, ['✨', '🌟', '💖', '💫'], 7);
    } else if (rarity === 'SR') {
      this.smileUntil = now + 1350;
      this.emitSparks(cx, cy, ['💖', '❤️', '✨'], 6);
    } else {
      this.smileUntil = now + 1250;
      this.emitSparks(cx, cy, ['❤️', '✨'], 4);
    }
  }

  private emitSparks(cx: number, cy: number, pool: string[], count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * (0.15 + Math.random() * 0.7);
      const spd = 2.0 + Math.random() * 2.6;
      this.sparks.push({
        x: cx + (Math.random() - 0.5) * 64,
        y: cy - 16,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.9,
        emoji: pool[i % pool.length],
        size: 17 + Math.random() * 7,
        life: 1,
      });
    }
  }

  private getBlinkAlpha(nowMs: number): number {
    if (nowMs >= this.nextBlinkTs) {
      this.blinkStartTs = nowMs;
      this.doubleBlink = Math.random() < 0.38;
      this.nextBlinkTs = nowMs + 2400 + Math.random() * 2200;
    }
    const dt = nowMs - this.blinkStartTs;
    const single = (t: number) => {
      if (t < 0 || t > 150) return 0;
      if (t < 45) return t / 45;
      if (t < 100) return 1;
      return (150 - t) / 50;
    };
    let a = single(dt);
    if (this.doubleBlink) a = Math.max(a, single(dt - 230));
    return a;
  }

  public renderPortrait(
    ctx: CanvasRenderingContext2D,
    frames: PetFrameSet,
    rarity: PetRarity,
    cx: number,
    cy: number,
    size: number,
    nowMs: number,
    mode: PortraitMode = 'home'
  ): void {
    if (!frames.open) return;

    if (this.pokeT > 0) this.pokeT = Math.max(0, this.pokeT - 0.025);
    if (this.spBurstT > 0) this.spBurstT = Math.max(0, this.spBurstT - 0.028);
    const spring =
      this.pokeT > 0 ? Math.exp(-3.5 * (1 - this.pokeT)) * Math.sin((1 - this.pokeT) * Math.PI * 3.5) : 0;

    // 1. 稀有度背景光环与常驻流光粒子（SSR 星芒 / SP 金色流光环绕 + 戳戳金色扩圈）
    if (rarity === 'SP' || rarity === 'SSR' || rarity === 'SR') {
      ctx.save();
      const pulse = 0.85 + 0.15 * Math.sin(nowMs * 0.004);
      const rad = size * (rarity === 'SP' ? 0.72 : rarity === 'SSR' ? 0.65 : 0.56) * pulse;
      const grad = ctx.createRadialGradient(cx, cy, size * 0.12, cx, cy, rad);
      if (rarity === 'SP') {
        grad.addColorStop(0, 'rgba(253, 224, 71, 0.44)');
        grad.addColorStop(0.55, 'rgba(251, 146, 60, 0.22)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      } else if (rarity === 'SSR') {
        grad.addColorStop(0, 'rgba(192, 132, 252, 0.34)');
        grad.addColorStop(0.6, 'rgba(96, 165, 250, 0.16)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      } else {
        grad.addColorStop(0, 'rgba(129, 140, 248, 0.22)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();

      // SP 戳戳金色冲击波光环（取代水平翻转，立体又有排面）
      if (rarity === 'SP' && this.spBurstT > 0) {
        const ringProgress = 1 - this.spBurstT;
        const ringRad = size * (0.38 + ringProgress * 0.42);
        ctx.strokeStyle = `rgba(250, 204, 21, ${(this.spBurstT * 0.75).toFixed(3)})`;
        ctx.lineWidth = 3.5 * this.spBurstT + 1;
        ctx.beginPath();
        ctx.arc(cx, cy, ringRad, 0, Math.PI * 2);
        ctx.stroke();
      }

      // SSR/SP 轨道星光粒子
      if (rarity === 'SP' || rarity === 'SSR') {
        const orbCount = rarity === 'SP' ? 6 : 4;
        for (let i = 0; i < orbCount; i++) {
          const a = nowMs * (rarity === 'SP' ? 0.0018 : 0.0012) + (i * Math.PI * 2) / orbCount;
          const ox = cx + Math.cos(a) * size * 0.56;
          const oy = cy + Math.sin(a) * size * 0.28;
          ctx.globalAlpha = 0.45 + 0.45 * Math.sin(nowMs * 0.006 + i);
          ctx.fillStyle = rarity === 'SP' ? (i % 2 === 0 ? '#facc15' : '#fb923c') : (i % 2 === 0 ? '#a855f7' : '#38bdf8');
          ctx.beginPath();
          ctx.arc(ox, oy, rarity === 'SP' ? 4.2 : 3.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // 2. 决定当前表情权重（通关弹窗 2.4 秒睁眼欢呼 <-> 笑眯眼/星星眼动态循环）
    let wantSmile = Date.now() < this.smileUntil ? 1 : 0;
    let wantSpecial = Date.now() < this.specialUntil ? 1 : 0;

    if (mode === 'victory') {
      const cycle = (nowMs % 2400) / 2400; // 0..1
      if (cycle > 0.58 && cycle < 0.94) {
        if (frames.special && (rarity === 'SP' || rarity === 'SSR')) {
          wantSpecial = 1;
        } else {
          wantSmile = 1;
        }
      }
    } else if (frames.special && (rarity === 'SP' || rarity === 'SSR')) {
      // 首页待机：SSR/SP 每隔 5~7 秒自动俏皮触发 1.25 秒专属 Wink / 星星眼！
      if (nowMs >= this.nextSpecialTs) {
        this.specialUntil = Date.now() + 1250;
        this.nextSpecialTs = nowMs + 5200 + Math.random() * 2400;
      }
    }

    this.smileBlend += (wantSmile - this.smileBlend) * 0.22;
    this.specialBlend += (wantSpecial - this.specialBlend) * 0.22;
    const blinkAlpha = this.smileBlend > 0.15 || this.specialBlend > 0.15 ? 0 : this.getBlinkAlpha(nowMs);

    // 3. 60FPS 物理呼吸 + 稀有度差异化歪头幅度与 Q 弹跃起（绝无水平翻转！）
    const breath = Math.sin(nowMs * 0.0028);
    const tiltAmp = rarity === 'R' ? 0.05 : rarity === 'SR' ? 0.085 : 0.105;
    const tilt = Math.sin(nowMs * 0.0019) * tiltAmp;
    const victoryHop = mode === 'victory' ? -Math.abs(Math.sin(nowMs * 0.0055)) * 7 : 0;
    const spBoost = rarity === 'SP' ? 1.25 : 1.0;

    const sx = 1 + breath * 0.028 + spring * 0.16 * spBoost;
    const sy = 1 - breath * 0.030 - spring * 0.14 * spBoost;
    const rot = tilt + spring * 0.12;
    const offsetY = -breath * 2.5 - Math.abs(spring) * (rarity === 'SP' ? 19 : 14) + victoryHop;

    ctx.save();
    ctx.translate(cx, cy + size * 0.42 + offsetY);
    ctx.rotate(rot);
    ctx.scale(sx, sy);

    const dx = -size / 2;
    const dy = -size * 0.92;
    ctx.drawImage(frames.open, dx, dy, size, size);

    if (blinkAlpha > 0.01 && frames.blink) {
      ctx.globalAlpha = blinkAlpha;
      ctx.drawImage(frames.blink, dx, dy, size, size);
    }
    if (this.smileBlend > 0.01 && frames.smile) {
      ctx.globalAlpha = this.smileBlend;
      ctx.drawImage(frames.smile, dx, dy, size, size);
    }
    if (this.specialBlend > 0.01 && frames.special) {
      ctx.globalAlpha = this.specialBlend;
      ctx.drawImage(frames.special, dx, dy, size, size);
    }
    ctx.restore();

    // 4. 漂浮互动粒子
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.055; p.life -= 0.017;
      if (p.life <= 0) { this.sparks.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life * 1.3);
      ctx.font = `${Math.round(p.size)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(p.emoji, p.x, p.y);
      ctx.restore();
    }
  }
}
