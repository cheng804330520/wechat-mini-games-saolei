/**
 * 猫猫藏哪啦 v1.4.3 — 按棋盘难度分档的「等距均匀拉开 → 蓄力 → 齐刷刷回撞 → 停留」庆祝动画标准件
 *
 * 自动按棋盘尺寸匹配 3 档手感（与 Canvas 实机预览 100% 同款参数）：
 * - 4×4 ~ 5×5（轻快利落微撞）   ：总时长 1.32s，拉距 +6.2px，碰撞挤压 -2.4px，微震 2.0px
 * - 6×6 ~ 7×7（干脆磁吸撞击）   ：总时长 1.52s，拉距 +8.5px，碰撞挤压 -3.2px，微震 3.2px
 * - 8×8 及以上（大幅强力撞击）  ：总时长 1.68s，拉距 +11.0px，碰撞挤压 -3.8px，微震 4.8px
 *
 * 100% 兼容旧调用接口（getTileTransform + update + start + reset），并新增 renderImpactOverlay 渲染碰撞金环与星芒礼花！
 */

export interface TileWaveTransform {
  offsetX: number;
  offsetY: number;
  scale: number;
  rot: number;
  glowAlpha: number;
}

export interface BoardFrameTransform {
  extraBoardSize: number;
  shakeX: number;
  shakeY: number;
}

interface TierPreset {
  expandEnd: number;
  holdPeak: number;
  collideAt: number;
  settleEnd: number;
  totalMs: number;
  extraGapPx: number;
  crushGapPx: number;
  shakeAmp: number;
  sparkCount: number;
}

interface ImpactSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  rot: number;
}

const PRESETS: Record<'small' | 'medium' | 'large', TierPreset> = {
  small: {
    expandEnd: 320,
    holdPeak: 390,
    collideAt: 640,
    settleEnd: 940,
    totalMs: 1320,
    extraGapPx: 6.2,
    crushGapPx: -2.4,
    shakeAmp: 2.0,
    sparkCount: 20,
  },
  medium: {
    expandEnd: 380,
    holdPeak: 470,
    collideAt: 760,
    settleEnd: 1120,
    totalMs: 1520,
    extraGapPx: 8.5,
    crushGapPx: -3.2,
    shakeAmp: 3.2,
    sparkCount: 28,
  },
  large: {
    expandEnd: 440,
    holdPeak: 550,
    collideAt: 860,
    settleEnd: 1240,
    totalMs: 1680,
    extraGapPx: 11.0,
    crushGapPx: -3.8,
    shakeAmp: 4.8,
    sparkCount: 38,
  },
};

const IDENTITY_TILE: TileWaveTransform = { offsetX: 0, offsetY: 0, scale: 1, rot: 0, glowAlpha: 0 };
const IDENTITY_FRAME: BoardFrameTransform = { extraBoardSize: 0, shakeX: 0, shakeY: 0 };
const SPARK_COLORS = ['#fde047', '#fb923c', '#f472b6', '#38bdf8', '#4ade80', '#c084fc'];

export class VictoryBoardWaveAnimator {
  private active = false;
  private completed = false;
  private impactTriggered = false;
  private startTs = 0;
  private gridSize = 6;
  private preset: TierPreset = PRESETS.medium;
  private onCompleteCb: (() => void) | null = null;
  private onImpactCb: (() => void) | null = null;
  private sparks: ImpactSpark[] = [];

  /**
   * 启动通关均匀拉开 -> 回撞动画
   * @param onComplete 动画与停留结束后回调（弹出胜利结算弹窗）
   * @param gridSize 棋盘边长（4/5 -> 1.32s；6/7 -> 1.52s；8+ -> 1.68s）
   * @param onImpact 可选：碰撞瞬间回调（可触发一次「太棒啦!」大字或震动）
   */
  public start(
    onComplete: () => void,
    gridSize: number = 6,
    onImpact?: () => void,
    nowMs: number = Date.now()
  ): void {
    this.active = true;
    this.completed = false;
    this.impactTriggered = false;
    this.startTs = nowMs;
    this.gridSize = Math.max(4, gridSize);
    this.preset =
      this.gridSize <= 5 ? PRESETS.small : this.gridSize <= 7 ? PRESETS.medium : PRESETS.large;
    this.onCompleteCb = onComplete;
    this.onImpactCb = onImpact ?? null;
    this.sparks = [];
  }

  public isPlaying(): boolean {
    return this.active;
  }

  public reset(): void {
    this.active = false;
    this.completed = false;
    this.impactTriggered = false;
    this.onCompleteCb = null;
    this.onImpactCb = null;
    this.sparks = [];
  }

