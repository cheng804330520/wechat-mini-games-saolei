/**
 * 猫猫藏哪啦 v1.0.4 — 电影级慢节奏高细节 3 套特效引擎（全面解决「炸太快看不清 & 层次单薄 & 快划漏格」）
 *
 * 升级亮点：
 * 1. 特效余韵拉长至 850ms~1100ms，分为「重击闪爆 -> 大招展开 -> 柔光余韵」三段节奏；
 * 2. 3 套特效视觉骨架彻底拉开差距：
 *    - 'rainbow'   : 🌈 七彩宽幅渐变光带 + 双层呼吸光环 + 旋转四角星 + 流星拖尾
 *    - 'candy'     : 🍬 半透明高光 Q 弹大果冻块飞溅 + 爱心泡泡 + 同色格弹跳波纹
 *    - 'lightning' : ⚡ 从猫格真正劈向目标格的双层粗壮折线闪电主干 + 落点电爆火花 + 50ms 顿帧
 * 3. 多米诺波浪清格拉慢至每格 55ms 递进，并触发「高亮白边 + 1.18x Q弹回弹」反馈；
 * 4. 内置 interpolateSwipeCells(r0, c0, r1, c1) 线性插值，快速连划再也不漏中间格！
 */

declare const wx: any;

export type JuiceFxMode = 'rainbow' | 'candy' | 'lightning';

export interface Point { x: number; y: number; }
export interface DominoTarget { r: number; c: number; dist: number; }

export interface RevealBlastOptions {
  center: Point;
  boardRect: { left: number; top: number; right: number; bottom: number };
  /** 视觉目标格（同行/同列/同色块/周围8格的坐标），无论是否自动标×都可用于闪电落点/波纹展示 */
  waveTargets: DominoTarget[];
  /** 是否真正执行自动标×（由 autoMarkPrivilege 控制：付费/广告特权开启时为 true，默认 false） */
  enableAutoMarkX: boolean;
  getCellCenter: (r: number, c: number) => Point;
  /** 当开启自动标×时每格 55ms 回调；未开启时仅触发视觉高亮脉冲 */
  onCellWaveHit?: (r: number, c: number, stepIndex: number, shouldMarkX: boolean) => void;
  onComboUpdate?: (combo: number, mode: JuiceFxMode) => void;
  onHaptic?: (strength: 'light' | 'medium' | 'heavy') => void;
}

/** 解决快速划动跳格：返回从 (r0,c0) 到 (r1,c1) 沿途经过的所有格子坐标 */
export function interpolateSwipeCells(r0: number, c0: number, r1: number, c1: number): Array<{ r: number; c: number }> {
  const res: Array<{ r: number; c: number }> = [];
  const steps = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0));
  if (steps === 0) return [{ r: r1, c: c1 }];
  for (let i = 0; i <= steps; i++) {
    const r = Math.round(r0 + ((r1 - r0) * i) / steps);
    const c = Math.round(c0 + ((c1 - c0) * i) / steps);
    if (res.length === 0 || res[res.length - 1].r !== r || res[res.length - 1].c !== c) {
      res.push({ r, c });
    }
  }
  return res;
}

interface Particle {
  x: number; y: number; vx: number; vy: number;
  size: number; color: string; life: number; decay: number;
  rot: number; vrot: number;
  kind: 'star4' | 'jelly' | 'heart' | 'spark';
}
interface Shockwave {
  x: number; y: number; r: number; maxR: number;
  color: string; life: number; decay: number; width: number;
}
interface RainbowBand {
  x1: number; y1: number; x2: number; y2: number;
  life: number; maxW: number;
}
interface LightningBolt {
  pts: Point[];
  life: number;
  width: number;
}
interface TrailNode { x: number; y: number; life: number; }
interface FloatingText {
  x: number; y: number; text: string; color: string;
  life: number; decay: number; scale: number; big?: boolean;
}

export class CinematicJuiceFxEngine {
  public mode: JuiceFxMode = 'rainbow';
  private particles: Particle[] = [];
  private shockwaves: Shockwave[] = [];
  private bands: RainbowBand[] = [];
  private bolts: LightningBolt[] = [];
  private trail: TrailNode[] = [];
  private texts: FloatingText[] = [];
  private timers: Array<ReturnType<typeof setTimeout>> = [];

  private shakeTime = 0;
  private shakeMag = 0;
  private hitStopFrames = 0;
  private comboCount = 0;
  private lastRevealTs = 0;

  public setMode(mode: JuiceFxMode): void {
    this.mode = mode;
  }

