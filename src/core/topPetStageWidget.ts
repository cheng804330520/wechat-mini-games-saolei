/**
 * 猫猫藏哪啦 v1.0.3 — 棋盘上方「活体萌宠应援舞台」组件（对标热门视频顶部 3D 小熊猫）
 * 直接复用玩家当前出战萌宠的静态/20帧精灵贴图，零额外包体开销！
 */

export type StageMood = 'idle' | 'happy' | 'hype' | 'oops' | 'win';

interface StageSpark {
  x: number; y: number; vx: number; vy: number;
  size: number; color: string; life: number;
}

export class TopPetStageWidget {
  private mood: StageMood = 'idle';
  private timer = 0;
  private aura = 0;
  private sparks: StageSpark[] = [];

  public trigger(mood: StageMood, centerX: number, centerY: number): void {
    this.mood = mood;
    this.timer = mood === 'win' ? 110 : 45;
    this.aura = mood === 'oops' ? 0 : 1;
    if (mood === 'oops') return;
    const cols = ['#fde047', '#f472b6', '#60a5fa', '#4ade80', '#c084fc'];
    const count = mood === 'win' ? 32 : 16;
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * Math.random();
      const spd = 2.5 + Math.random() * 5.5;
      this.sparks.push({
        x: centerX + (Math.random() - 0.5) * 40,
        y: centerY + 12,
        vx: Math.cos(ang) * spd * 1.3,
        vy: Math.sin(ang) * spd - 1.2,
        size: 4 + Math.random() * 5,
        color: cols[i % cols.length],
        life: 1,
      });
    }
  }

  /**
   * 在棋盘上方的舞台区域渲染萌宠应援动作
   * @param ctx Canvas 2D 上下文
   * @param petImage 当前出战萌宠 Image（或其 20 帧精灵单帧）
   * @param cx 舞台中心 x
   * @param cy 舞台中心 y
   * @param size 萌宠绘制尺寸（建议 64~78px）
   * @param nowMs 当前时间戳 performance.now()
   */
  public render(
    ctx: CanvasRenderingContext2D,
    petImage: CanvasImageSource | null,
    cx: number,
    cy: number,
    size: number,
    nowMs: number
  ): void {
    let jumpY = Math.sin(nowMs * 0.004) * 2.5;
    let rot = Math.sin(nowMs * 0.002) * 0.04;
    let sx = 1 + Math.sin(nowMs * 0.004) * 0.025;
    let sy = 1 - Math.sin(nowMs * 0.004) * 0.025;

    if (this.timer > 0) {
      this.timer--;
      if (this.mood === 'happy' || this.mood === 'hype') {
        const p = this.timer / 45;
        jumpY = -Math.abs(Math.sin(p * Math.PI * 2)) * (this.mood === 'hype' ? 14 : 11);
        rot = Math.sin(p * Math.PI * 4) * 0.16;
        sx = 1 + Math.sin(p * Math.PI * 4) * 0.12;
        sy = 1 - Math.sin(p * Math.PI * 4) * 0.10;
      } else if (this.mood === 'win') {
        const p = this.timer / 110;
        jumpY = -Math.abs(Math.sin(p * Math.PI * 6)) * 14;
        rot = Math.sin(p * Math.PI * 8) * 0.2;
        sx = 1.08;
        sy = 1.08;
      } else if (this.mood === 'oops') {
        jumpY = 0;
        rot = Math.sin(this.timer * 0.9) * 0.2;
      }
      this.aura = Math.max(0, this.aura - 0.022);
    }

    // 软萌云朵/暖黄坐垫
    ctx.save();
    ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + size * 0.42, size * 0.72, size * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 欢呼金色光环
    if (this.aura > 0.02) {
      ctx.save();
      const grad = ctx.createRadialGradient(cx, cy + jumpY, 6, cx, cy + jumpY, size * 0.85);
      grad.addColorStop(0, `rgba(253, 224, 71, ${this.aura * 0.8})`);
      grad.addColorStop(0.6, `rgba(244, 114, 182, ${this.aura * 0.35})`);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy + jumpY, size * 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 绘制出战萌宠
    if (petImage) {
      ctx.save();
      ctx.translate(cx, cy + jumpY);
      ctx.rotate(rot);
      ctx.scale(sx, sy);
      ctx.drawImage(petImage, -size / 2, -size / 2, size, size);
      ctx.restore();
    }

    // 舞台应援星光粒子
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.16; p.life -= 0.024;
      if (p.life <= 0) { this.sparks.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
