/**
 * 猫猫藏哪啦 v1.0.3 — 3 套「满盘乱炸」爽感特效引擎（支持微信小游戏 Canvas & H5 双端）
 *
 * 内置 3 套可随时切换对比的特效预设：
 * - 'rainbow'   : 🌈 彩虹冲击波（紫金流光拖尾 + 十字激光波 + 多米诺星尘清格）
 * - 'candy'     : 🍬 果冻大爆破（开心消消乐式全盘果冻弹跳 + 彩色糖豆炸裂）
 * - 'lightning' : ⚡ 雷霆闪电链（45ms 顿帧重击 Hit-Stop + 金蓝闪电链劈穿全盘 + 强震屏）
 */

declare const wx: any;

export type JuiceFxMode = 'rainbow' | 'candy' | 'lightning';

export interface Point {
  x: number;
  y: number;
}

export interface DominoTarget {
  r: number;
  c: number;
  dist: number;
}

export interface JuiceFxCallbacks {
  /** 当每个多米诺自动清格触发时回调（调用方把该格标为 X 并播放升调音效） */
  onDominoMarkX?: (r: number, c: number, stepIndex: number) => void;
  /** 连击更新回调（用于展示右上角紫金连击徽章） */
  onComboUpdate?: (combo: number, mode: JuiceFxMode) => void;
  /** 触发微震动（微信端调用 wx.vibrateShort） */
  onHaptic?: (strength: 'light' | 'medium' | 'heavy') => void;
}

const STORAGE_KEY_FX_MODE = 'maomao_juice_fx_mode_v1';
const STORAGE_KEY_STAGE_ON = 'maomao_top_pet_stage_on_v1';

export const JUICE_FX_LABELS: Record<JuiceFxMode, string> = {
  rainbow: '🌈 彩虹冲击波',
  candy: '🍬 果冻大爆破',
  lightning: '⚡ 雷霆闪电链',
};

export function getJuiceFxMode(): JuiceFxMode {
  try {
    const val =
      typeof wx !== 'undefined' && typeof wx.getStorageSync === 'function'
        ? wx.getStorageSync(STORAGE_KEY_FX_MODE)
        : typeof localStorage !== 'undefined'
        ? localStorage.getItem(STORAGE_KEY_FX_MODE)
        : null;
    if (val === 'rainbow' || val === 'candy' || val === 'lightning') return val;
  } catch {}
  return 'rainbow';
}

export function setJuiceFxMode(mode: JuiceFxMode): void {
  try {
    if (typeof wx !== 'undefined' && typeof wx.setStorageSync === 'function') {
      wx.setStorageSync(STORAGE_KEY_FX_MODE, mode);
    } else if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_FX_MODE, mode);
    }
  } catch {}
}

export function getTopPetStageEnabled(): boolean {
  try {
    const val =
      typeof wx !== 'undefined' && typeof wx.getStorageSync === 'function'
        ? wx.getStorageSync(STORAGE_KEY_STAGE_ON)
        : typeof localStorage !== 'undefined'
        ? localStorage.getItem(STORAGE_KEY_STAGE_ON)
        : null;
    if (val === '0' || val === 0 || val === false) return false;
  } catch {}
  return true;
}

export function setTopPetStageEnabled(enabled: boolean): void {
  try {
    if (typeof wx !== 'undefined' && typeof wx.setStorageSync === 'function') {
      wx.setStorageSync(STORAGE_KEY_STAGE_ON, enabled ? 1 : 0);
    } else if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_STAGE_ON, enabled ? '1' : '0');
    }
  } catch {}
}

/**
 * 计算召唤出 (r, c) 萌宠后，所有逻辑上 100% 确定无猫的空格（同行/同列/同色块/周围8格），
 * 按距萌宠的欧氏距离升序排列，用于 32ms 波浪式多米诺自动清格。
 */
export function collectAutoEliminateTargets(
  n: number,
  regions: number[][],
  cellStates: number[][], // 0 = 空, 1 = X, 2 = 猫
  r: number,
  c: number
): DominoTarget[] {
  const reg = regions[r][c];
  const targets: DominoTarget[] = [];
  for (let rr = 0; rr < n; rr++) {
    for (let cc = 0; cc < n; cc++) {
      if (rr === r && cc === c) continue;
      if (cellStates[rr][cc] !== 0) continue;
      const sameRow = rr === r;
      const sameCol = cc === c;
      const sameReg = regions[rr][cc] === reg;
      const adj8 = Math.abs(rr - r) <= 1 && Math.abs(cc - c) <= 1;
      if (sameRow || sameCol || sameReg || adj8) {
        targets.push({ r: rr, c: cc, dist: Math.hypot(rr - r, cc - c) });
      }
    }
  }
  targets.sort((a, b) => a.dist - b.dist);
  return targets;
}