  public reset(): void {
    this.timers.forEach((t) => clearTimeout(t));
    this.timers = [];
    this.particles = [];
    this.shockwaves = [];
    this.bands = [];
    this.bolts = [];
    this.trail = [];
    this.texts = [];
    this.shakeTime = 0;
    this.hitStopFrames = 0;
    this.comboCount = 0;
    this.lastRevealTs = 0;
  }

  public pushSwipePoint(x: number, y: number): void {
    this.trail.push({ x, y, life: 1 });
    if (this.trail.length > 28) this.trail.shift();
  }

  public emitMarkX(x: number, y: number): void {
    const kind = this.mode === 'candy' ? 'jelly' : this.mode === 'lightning' ? 'spark' : 'star4';
    const cols =
      this.mode === 'lightning'
        ? ['#fef08a', '#38bdf8', '#ffffff']
        : this.mode === 'candy'
        ? ['#ff6b9d', '#ffd93d', '#6bcb77', '#60a5fa']
        : ['#fde047', '#f472b6', '#c084fc', '#38bdf8'];
    this.spawn(x, y, 7, cols, 3.8, kind, 0.022);
  }

  /** 生成锯齿折线闪电路径（真正从猫格劈到目标格） */
  private makeBolt(p1: Point, p2: Point, width = 7): LightningBolt {
    const pts: Point[] = [p1];
    const segs = 6;
    const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const jitter = Math.min(26, dist * 0.14);
    for (let i = 1; i < segs; i++) {
      const f = i / segs;
      pts.push({
        x: p1.x + (p2.x - p1.x) * f + (Math.random() - 0.5) * jitter * 2,
        y: p1.y + (p2.y - p1.y) * f + (Math.random() - 0.5) * jitter * 2,
      });
    }
    pts.push(p2);
    return { pts, life: 1, width };
  }

  public triggerCatRevealBlast(opts: RevealBlastOptions): number {
    const { center, boardRect, waveTargets, enableAutoMarkX, getCellCenter } = opts;
    const now = Date.now();
    this.comboCount = now - this.lastRevealTs < 6000 ? this.comboCount + 1 : 1;
    this.lastRevealTs = now;
    opts.onComboUpdate?.(this.comboCount, this.mode);
    opts.onHaptic?.(this.mode === 'lightning' ? 'heavy' : 'medium');

    const span = Math.max(boardRect.right - boardRect.left, 320);

    // Phase 1 & 2: 明显区分 3 套风格 + 拉长至 850ms~1050ms 余韵
    if (this.mode === 'rainbow') {
      this.shakeTime = 14;
      this.shakeMag = 5;
      // 双层柔光呼吸扩散环（慢消散）
      this.shockwaves.push({ x: center.x, y: center.y, r: 10, maxR: span * 0.65, color: '#a855f7', life: 1, decay: 0.018, width: 18 });
      this.shockwaves.push({ x: center.x, y: center.y, r: 6,  maxR: span * 0.44, color: '#fde047', life: 1, decay: 0.021, width: 12 });
      // 宽幅七彩十字光幕
      this.bands.push({ x1: boardRect.left, y1: center.y, x2: boardRect.right, y2: center.y, life: 1, maxW: 34 });
      this.bands.push({ x1: center.x, y1: boardRect.top, x2: center.x, y2: boardRect.bottom, life: 1, maxW: 34 });
      this.spawn(center.x, center.y, 34, ['#fde047', '#f472b6', '#c084fc', '#38bdf8', '#4ade80'], 7.2, 'star4', 0.014);
    } else if (this.mode === 'candy') {
      this.shakeTime = 16;
      this.shakeMag = 6;
      this.shockwaves.push({ x: center.x, y: center.y, r: 10, maxR: span * 0.72, color: '#fb7185', life: 1, decay: 0.016, width: 22 });
      this.shockwaves.push({ x: center.x, y: center.y, r: 6,  maxR: span * 0.42, color: '#fde047', life: 1, decay: 0.020, width: 14 });
      // 半透明高光 Q 弹果冻方块 + 爱心泡泡漫天飞溅
      this.spawn(center.x, center.y, 26, ['#ff6b9d', '#ffd93d', '#6bcb77', '#4d96ff', '#c084fc'], 8.2, 'jelly', 0.013);
      this.spawn(center.x, center.y, 16, ['#fb7185', '#f472b6', '#fde047'], 6.2, 'heart', 0.015);
    } else {
      // lightning: 50ms 顿帧重击 + 粗壮闪电链
      this.hitStopFrames = 3;
      this.shakeTime = 18;
      this.shakeMag = 9;
      this.shockwaves.push({ x: center.x, y: center.y, r: 8, maxR: span * 0.58, color: '#38bdf8', life: 1, decay: 0.020, width: 14 });
      this.spawn(center.x, center.y, 34, ['#fef08a', '#38bdf8', '#ffffff', '#818cf8'], 9.0, 'spark', 0.016);
      // 立即向最远的同行/同列方向劈出 4 道主干闪电
      const edgePts: Point[] = [
        { x: boardRect.left + 8, y: center.y },
        { x: boardRect.right - 8, y: center.y },
        { x: center.x, y: boardRect.top + 8 },
        { x: center.x, y: boardRect.bottom - 8 },
      ];
      edgePts.forEach((ep) => this.bolts.push(this.makeBolt(center, ep, 9)));
    }

    // 飘字延迟 120ms 且上移 42px，绝不糊在刚翻出的猫脸上
    const textTimer = setTimeout(() => {
      const msg = enableAutoMarkX && waveTargets.length > 0
        ? `✨ 自动清场 +${waveTargets.length}!`
        : this.mode === 'candy'
        ? '🍬 完美找到!'
        : this.mode === 'lightning'
        ? '⚡ 精准锁定!'
        : '🌈 干得漂亮!';
      const col = this.mode === 'candy' ? '#db2777' : this.mode === 'lightning' ? '#0284c7' : '#7c3aed';
      this.texts.push({ x: center.x, y: center.y - 42, text: msg, color: col, life: 1, decay: 0.015, scale: 1.25 });
    }, 120);
    this.timers.push(textTimer);

    // Phase 3: 55ms 慢节奏波浪传递（看清每一格的连锁清场爽感！）
    waveTargets.forEach((t, idx) => {
      const timer = setTimeout(() => {
        opts.onCellWaveHit?.(t.r, t.c, idx, enableAutoMarkX);
        const tc = getCellCenter(t.r, t.c);
        if (this.mode === 'lightning') {
          this.bolts.push(this.makeBolt(center, tc, 6));
          this.spawn(tc.x, tc.y, 7, ['#fef08a', '#38bdf8', '#ffffff'], 4.8, 'spark', 0.02);
        } else if (this.mode === 'candy') {
          this.spawn(tc.x, tc.y, 7, ['#ff6b9d', '#ffd93d', '#6bcb77', '#60a5fa'], 5.2, 'jelly', 0.018);
        } else {
          this.spawn(tc.x, tc.y, 6, ['#fde047', '#f472b6', '#c084fc', '#38bdf8'], 4.5, 'star4', 0.018);
        }
      }, 90 + idx * 55);
      this.timers.push(timer);
    });

    return this.comboCount;
  }

