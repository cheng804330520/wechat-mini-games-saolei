/**
 * 猫猫藏哪啦 v1.1.0 — 原生 3D 三帧表情 (open/blink/smile) × 60FPS 丝滑渲染器
 *
 * 彻底告别 12FPS 离散精灵表的「慢眨眼 + 卡顿感」：
 * - 第一批 4 只主力宠 (cat / bear / shiba / cow_cat) 直接使用像素对齐的原生 3D 睁眼 / 毛绒闭眼 / 开心笑眯眼透明 PNG；
 * - 150ms 极速自然眨眼（45ms闭 -> 55ms停 -> 50ms睁，偶尔连眨两下）；
 * - 首页点击大萌宠支持「戳戳撸宠」：立刻切原生 3D 笑眯眼 + Q 弹蹭蹭 + 冒爱心；
 * - 通关胜利弹窗自动展示「原生 3D 笑眯眼」欢呼！
 * - 其余暂未出 3 帧的宠物自动用高清静态 PNG + 60FPS 丝滑呼吸歪头，全 48 只即刻丝滑，后续分批丢入 pets_3f/ 即自动升级！
 */

export interface Pet3FrameSet {
  open: CanvasImageSource | null;
  blink?: CanvasImageSource | null;
  smile?: CanvasImageSource | null;
}

/** 已升级原生 3D 三帧表情的宠物 ID（后续第二/三批只需往此集合加 ID 并放入 PNG） */
export const PETS_WITH_3F_SET = new Set<string>(['cat', 'bear', 'shiba', 'cow_cat']);

interface PokeSpark {
  x: number; y: number; vx: number; vy: number; emoji: string; size: number; life: number;
}

export class Pet60FpsAnimator {
  private pokeT = 0;
  private smileUntil = 0;
  private smileBlend = 0;
  private nextBlinkTs = Date.now() + 1200;
  private blinkStartTs = -999;
  private doubleBlink = false;
  private sparks: PokeSpark[] = [];

  /** 首页点击大萌宠「戳戳撸宠」时调用！ */
  public triggerPokeSmile(cx: number, cy: number): void {
    this.pokeT = 1.0;
    this.smileUntil = Date.now() + 1350;
    const pool = ['❤️', '✨', '💖'];
    for (let i = 0; i < 5; i++) {
      const ang = -Math.PI * (0.2 + Math.random() * 0.6);
      const spd = 2.0 + Math.random() * 2.2;
      this.sparks.push({
        x: cx + (Math.random() - 0.5) * 60,
        y: cy - 16,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.8,
        emoji: pool[i % pool.length],
        size: 18 + Math.random() * 6,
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

  /**
   * 在首页居中位 / 通关胜利弹窗 C 位渲染 60FPS 丝滑萌宠
   * @param forceSmile 通关胜利弹窗传入 true，直接展示开心笑眯眼
   */
  public renderPortrait(
    ctx: CanvasRenderingContext2D,
    frames: Pet3FrameSet,
    cx: number,
    cy: number,
    size: number,
    nowMs: number,
    forceSmile = false
  ): void {
    if (!frames.open) return;

    if (this.pokeT > 0) this.pokeT = Math.max(0, this.pokeT - 0.025);
    const spring =
      this.pokeT > 0 ? Math.exp(-3.5 * (1 - this.pokeT)) * Math.sin((1 - this.pokeT) * Math.PI * 3.5) : 0;

    const wantSmile = forceSmile || Date.now() < this.smileUntil ? 1 : 0;
    this.smileBlend += (wantSmile - this.smileBlend) * 0.22;
    const blinkAlpha = this.smileBlend > 0.2 ? 0 : this.getBlinkAlpha(nowMs);

    const breath = Math.sin(nowMs * 0.0028);
    const tilt = Math.sin(nowMs * 0.0018);
    const sx = 1 + breath * 0.028 + spring * 0.16;
    const sy = 1 - breath * 0.030 - spring * 0.14;
    const rot = tilt * 0.07 + spring * 0.12;
    const offsetY = -breath * 2.5 - Math.abs(spring) * 14;

    ctx.save();
    // 底部重心缩放更自然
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
    ctx.restore();

    // 撸宠爱心粒子
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.life -= 0.018;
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