interface Particle {
  x: number; y: number; vx: number; vy: number;
  size: number; color: string; life: number; decay: number;
  rot: number; vrot: number; shape: 'star' | 'circle' | 'spark';
}
interface Shockwave {
  x: number; y: number; r: number; maxR: number;
  color: string; life: number; width: number;
}
interface Beam {
  x1: number; y1: number; x2: number; y2: number;
  life: number; color1: string; color2: string;
}
interface LightningArc {
  x1: number; y1: number; x2: number; y2: number; life: number;
}
interface TrailNode {
  x: number; y: number; life: number;
}
interface FloatingText {
  x: number; y: number; text: string; color: string; life: number; big?: boolean;
}

export class JuiceFxEngine {
  public mode: JuiceFxMode = getJuiceFxMode();
  private particles: Particle[] = [];
  private shockwaves: Shockwave[] = [];
  private beams: Beam[] = [];
  private lightningArcs: LightningArc[] = [];
  private ribbonTrail: TrailNode[] = [];
  private floatingTexts: FloatingText[] = [];
  private pendingTimers: Array<ReturnType<typeof setTimeout>> = [];

  private shakeTime = 0;
  private shakeMag = 0;
  private hitStopFrames = 0;
  private comboCount = 0;
  private lastRevealTs = 0;

  public setMode(mode: JuiceFxMode): void {
    this.mode = mode;
    setJuiceFxMode(mode);
  }

  /** 切关 / 重开时清理所有粒子与未执行的多米诺定时器 */
  public reset(): void {
    this.pendingTimers.forEach((t) => clearTimeout(t));
    this.pendingTimers = [];
    this.particles = [];
    this.shockwaves = [];
    this.beams = [];
    this.lightningArcs = [];
    this.ribbonTrail = [];
    this.floatingTexts = [];
    this.shakeTime = 0;
    this.hitStopFrames = 0;
    this.comboCount = 0;
    this.lastRevealTs = 0;
  }

  /** 手指划动打 X 时每帧追加轨迹点 */
  public pushSwipePoint(x: number, y: number): void {
    this.ribbonTrail.push({ x, y, life: 1 });
    if (this.ribbonTrail.length > 24) this.ribbonTrail.shift();
  }

  /** 单格划 X 时的轻量星光反馈 */
  public emitMarkX(x: number, y: number): void {
    const colors =
      this.mode === 'lightning'
        ? ['#fef08a', '#38bdf8', '#ffffff']
        : ['#fde047', '#f472b6', '#c084fc'];
    this.spawnParticles(x, y, 6, colors, 4.2, this.mode === 'candy' ? 'circle' : 'star');
  }