  private getGapState(elapsed: number): { gap: number; scale: number; glow: number } {
    const cfg = this.preset;
    if (elapsed < cfg.expandEnd) {
      const t = elapsed / cfg.expandEnd;
      const ease = 1 - Math.pow(1 - t, 3);
      return { gap: cfg.extraGapPx * ease, scale: 1 - 0.04 * ease, glow: 0.25 * ease };
    }
    if (elapsed < cfg.holdPeak) {
      return { gap: cfg.extraGapPx, scale: 0.96, glow: 0.30 };
    }
    if (elapsed < cfg.collideAt) {
      const t = (elapsed - cfg.holdPeak) / (cfg.collideAt - cfg.holdPeak);
      const easeIn = t * t * t;
      const gap = cfg.extraGapPx + (cfg.crushGapPx - cfg.extraGapPx) * easeIn;
      return { gap, scale: 0.96 + 0.08 * easeIn, glow: 0.30 + 0.55 * easeIn };
    }
    if (elapsed < cfg.settleEnd) {
      const t = (elapsed - cfg.collideAt) / (cfg.settleEnd - cfg.collideAt);
      const damp = Math.exp(-5.0 * t) * Math.cos(t * Math.PI * 2.5);
      return {
        gap: cfg.crushGapPx * damp,
        scale: 1 + 0.07 * damp,
        glow: Math.max(0, 0.75 * (1 - t * 1.5)),
      };
    }
    return { gap: 0, scale: 1, glow: 0 };
  }

  public update(nowMs: number = Date.now()): void {
    if (!this.active) return;
    const elapsed = Math.max(0, nowMs - this.startTs);

    if (elapsed >= this.preset.collideAt && !this.impactTriggered) {
      this.impactTriggered = true;
      this.onImpactCb?.();
    }

    if (elapsed >= this.preset.totalMs && !this.completed) {
      this.completed = true;
      this.active = false;
      const cb = this.onCompleteCb;
      this.onCompleteCb = null;
      cb?.();
    }
  }

  /** 获取棋盘外框同步缩放与碰撞微震参数 */
  public getBoardFrameTransform(nowMs: number = Date.now()): BoardFrameTransform {
    if (!this.active) return IDENTITY_FRAME;
    const elapsed = Math.max(0, nowMs - this.startTs);
    const st = this.getGapState(elapsed);
    let shakeX = 0;
    let shakeY = 0;
    if (elapsed >= this.preset.collideAt && elapsed < this.preset.collideAt + 180) {
      const k = 1 - (elapsed - this.preset.collideAt) / 180;
      shakeX = (Math.random() - 0.5) * 2 * this.preset.shakeAmp * k;
      shakeY = (Math.random() - 0.5) * 2 * this.preset.shakeAmp * k;
    }
    return {
      extraBoardSize: st.gap * (this.gridSize - 1),
      shakeX,
      shakeY,
    };
  }

  /** 获取任意 (row, col) 格子的严格等距拉开 / 回撞变换 */
  public getTileTransform(
    row: number,
    col: number,
    rows: number,
    cols: number,
    nowMs: number = Date.now()
  ): TileWaveTransform {
    if (!this.active) return IDENTITY_TILE;
    const elapsed = Math.max(0, nowMs - this.startTs);
    const st = this.getGapState(elapsed);
    const midR = (rows - 1) / 2;
    const midC = (cols - 1) / 2;
    return {
      offsetX: (col - midC) * st.gap,
      offsetY: (row - midR) * st.gap,
      scale: st.scale,
      rot: 0,
      glowAlpha: st.glow,
    };
  }

  /** 在棋盘正上方绘制碰撞瞬间的金色冲击波环与星芒礼花 */
  public renderImpactOverlay(
    ctx: CanvasRenderingContext2D,
    boardCx: number,
    boardCy: number,
    nowMs: number = Date.now()
  ): void {
    if (!this.active && this.sparks.length === 0) return;
    const elapsed = Math.max(0, nowMs - this.startTs);

    if (this.active && elapsed >= this.preset.collideAt && this.sparks.length === 0 && elapsed < this.preset.collideAt + 80) {
      const count = this.preset.sparkCount;
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const spd = 2.8 + Math.random() * 4.5;
        this.sparks.push({
          x: boardCx,
          y: boardCy,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 5 + Math.random() * 5.5,
          color: SPARK_COLORS[i % SPARK_COLORS.length],
          life: 1.0,
          rot: Math.random() * Math.PI,
        });
      }
    }

    // 碰撞冲击波金环
    if (this.active && elapsed >= this.preset.collideAt && elapsed < this.preset.collideAt + 460) {
      const rt = (elapsed - this.preset.collideAt) / 460;
      const rad = 36 + rt * 185;
      ctx.save();
      ctx.strokeStyle = `rgba(250, 204, 21, ${((1 - rt) * 0.9).toFixed(3)})`;
      ctx.lineWidth = (1 - rt) * 7 + 1.5;
      ctx.beginPath();
      ctx.arc(boardCx, boardCy, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 碰撞星芒礼花
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= 0.024;
      if (p.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot + p.life * 3);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4;
        const rr = j % 2 === 0 ? p.size : p.size * 0.35;
        if (j === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
}

export const victoryBoardWave = new VictoryBoardWaveAnimator();