  public triggerWinFireworks(catCenters: Point[], boardCenter: Point, onPop?: (idx: number) => void): void {
    this.shakeTime = 18;
    this.shakeMag = 6.5;
    const cols = ['#fde047', '#f472b6', '#60a5fa', '#4ade80', '#c084fc', '#fb923c'];
    const kind = this.mode === 'candy' ? 'jelly' : this.mode === 'lightning' ? 'spark' : 'star4';
    catCenters.forEach((pt, idx) => {
      const timer = setTimeout(() => {
        onPop?.(idx);
        this.shockwaves.push({ x: pt.x, y: pt.y, r: 8, maxR: 200, color: cols[idx % cols.length], life: 1, decay: 0.017, width: 12 });
        this.spawn(pt.x, pt.y, 26, cols, 8.2, kind, 0.014);
      }, idx * 120);
      this.timers.push(timer);
    });
    const t2 = setTimeout(() => {
      this.texts.push({ x: boardCenter.x, y: boardCenter.y - 20, text: '🎉 满盘狂欢通关!', color: '#f97316', life: 1.3, decay: 0.014, scale: 1.3, big: true });
    }, 360);
    this.timers.push(t2);
  }

  public consumeScreenShakeOffset(): { ox: number; oy: number; isHitStop: boolean } {
    if (this.hitStopFrames > 0) {
      this.hitStopFrames--;
      return { ox: 0, oy: 0, isHitStop: true };
    }
    if (this.shakeTime > 0) {
      const ratio = this.shakeTime / 14;
      this.shakeTime--;
      return {
        ox: (Math.random() - 0.5) * this.shakeMag * ratio,
        oy: (Math.random() - 0.5) * this.shakeMag * ratio,
        isHitStop: false,
      };
    }
    return { ox: 0, oy: 0, isHitStop: false };
  }