  /**
   * 召唤出一只正确萌宠时的核心「满盘爆破」入口！
   * @param center 萌宠格子中心坐标
   * @param boardRect 棋盘可视矩形 { left, top, right, bottom }
   * @param targets 由 collectAutoEliminateTargets 计算出的多米诺自动清格列表
   * @param getCellCenter 将 (r, c) 转为画布坐标的函数
   * @param callbacks 触发标 X、连击徽章与震动回调
   */
  public triggerCatRevealBlast(
    center: Point,
    boardRect: { left: number; top: number; right: number; bottom: number },
    targets: DominoTarget[],
    getCellCenter: (r: number, c: number) => Point,
    callbacks?: JuiceFxCallbacks
  ): number {
    const now = Date.now();
    this.comboCount = now - this.lastRevealTs < 5500 ? this.comboCount + 1 : 1;
    this.lastRevealTs = now;
    callbacks?.onComboUpdate?.(this.comboCount, this.mode);
    callbacks?.onHaptic?.(this.mode === 'lightning' ? 'heavy' : 'medium');

    const boardSpan = Math.max(boardRect.right - boardRect.left, 300);

    if (this.mode === 'rainbow') {
      this.shakeTime = 10;
      this.shakeMag = 4.5;
      this.shockwaves.push({ x: center.x, y: center.y, r: 12, maxR: boardSpan * 0.55, color: '#a855f7', life: 1, width: 12 });
      this.shockwaves.push({ x: center.x, y: center.y, r: 8, maxR: boardSpan * 0.36, color: '#fde047', life: 1, width: 7 });
      this.beams.push({ x1: boardRect.left, y1: center.y, x2: boardRect.right, y2: center.y, life: 1, color1: '#fde047', color2: '#ec4899' });
      this.beams.push({ x1: center.x, y1: boardRect.top, x2: center.x, y2: boardRect.bottom, life: 1, color1: '#60a5fa', color2: '#a855f7' });
      this.spawnParticles(center.x, center.y, 26, ['#fde047', '#f472b6', '#c084fc', '#38bdf8', '#4ade80'], 8, 'star');
      if (targets.length > 0) {
        this.floatingTexts.push({ x: center.x, y: center.y - 18, text: `+${targets.length} 连锁清场!`, color: '#7c3aed', life: 1 });
      }
    } else if (this.mode === 'candy') {
      this.shakeTime = 12;
      this.shakeMag = 5.5;
      this.shockwaves.push({ x: center.x, y: center.y, r: 10, maxR: boardSpan * 0.62, color: '#f472b6', life: 1, width: 16 });
      this.spawnParticles(center.x, center.y, 38, ['#ff6b9d', '#ffd93d', '#6bcb77', '#4d96ff', '#c084fc'], 9.5, 'circle');
      this.floatingTexts.push({ x: center.x, y: center.y - 18, text: '🍬 甜甜大爆破!', color: '#db2777', life: 1 });
    } else if (this.mode === 'lightning') {
      this.hitStopFrames = 3; // 约 45ms 顿帧强击打感
      this.shakeTime = 14;
      this.shakeMag = 8;
      this.shockwaves.push({ x: center.x, y: center.y, r: 10, maxR: boardSpan * 0.5, color: '#38bdf8', life: 1, width: 9 });
      this.spawnParticles(center.x, center.y, 30, ['#fef08a', '#38bdf8', '#ffffff', '#818cf8'], 10.5, 'spark');
      this.floatingTexts.push({ x: center.x, y: center.y - 18, text: '⚡ 雷霆连锁!', color: '#0284c7', life: 1 });
    }

    // 32ms 波浪式多米诺自动清格
    targets.forEach((t, idx) => {
      const timer = setTimeout(() => {
        callbacks?.onDominoMarkX?.(t.r, t.c, idx);
        const tc = getCellCenter(t.r, t.c);
        if (this.mode === 'lightning') {
          this.lightningArcs.push({ x1: center.x, y1: center.y, x2: tc.x, y2: tc.y, life: 1 });
          this.spawnParticles(tc.x, tc.y, 6, ['#fef08a', '#38bdf8', '#ffffff'], 4.5, 'spark');
        } else if (this.mode === 'candy') {
          this.spawnParticles(tc.x, tc.y, 8, ['#ff6b9d', '#ffd93d', '#6bcb77', '#ffffff'], 5.2, 'circle');
        } else {
          this.spawnParticles(tc.x, tc.y, 6, ['#fde047', '#f472b6', '#c084fc'], 4.5, 'star');
        }
      }, 45 + idx * 32);
      this.pendingTimers.push(timer);
    });

    return this.comboCount;
  }

  /** 通关瞬间全盘烟花狂欢 */
  public triggerWinFireworks(
    catCenters: Point[],
    boardCenter: Point,
    onPop?: (idx: number) => void
  ): void {
    this.shakeTime = 14;
    this.shakeMag = 6;
    const cols = ['#fde047', '#f472b6', '#60a5fa', '#4ade80', '#c084fc', '#fb923c'];
    catCenters.forEach((pt, idx) => {
      const timer = setTimeout(() => {
        onPop?.(idx);
        this.shockwaves.push({ x: pt.x, y: pt.y, r: 8, maxR: 180, color: cols[idx % cols.length], life: 1, width: 10 });
        this.spawnParticles(pt.x, pt.y, 24, cols, 8.5, this.mode === 'candy' ? 'circle' : 'star');
      }, idx * 95);
      this.pendingTimers.push(timer);
    });
    const textTimer = setTimeout(() => {
      this.floatingTexts.push({ x: boardCenter.x, y: boardCenter.y, text: '🎉 满盘狂欢通关!', color: '#f97316', life: 1.4, big: true });
    }, 320);
    this.pendingTimers.push(textTimer);
  }

