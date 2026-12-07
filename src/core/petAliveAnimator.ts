/**
 * 猫猫藏哪啦 v1.0.6 — 全 48 只萌宠「程序化 Q 弹活体动画」+ 橘猫团子「全身 4 姿态顶部舞台」引擎
 *
 * 1) 棋盘格内全 48 只萌宠（零增包体）：
 *    - 翻出瞬间弹性过冲蹦出 (0.22 -> 1.30 -> 0.88 -> 1.06 -> 1.0)；
 *    - 持续软萌呼吸挤压变形 (Squash & Stretch) + 左右歪头摇摆；
 *    - 每隔 3~5 秒随机触发一次可爱小跳并冒出一颗小爱心，彻底告别「静态大头贴」。
 *
 * 2) 棋盘上方「活体萌宠应援舞台」：
 *    - 若出战萌宠为默认主角「橘猫团子 (cat)」，自动在 4 张全身 3D 姿态间弹性切换：
 *      * idle  (cat_stage_idle.webp)  : 坐姿挥手卖萌
 *      * think (cat_stage_think.webp) : 超过 4 秒未翻猫自动切托腮思考 + 💭 气泡
 *      * cheer (cat_stage_cheer.webp) : 找对猫 / 连击 / 通关瞬间切腾空举双爪欢呼 + ❤️/✨/👑
 *      * oops  (cat_stage_oops.webp)  : 点错扣红心瞬间切捧脸惊慌 + 剧烈摇头 + 💦 冷汗
 *    - 若出战其余 47 只任意萌宠，自动复用该宠物贴图 + 完整 Q 弹骨骼变形、360° 连击翻滚与情绪贴纸！
 */

export type StagePose = 'idle' | 'think' | 'cheer' | 'oops';

export interface BoardPetTransform {
  scaleX: number;
  scaleY: number;
  rotation: number; // radians
  offsetY: number;  // px relative to cell center
  showMiniHeart: boolean;
}

/**
 * 计算棋盘格子内任意一只已翻出萌宠的实时 Q 弹变换参数（全 48 只通用）
 * @param revealAgeMs 该猫被翻出后经过的毫秒数（0 表示刚刚翻出）
 * @param nowMs 当前时间戳 performance.now()
 * @param seed 每格唯一随机种子（如 r * 13 + c * 7）
 */
export function computeBoardTilePetTransform(
  revealAgeMs: number,
  nowMs: number,
  seed: number
): BoardPetTransform {
  // 1. 翻出瞬间 420ms 弹性过冲蹦出
  if (revealAgeMs < 420) {
    const t = Math.max(0, revealAgeMs) / 420;
    // 阻尼弹簧曲线：0.22 -> 1.30 -> 0.88 -> 1.05 -> 1.0
    const spring = 1 - Math.exp(-6.5 * t) * Math.cos(t * Math.PI * 2.6);
    const s = 0.22 + 0.78 * spring;
    const stretch = Math.sin(t * Math.PI * 2) * 0.14 * (1 - t);
    return {
      scaleX: s - stretch,
      scaleY: s + stretch,
      rotation: Math.sin(t * Math.PI * 2) * 0.14 * (1 - t),
      offsetY: -Math.sin(t * Math.PI) * 10 * (1 - t * 0.5),
      showMiniHeart: t > 0.25 && t < 0.85,
    };
  }

  // 2. 常态活体呼吸 + 软萌歪头 + 每 4.2 秒一次随机小蹦跶
  const phase = nowMs * 0.0042 + seed * 1.37;
  const breath = Math.sin(phase) * 0.045;
  let scaleX = 1 + breath;
  let scaleY = 1 - breath;
  let rotation = Math.sin(phase * 0.65) * 0.085; // 约 ±5° 歪头卖萌
  let offsetY = -Math.abs(Math.sin(phase * 0.5)) * 1.8;
  let showMiniHeart = false;

  // 周期性随机小跳（错峰每格不同步）
  const cycle = ((nowMs + seed * 913) % 4400) / 4400;
  if (cycle < 0.14) {
    const ht = cycle / 0.14; // 0..1
    const hop = Math.sin(ht * Math.PI);
    offsetY -= hop * 7.5;
    scaleX -= hop * 0.08;
    scaleY += hop * 0.10;
    showMiniHeart = ht > 0.2 && ht < 0.85;
  }

  return { scaleX, scaleY, rotation, offsetY, showMiniHeart };
}