  public renderOverlay(ctx: CanvasRenderingContext2D): void {
    // 1. 划动流光拖尾
    if (this.trail.length > 1) {
      for (let i = 1; i < this.trail.length; i++) {
        const p0 = this.trail[i - 1], p1 = this.trail[i];
        p1.life -= 0.038;
        if (p1.life <= 0) continue;
        ctx.save();
        ctx.lineCap = 'round';
        const grad = ctx.createLinearGradient(p0.x, p0.y, p1.x, p1.y);
        grad.addColorStop(0, `rgba(253, 224, 71, ${p1.life * 0.9})`);
        grad.addColorStop(0.5, `rgba(236, 72, 153, ${p1.life * 0.9})`);
        grad.addColorStop(1, `rgba(139, 92, 246, ${p1.life * 0.9})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 16 * p1.life;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
        ctx.restore();
      }
      this.trail = this.trail.filter((p) => p.life > 0);
    }

    // 2. 七彩宽幅十字光带（带中心纯白核）
    for (let i = this.bands.length - 1; i >= 0; i--) {
      const b = this.bands[i];
      b.life -= 0.022;
      if (b.life <= 0) { this.bands.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = b.life * 0.85;
      const g = ctx.createLinearGradient(b.x1, b.y1, b.x2, b.y2);
      g.addColorStop(0.0, '#fde047');
      g.addColorStop(0.25, '#fb7185');
      g.addColorStop(0.5, '#c084fc');
      g.addColorStop(0.75, '#38bdf8');
      g.addColorStop(1.0, '#4ade80');
      ctx.strokeStyle = g;
      ctx.lineWidth = b.maxW * b.life;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke();
      // 内核纯白高光
      ctx.strokeStyle = `rgba(255,255,255,${b.life * 0.9})`;
      ctx.lineWidth = b.maxW * 0.34 * b.life;
      ctx.stroke();
      ctx.restore();
    }

    // 3. 双层折线闪电链
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const bolt = this.bolts[i];
      bolt.life -= 0.04;
      if (bolt.life <= 0) { this.bolts.splice(i, 1); continue; }
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      bolt.pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.globalAlpha = bolt.life * 0.65;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = bolt.width * 1.9 * bolt.life;
      ctx.stroke();
      ctx.globalAlpha = bolt.life;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = bolt.width * 0.6 * bolt.life;
      ctx.stroke();
      ctx.restore();
    }

    // 4. 慢消散扩散光环
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.r += (sw.maxR - sw.r) * 0.11;
      sw.life -= sw.decay;
      if (sw.life <= 0) { this.shockwaves.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = sw.life * 0.75;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = sw.width * sw.life;
      ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    // 5. 高细节多形态粒子（四角星 / 半透明高光果冻块 / 爱心 / 电火花）
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx; p.y += p.vy;
      p.vy += 0.18;
      p.vx *= 0.985;
      p.rot += p.vrot;
      p.life -= p.decay;
      if (p.life <= 0) { this.particles.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life * 1.2);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      if (p.kind === 'jelly') {
        const s = p.size * (0.6 + p.life * 0.5);
        ctx.fillStyle = p.color;
        this.roundRect(ctx, -s / 2, -s / 2, s, s, s * 0.32);
        ctx.fill();
        // 果冻高光反光点
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath();
        ctx.ellipse(-s * 0.16, -s * 0.18, s * 0.22, s * 0.11, -0.4, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'heart') {
        const s = p.size * 0.7;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.4);
        ctx.bezierCurveTo(-s, -s * 0.3, -s * 0.6, -s, 0, -s * 0.35);
        ctx.bezierCurveTo(s * 0.6, -s, s, -s * 0.3, 0, s * 0.4);
        ctx.fill();
      } else if (p.kind === 'spark') {
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 1.2, -2, p.size * 2.4, 4);
      } else {
        // 闪烁四角星
        const r = p.size;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const rad = k % 2 === 0 ? r : r * 0.35;
          const a = (k * Math.PI) / 4;
          if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 6. 弹跳飘字（上移避开猫脸）
    for (let i = this.texts.length - 1; i >= 0; i--) {
      const ft = this.texts[i];
      ft.y -= 0.75;
      ft.scale += (1 - ft.scale) * 0.16;
      ft.life -= ft.decay;
      if (ft.life <= 0) { this.texts.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, ft.life * 1.3);
      ctx.translate(ft.x, ft.y);
      ctx.scale(ft.scale, ft.scale);
      ctx.font = ft.big ? '900 28px sans-serif' : '900 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeText(ft.text, 0, 0);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, 0, 0);
      ctx.restore();
    }
  }

  private spawn(
    x: number, y: number, count: number, colors: string[],
    speed: number, kind: Particle['kind'], decay: number
  ): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = speed * (0.35 + Math.random() * 0.85);
      this.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.4,
        size: kind === 'jelly' ? 9 + Math.random() * 9 : 6 + Math.random() * 8,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: decay * (0.8 + Math.random() * 0.5),
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.2,
        kind,
      });
    }
  }

  private roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}