  /** 返回当前帧的震屏偏移量（绘制棋盘前先 ctx.translate(ox, oy)） */
  public consumeScreenShakeOffset(): { ox: number; oy: number; isHitStop: boolean } {
    if (this.hitStopFrames > 0) {
      this.hitStopFrames--;
      return { ox: 0, oy: 0, isHitStop: true };
    }
    if (this.shakeTime > 0) {
      const ratio = this.shakeTime / 10;
      const ox = (Math.random() - 0.5) * this.shakeMag * ratio;
      const oy = (Math.random() - 0.5) * this.shakeMag * ratio;
      this.shakeTime--;
      return { ox, oy, isHitStop: false };
    }
    return { ox: 0, oy: 0, isHitStop: false };
  }

  /** 在棋盘绘制完成后叠加绘制所有炫酷特效层（60fps） */
  public renderOverlay(ctx: CanvasRenderingContext2D): void {
    // 1. 彩虹流光划动拖尾
    if (this.ribbonTrail.length > 1) {
      for (let i = 1; i < this.ribbonTrail.length; i++) {
        const p0 = this.ribbonTrail[i - 1];
        const p1 = this.ribbonTrail[i];
        p1.life -= 0.05;
        if (p1.life <= 0) continue;
        ctx.save();
        ctx.lineCap = 'round';
        const grad = ctx.createLinearGradient(p0.x, p0.y, p1.x, p1.y);
        grad.addColorStop(0, `rgba(253, 224, 71, ${p1.life})`);
        grad.addColorStop(0.5, `rgba(236, 72, 153, ${p1.life})`);
        grad.addColorStop(1, `rgba(139, 92, 246, ${p1.life})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 14 * p1.life;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
        ctx.restore();
      }
      this.ribbonTrail = this.ribbonTrail.filter((p) => p.life > 0);
    }

    // 2. 十字彩虹光波
    for (let i = this.beams.length - 1; i >= 0; i--) {
      const b = this.beams[i];
      b.life -= 0.05;
      if (b.life <= 0) { this.beams.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = b.life;
      const g = ctx.createLinearGradient(b.x1, b.y1, b.x2, b.y2);
      g.addColorStop(0, b.color1);
      g.addColorStop(0.5, '#ffffff');
      g.addColorStop(1, b.color2);
      ctx.strokeStyle = g;
      ctx.lineWidth = 22 * b.life;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. 雷霆闪电链
    for (let i = this.lightningArcs.length - 1; i >= 0; i--) {
      const a = this.lightningArcs[i];
      a.life -= 0.085;
      if (a.life <= 0) { this.lightningArcs.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = a.life;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 6 * a.life;
      ctx.beginPath();
      ctx.moveTo(a.x1, a.y1);
      for (let s = 1; s < 5; s++) {
        const f = s / 5;
        ctx.lineTo(
          a.x1 + (a.x2 - a.x1) * f + (Math.random() - 0.5) * 20,
          a.y1 + (a.y2 - a.y1) * f + (Math.random() - 0.5) * 20
        );
      }
      ctx.lineTo(a.x2, a.y2);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5 * a.life;
      ctx.stroke();
      ctx.restore();
    }

    // 4. 环形冲击波
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.r += (sw.maxR - sw.r) * 0.17;
      sw.life -= 0.045;
      if (sw.life <= 0) { this.shockwaves.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = sw.life;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = sw.width * sw.life;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 5. 粒子（星星 / 糖豆 / 电火花）
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx; p.y += p.vy;
      p.vy += 0.22;
      p.vx *= 0.98;
      p.rot += p.vrot;
      p.life -= p.decay;
      if (p.life <= 0) { this.particles.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      if (p.shape === 'star') {
        this.drawStar(ctx, p.x, p.y, p.size, p.rot);
      } else if (p.shape === 'spark') {
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillRect(-p.size, -1.8, p.size * 2.2, 3.6);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 6. 飘字提示
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 1.0;
      ft.life -= 0.024;
      if (ft.life <= 0) { this.floatingTexts.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, ft.life);
      ctx.font = ft.big ? '900 28px sans-serif' : '900 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }
  }

  private spawnParticles(
    x: number, y: number, count: number,
    colors: string[], speed: number, shape: 'star' | 'circle' | 'spark'
  ): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = speed * (0.4 + Math.random() * 0.85);
      this.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.2,
        size: 4 + Math.random() * 7,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: 0.02 + Math.random() * 0.018,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        shape,
      });
    }
  }

  private drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
