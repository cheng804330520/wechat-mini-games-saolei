/**
 * 猫猫藏哪啦 v1.4.0 — 零重影单帧切帧 + 全矢量粒子 60FPS 萌宠表情渲染器
 *
 * v1.4.0 核心修复（解决实机视频中招财金猫/独角兽/小金龙表情切换时的“双嘴/双眼神融化重影”不自然问题）：
 * 1. 彻底移除 frames.open 底层常驻 + 上层半透明叠加（globalAlpha 0.2~0.8）的跨帧叠影写法；
 * 2. 改为大厂 3D 精灵动画标准的「单帧干净切帧 + 切换瞬间微 Q 弹缓冲」：任何时刻只画 1 张 100% 不透明表情帧，零重影、零鬼影；
 * 3. 优化 SP/SSR 戳戳情绪曲线：戳一下先弹跳切 special（星星眼/Wink 1.05s）-> 自然过渡到 smile（开心回味 0.45s）-> 回到 open，
 *    眨眼压缩至极速自然的 115ms 单帧闭眼，灵动不僵硬。
 */

export type PetRarity = 'R' | 'SR' | 'SSR' | 'SP';
export type PortraitMode = 'home' | 'victory';
export type VectorSparkKind = 'heart' | 'pink_heart' | 'sparkle' | 'star' | 'coin' | 'crown';

export interface PetFrameSet {
  open: CanvasImageSource | null;
  blink?: CanvasImageSource | null;
  smile?: CanvasImageSource | null;
  special?: CanvasImageSource | null;
}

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

interface VectorSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  kind: VectorSparkKind;
  size: number;
  rot: number;
  vrot: number;
  life: number;
}

