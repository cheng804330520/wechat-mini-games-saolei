/**
 * 猫猫藏哪啦 v1.4.2 — 通关后「棋盘果冻波浪散开 → 弹性合拢 → 爽感停留」庆祝动画标准件
 *
 * 解决“找到最后一只萌宠立刻秒弹结算、刚爽起来戛然而止”的问题：
 * - 总时长 1250ms（黄金爽感节奏，不拖沓又能完整享受满盘胜利感）：
 *   1. 0 ~ 460ms   : 以棋盘中心为圆心，所有果冻块按涟漪延迟向外波浪绽开（外扩 +16px、放大 1.12、柔金高光）；
 *   2. 460 ~ 920ms : 带果冻弹性阻尼整齐波浪回弹合拢，同时中央弹出糖果立体「太棒啦!」；
 *   3. 920 ~ 1250ms: 330ms 满盘 3D 萌宠笑脸舒爽定格停留，结束后自动触发 onComplete() 弹出胜利结算！
 */

export interface TileWaveTransform {
  offsetX: number;
  offsetY: number;
  scale: number;
  rot: number;
  glowAlpha: number;
}

const IDENTITY_TRANSFORM: TileWaveTransform = {
  offsetX: 0,
  offsetY: 0,
  scale: 1,
  rot: 0,
  glowAlpha: 0,
};

export class VictoryBoardWaveAnimator {
  private active = false;
  private startTs = 0;
  private readonly durationMs = 1250;
  private onCompleteCb: (() => void) | null = null;
  private completed = false;

  /**
   * 玩家找齐最后一只萌宠时调用：启动 1.25s 棋盘波浪散开->合拢庆祝，完成后自动回调弹出胜利结算
   */
  public start(onComplete: () => void, nowMs: number = Date.now()): void {
    this.active = true;
    this.completed = false;
    this.startTs = nowMs;
    this.onCompleteCb = onComplete;
  }

  public isPlaying(): boolean {
    return this.active;
  }

  public reset(): void {
    this.active = false;
    this.completed = false;
    this.onCompleteCb = null;
  }

  /** 每帧调用一次，推进动画并在 1250ms 结束时精准触发结算弹窗回调 */
  public update(nowMs: number = Date.now()): void {
    if (!this.active) return;
    if (nowMs - this.startTs >= this.durationMs && !this.completed) {
      this.completed = true;
      this.active = false;
      const cb = this.onCompleteCb;
      this.onCompleteCb = null;
      cb?.();
    }
  }

  /**
   * 获取棋盘 (row, col) 格在当前帧的波浪散开/合拢变换参数
   * 绘制格子时只需：ctx.translate(cx + tf.offsetX, cy + tf.offsetY); ctx.rotate(tf.rot); ctx.scale(tf.scale, tf.scale);
   */
  public getTileTransform(
    row: number,
    col: number,
    rows: number,
    cols: number,
    nowMs: number = Date.now()
  ): TileWaveTransform {
    if (!this.active) return IDENTITY_TRANSFORM;

    const elapsed = Math.max(0, nowMs - this.startTs);
    const centerR = (rows - 1) / 2;
    const centerC = (cols - 1) / 2;
    const dr = row - centerR;
    const dc = col - centerC;
    const dist = Math.hypot(dr, dc);
    const maxDist = Math.hypot(centerR, centerC) || 1;
    const normDist = dist / maxDist; // 0(中心) .. 1(四角)

    // 涟漪延迟：由中心向外依次波浪传播（最大延迟 170ms）
    const delay = normDist * 170;
    const localT = elapsed - delay;
    if (localT <= 0) return IDENTITY_TRANSFORM;

    // 阶段 1（0 ~ 360ms）：果冻向外绽开散开
    // 阶段 2（360 ~ 760ms）：带回弹的 Q 弹波浪合拢
    // 阶段 3（760ms+）：稳稳定格停留，供玩家欣赏满盘萌宠
    const expandDur = 360;
    const mergeDur = 400;

    let wave = 0; // 0 = 原位, 1 = 最大散开
    let bounce = 0;

    if (localT < expandDur) {
      const p = localT / expandDur;
      // easeOutCubic
      wave = 1 - Math.pow(1 - p, 3);
    } else if (localT < expandDur + mergeDur) {
      const p = (localT - expandDur) / mergeDur;
      // 平滑合拢 + 末段轻微果冻回弹（overshoot）
      wave = Math.pow(1 - p, 2) * Math.cos(p * Math.PI * 0.5);
      bounce = Math.sin(p * Math.PI) * 0.06 * (1 - p);
    } else {
      wave = 0;
      bounce = 0;
    }

    const dirX = dist > 0.001 ? dc / dist : 0;
    const dirY = dist > 0.001 ? dr / dist : 0;
    const pushPx = (10 + normDist * 11) * wave;

    return {
      offsetX: dirX * pushPx,
      offsetY: dirY * pushPx - wave * 4,
      scale: 1 + wave * 0.13 + bounce,
      rot: dirX * wave * 0.09,
      glowAlpha: Math.max(0, Math.min(0.65, wave * 0.62)),
    };
  }
}

export const victoryBoardWave = new VictoryBoardWaveAnimator();