interface EmotionSticker {
  x: number;
  y: number;
  vx: number;
  vy: number;
  emoji: string;
  size: number;
  life: number;
  decay: number;
}

export interface CatStagePoseImages {
  idle: CanvasImageSource | null;
  think: CanvasImageSource | null;
  cheer: CanvasImageSource | null;
  oops: CanvasImageSource | null;
}

/**
 * 顶部「活体萌宠应援舞台」升级版控制器
 */
export class AliveTopPetStage {
  public pose: StagePose = 'idle';
  private actionTimer = 0;       // 当前动作剩余帧数
  private actionDuration = 45;
  private isComboSpin = false;
  private isWinLoop = false;
  private poseSwitchPop = 0;     // 切姿态瞬间的 1.18x 弹性过渡
  private lastInteractTs = Date.now();
  private aura = 0;
  private stickers: EmotionSticker[] = [];

  /** 重置关卡时调用 */
  public reset(): void {
    this.pose = 'idle';
    this.actionTimer = 0;
    this.isComboSpin = false;
    this.isWinLoop = false;
    this.aura = 0;
    this.stickers = [];
    this.lastInteractTs = Date.now();
  }

  /** 玩家有划 × 或思考操作时调用（重置发呆计时） */
  public notifyPlayerActivity(): void {
    this.lastInteractTs = Date.now();
    if (this.pose === 'think' && this.actionTimer <= 0) {
      this.setPose('idle');
    }
  }

  /** 找对一只猫（combo >= 2 时触发 360° 炫酷翻滚 + 皇冠） */
  public triggerCheer(combo: number, cx: number, cy: number): void {
    this.lastInteractTs = Date.now();
    this.isWinLoop = false;
    this.isComboSpin = combo >= 2;
    this.actionDuration = combo >= 2 ? 58 : 44;
    this.actionTimer = this.actionDuration;
    this.aura = 1.0;
    this.setPose('cheer');

    const emojis = combo >= 2 ? ['👑', '✨', '❤️', '🌟'] : ['❤️', '✨', '🎵'];
    this.emitStickers(cx, cy, combo >= 2 ? 7 : 4, emojis);
  }

  /** 点错扣红心 */
  public triggerOops(cx: number, cy: number): void {
    this.lastInteractTs = Date.now();
    this.isWinLoop = false;
    this.isComboSpin = false;
    this.actionDuration = 46;
    this.actionTimer = 46;
    this.aura = 0;
    this.setPose('oops');
    this.emitStickers(cx, cy, 4, ['💦', '❗']);
  }

  /** 通关狂欢 */
  public triggerWin(cx: number, cy: number): void {
    this.lastInteractTs = Date.now();
    this.isWinLoop = true;
    this.isComboSpin = false;
    this.actionDuration = 120;
    this.actionTimer = 120;
    this.aura = 1.0;
    this.setPose('cheer');
    this.emitStickers(cx, cy, 10, ['👑', '🎉', '✨', '❤️', '🌟']);
  }

  private setPose(next: StagePose): void {
    if (this.pose !== next) {
      this.pose = next;
      this.poseSwitchPop = 1.0;
    }
  }