export function drawVectorSpark(
  ctx: CanvasRenderingContext2D,
  kind: VectorSparkKind,
  x: number,
  y: number,
  size: number,
  rot: number,
  alpha: number
): void {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.translate(x, y);
  ctx.rotate(rot);
  const r = size * 0.5;

  if (kind === 'heart' || kind === 'pink_heart') {
    const fill = kind === 'heart' ? '#fb7185' : '#f472b6';
    const hi = kind === 'heart' ? '#fecdd3' : '#fbcfe8';
    ctx.beginPath();
    ctx.moveTo(0, r * 0.65);
    ctx.bezierCurveTo(-r * 1.15, -r * 0.05, -r * 0.95, -r * 0.95, 0, -r * 0.35);
    ctx.bezierCurveTo(r * 0.95, -r * 0.95, r * 1.15, -r * 0.05, 0, r * 0.65);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.fillStyle = hi;
    ctx.beginPath();
    ctx.ellipse(-r * 0.36, -r * 0.28, r * 0.22, r * 0.13, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'sparkle') {
    ctx.beginPath();
    const inner = r * 0.28;
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const rad = i % 2 === 0 ? r : inner;
      const px = Math.cos(ang) * rad;
      const py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = '#fde047';
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1;
    ctx.stroke();
  } else if (kind === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? r : r * 0.48;
      const px = Math.cos(ang) * rad;
      const py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = '#facc15';
    ctx.fill();
    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  } else if (kind === 'coin') {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.66, 0, Math.PI * 2);
    ctx.fillStyle = '#fde047';
    ctx.fill();
    ctx.fillStyle = '#d97706';
    ctx.fillRect(-r * 0.14, -r * 0.34, r * 0.28, r * 0.68);
  } else if (kind === 'crown') {
    ctx.beginPath();
    ctx.moveTo(-r * 0.78, r * 0.45);
    ctx.lineTo(-r * 0.85, -r * 0.35);
    ctx.lineTo(-r * 0.30, r * 0.05);
    ctx.lineTo(0, -r * 0.62);
    ctx.lineTo(r * 0.30, r * 0.05);
    ctx.lineTo(r * 0.85, -r * 0.35);
    ctx.lineTo(r * 0.78, r * 0.45);
    ctx.closePath();
    ctx.fillStyle = '#facc15';
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  ctx.restore();
}

type ActiveExpr = 'open' | 'blink' | 'smile' | 'special';

export class PetRarity60FpsAnimator {
  private pokeT = 0;
  private spBurstT = 0;
  private microPopT = 0;
  private lastExpr: ActiveExpr = 'open';

  private smileUntil = 0;
  private specialUntil = 0;
  private nextBlinkTs = Date.now() + 1400;
  private blinkStartTs = -999;
  private doubleBlink = false;
  private nextSpecialTs = Date.now() + 5800;
  private sparks: VectorSpark[] = [];

  public triggerPoke(cx: number, cy: number, rarity: PetRarity): void {
    this.pokeT = 1.0;
    const now = Date.now();
    if (rarity === 'SP') {
      this.spBurstT = 1.0;
      this.specialUntil = now + 1050;
      this.smileUntil = now + 1500; // 星星眼后顺滑回味 450ms 笑眯眼
      this.emitSparks(cx, cy, ['coin', 'sparkle', 'crown', 'star', 'heart'], 10);
    } else if (rarity === 'SSR') {
      this.specialUntil = now + 950;
      this.smileUntil = now + 1380;
      this.emitSparks(cx, cy, ['sparkle', 'star', 'pink_heart', 'heart'], 7);
    } else if (rarity === 'SR') {
      this.smileUntil = now + 1200;
      this.emitSparks(cx, cy, ['pink_heart', 'heart', 'sparkle'], 6);
    } else {
      this.smileUntil = now + 1100;
      this.emitSparks(cx, cy, ['heart', 'sparkle'], 5);
    }
  }

  private emitSparks(cx: number, cy: number, pool: VectorSparkKind[], count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * (0.15 + Math.random() * 0.7);
      const spd = 2.0 + Math.random() * 2.5;
      this.sparks.push({
        x: cx + (Math.random() - 0.5) * 64,
        y: cy - 16,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.9,
        kind: pool[i % pool.length],
        size: 16 + Math.random() * 7,
        rot: (Math.random() - 0.5) * 0.4,
        vrot: (Math.random() - 0.5) * 0.08,
        life: 1,
      });
    }
  }

  private isBlinkingNow(nowMs: number): boolean {
    if (nowMs >= this.nextBlinkTs) {
      this.blinkStartTs = nowMs;
      this.doubleBlink = Math.random() < 0.32;
      this.nextBlinkTs = nowMs + 2600 + Math.random() * 2400;
    }
    const dt = nowMs - this.blinkStartTs;
    const inFirst = dt >= 0 && dt <= 115;
    const inSecond = this.doubleBlink && dt >= 210 && dt <= 320;
    return inFirst || inSecond;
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

    if (this.pokeT > 0) this.pokeT = Math.max(0, this.pokeT - 0.028);
    if (this.spBurstT > 0) this.spBurstT = Math.max(0, this.spBurstT - 0.028);
    if (this.microPopT > 0) this.microPopT = Math.max(0, this.microPopT - 0.09);

    const spring =
      this.pokeT > 0 ? Math.exp(-3.6 * (1 - this.pokeT)) * Math.sin((1 - this.pokeT) * Math.PI * 3.5) : 0;

    // 1. 稀有度背景光环与轨道粒子
    if (rarity === 'SP' || rarity === 'SSR' || rarity === 'SR') {
      ctx.save();
      const pulse = 0.85 + 0.15 * Math.sin(nowMs * 0.004);
      const rad = size * (rarity === 'SP' ? 0.72 : rarity === 'SSR' ? 0.65 : 0.56) * pulse;
      const grad = ctx.createRadialGradient(cx, cy, size * 0.12, cx, cy, rad);
      if (rarity === 'SP') {
        grad.addColorStop(0, 'rgba(253, 224, 71, 0.42)');
        grad.addColorStop(0.55, 'rgba(251, 146, 60, 0.20)');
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

      if (rarity === 'SP' && this.spBurstT > 0) {
        const ringProgress = 1 - this.spBurstT;
        const ringRad = size * (0.38 + ringProgress * 0.42);
        ctx.strokeStyle = `rgba(250, 204, 21, ${(this.spBurstT * 0.75).toFixed(3)})`;
        ctx.lineWidth = 3.5 * this.spBurstT + 1;
        ctx.beginPath();
        ctx.arc(cx, cy, ringRad, 0, Math.PI * 2);
        ctx.stroke();
      }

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

    // 2. 决定当前唯一的活跃表情帧（彻底禁止多帧半透明叠加重影！）
    const realNow = Date.now();
    let activeExpr: ActiveExpr = 'open';

    if (mode === 'victory') {
      const cycle = (nowMs % 2600) / 2600;
      if (cycle > 0.58 && cycle < 0.92) {
        if (frames.special && (rarity === 'SP' || rarity === 'SSR')) {
          activeExpr = 'special';
        } else if (frames.smile) {
          activeExpr = 'smile';
        }
      }
    } else {
      if (frames.special && (rarity === 'SP' || rarity === 'SSR') && nowMs >= this.nextSpecialTs) {
        this.specialUntil = realNow + 1000;
        this.nextSpecialTs = nowMs + 6400 + Math.random() * 2800;
      }

      if (realNow < this.specialUntil && frames.special) {
        activeExpr = 'special';
      } else if (realNow < this.smileUntil && frames.smile) {
        activeExpr = 'smile';
      } else if (frames.blink && this.isBlinkingNow(nowMs)) {
        activeExpr = 'blink';
      }
    }

    // 切换表情瞬间给一次 3% 的极轻 Q 弹缓冲，让切帧像动画片一样自然灵动
    if (activeExpr !== this.lastExpr) {
      if (activeExpr !== 'blink' && this.lastExpr !== 'blink') {
        this.microPopT = 1.0;
      }
      this.lastExpr = activeExpr;
    }

    const activeImg =
      activeExpr === 'special'
        ? frames.special || frames.open
        : activeExpr === 'smile'
          ? frames.smile || frames.open
          : activeExpr === 'blink'
            ? frames.blink || frames.open
            : frames.open;

    // 3. 60FPS 物理呼吸 + 微 Q 弹（单帧 100% 不透明绘制，零重影！）
    const breath = Math.sin(nowMs * 0.0028);
    const tiltAmp = rarity === 'R' ? 0.045 : rarity === 'SR' ? 0.075 : 0.095;
    const tilt = Math.sin(nowMs * 0.0019) * tiltAmp;
    const victoryHop = mode === 'victory' ? -Math.abs(Math.sin(nowMs * 0.0055)) * 7 : 0;
    const spBoost = rarity === 'SP' ? 1.2 : 1.0;
    const popPulse = Math.sin(this.microPopT * Math.PI) * 0.032;

    const sx = 1 + breath * 0.025 + spring * 0.14 * spBoost + popPulse;
    const sy = 1 - breath * 0.028 - spring * 0.12 * spBoost - popPulse * 0.7;
    const rot = tilt + spring * 0.11;
    const offsetY = -breath * 2.4 - Math.abs(spring) * (rarity === 'SP' ? 18 : 13) + victoryHop;

    ctx.save();
    ctx.translate(cx, cy + size * 0.42 + offsetY);
    ctx.rotate(rot);
    ctx.scale(sx, sy);

    const dx = -size / 2;
    const dy = -size * 0.92;
    ctx.drawImage(activeImg, dx, dy, size, size);
    ctx.restore();

    // 4. 纯矢量漂浮互动粒子
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.055;
      p.rot += p.vrot;
      p.life -= 0.017;
      if (p.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      const scalePop = p.life > 0.85 ? 0.6 + ((1 - p.life) / 0.15) * 0.4 : 1.0;
      drawVectorSpark(ctx, p.kind, p.x, p.y, p.size * scalePop, p.rot, Math.min(1, p.life * 1.35));
    }
  }
}