  private emitStickers(cx: number, cy: number, count: number, pool: string[]): void {
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * (0.15 + Math.random() * 0.7);
      const spd = 1.8 + Math.random() * 2.6;
      this.stickers.push({
        x: cx + (Math.random() - 0.5) * 44,
        y: cy - 8,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.6,
        emoji: pool[i % pool.length],
        size: 16 + Math.random() * 6,
        life: 1,
        decay: 0.017,
      });
    }
  }

  /**
   * 渲染顶部舞台萌宠（每帧调用）
   * @param ctx Canvas 2D 上下文
   * @param isOrangeCat 当前出战宠是否为默认主角「橘猫团子 (cat)」
   * @param catPoses 橘猫 4 姿态图片对象（assets/stage/cat_stage_*.webp）
   * @param fallbackPetImage 其他 47 只宠物的当前贴图
   * @param cx 舞台中心 x
   * @param cy 舞台中心 y（建议预留至少 10px 顶部净空，不撞上方规则栏）
   * @param size 建议 72~84px
   * @param nowMs performance.now()
   */
  public render(
    ctx: CanvasRenderingContext2D,
    isOrangeCat: boolean,
    catPoses: CatStagePoseImages,
    fallbackPetImage: CanvasImageSource | null,
    cx: number,
    cy: number,
    size: number,
    nowMs: number
  ): void {
    // 超过 4 秒没翻猫自动切换「托腮思考」姿态
    if (this.actionTimer <= 0 && !this.isWinLoop) {
      if (Date.now() - this.lastInteractTs > 4200 && this.pose === 'idle') {
        this.setPose('think');
        this.emitStickers(cx + size * 0.35, cy - size * 0.2, 1, ['💭']);
      }
    }

    let jumpY = Math.sin(nowMs * 0.0042) * 2.2;
    let rot = Math.sin(nowMs * 0.0024) * 0.045;
    let sx = 1 + Math.sin(nowMs * 0.0042) * 0.04;
    let sy = 1 - Math.sin(nowMs * 0.0042) * 0.04;

    if (this.actionTimer > 0) {
      this.actionTimer--;
      const progress = 1 - this.actionTimer / this.actionDuration; // 0 -> 1
      if (this.pose === 'cheer') {
        if (this.isWinLoop) {
          const b = Math.abs(Math.sin(progress * Math.PI * 5));
          jumpY = -b * 15;
          sx = 1 - b * 0.10 + (1 - b) * 0.08;
          sy = 1 + b * 0.12 - (1 - b) * 0.08;
          rot = Math.sin(progress * Math.PI * 10) * 0.16;
        } else if (this.isComboSpin) {
          const b = Math.sin(progress * Math.PI);
          jumpY = -b * 16;
          rot = progress < 0.72 ? (progress / 0.72) * Math.PI * 2 : 0;
          sx = 1 - b * 0.12;
          sy = 1 + b * 0.14;
        } else {
          const b = Math.abs(Math.sin(progress * Math.PI * 2));
          jumpY = -b * 14; // 收束在 14px 内，绝不撞上方规则栏
          sx = 1 - b * 0.12 + (1 - b) * 0.10;
          sy = 1 + b * 0.14 - (1 - b) * 0.10;
          rot = Math.sin(progress * Math.PI * 4) * 0.12;
        }
      } else if (this.pose === 'oops') {
        jumpY = 2;
        rot = Math.sin(progress * Math.PI * 8) * 0.18 * (1 - progress);
        sx = 1.12 - progress * 0.12;
        sy = 0.88 + progress * 0.12;
      }
      if (this.actionTimer === 0) {
        this.isWinLoop = false;
        this.isComboSpin = false;
        this.setPose('idle');
      }
    }

    if (this.poseSwitchPop > 0) {
      this.poseSwitchPop = Math.max(0, this.poseSwitchPop - 0.1);
      const pop = Math.sin(this.poseSwitchPop * Math.PI) * 0.14;
      sx += pop;
      sy += pop;
    }
    this.aura = Math.max(0, this.aura - 0.018);

    // 1. 底部暖黄软垫阴影（随跳跃高度自动微缩）
    const shadowScale = Math.max(0.7, 1 + jumpY / 45);
    ctx.save();
    ctx.fillStyle = 'rgba(245, 158, 11, 0.24)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + size * 0.44, size * 0.56 * shadowScale, size * 0.13 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2. 欢呼/连击金色光环
    if (this.aura > 0.02) {
      ctx.save();
      const grad = ctx.createRadialGradient(cx, cy + jumpY, 6, cx, cy + jumpY, size * 0.82);
      grad.addColorStop(0, `rgba(253, 224, 71, ${this.aura * 0.78})`);
      grad.addColorStop(0.6, `rgba(244, 114, 182, ${this.aura * 0.32})`);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy + jumpY, size * 0.82, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. 选择贴图（橘猫优先用 4 姿态全身高清图，其余 47 宠用对应宠物贴图）
    const img = isOrangeCat ? (catPoses[this.pose] || catPoses.idle || fallbackPetImage) : fallbackPetImage;
    if (img) {
      ctx.save();
      ctx.translate(cx, cy + jumpY);
      ctx.rotate(rot);
      ctx.scale(sx, sy);
      ctx.drawImage(img, -size / 2, -size / 2, size, size);
      ctx.restore();
    }

    // 4. 漂浮情绪贴纸（❤️ / ✨ / 👑 / 💦 / 💭）
    for (let i = this.stickers.length - 1; i >= 0; i--) {
      const s = this.stickers[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.04;
      s.life -= s.decay;
      if (s.life <= 0) { this.stickers.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, s.life * 1.3);
      ctx.font = `${Math.round(s.size)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(s.emoji, s.x, s.y);
      ctx.restore();
    }
  }
}
