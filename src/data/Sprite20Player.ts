/**
 * 《猫猫藏哪啦》20帧慢速平滑精灵表播放器（H5 DOM + 微信小游戏 Canvas 双端通用）
 * -------------------------------------------------------------------------
 * 精灵表规范：2800 × 140 透明 WebP，横向 20 帧（单帧 140×140）
 * 推荐帧率：12 FPS（单帧 83.3ms，完整表情周期约 1.67 秒，治愈舒缓不抽搐）
 *
 * 帧段设计：
 *   - 0..3   : 轻柔待机呼吸
 *   - 4..7   : 平滑过渡进入开心表情（微跳 + 歪头）
 *   - 8..12  : 表情高光保持（轻柔晃动）
 *   - 13..16 : 平滑回落至待机
 *   - 17..19 : 舒缓收尾，无缝衔接第 0 帧
 */

import { SKINS_BY_ID, type SkinItem, type SubpackageName } from './skinsCatalog48';

export const SPRITE20_FRAME_COUNT = 20;
export const SPRITE20_FRAME_SIZE = 140;
export const SPRITE20_DEFAULT_FPS = 12;

declare const wx: any;

const subpkgLoaded: Record<string, boolean> = { main: true, skins: false, skins2: false };
const subpkgPromises: Record<string, Promise<boolean> | null> = { skins: null, skins2: null };

/**
 * 微信小游戏双分包按需加载器（支持 skins / skins2，H5 环境直接返回 true）
 */
export function ensureSkinsSubpackageLoaded(pkgName: SubpackageName = 'skins'): Promise<boolean> {
  if (pkgName === 'main' || subpkgLoaded[pkgName]) return Promise.resolve(true);
  if (typeof wx === 'undefined' || typeof wx.loadSubpackage !== 'function') {
    subpkgLoaded[pkgName] = true;
    return Promise.resolve(true);
  }
  if (!subpkgPromises[pkgName]) {
    subpkgPromises[pkgName] = new Promise<boolean>((resolve) => {
      wx.loadSubpackage({
        name: pkgName,
        success: () => {
          subpkgLoaded[pkgName] = true;
          resolve(true);
        },
        fail: (err: unknown) => {
          console.warn(`[Sprite20] loadSubpackage ${pkgName} failed:`, err);
          subpkgPromises[pkgName] = null;
          resolve(false);
        },
      });
    });
  }
  return subpkgPromises[pkgName]!;
}

/**
 * 获取当前可用资源路径：如果分包尚未加载完成，先返回轻量 PNG 缩略图兜底
 */
export function resolveSkinVisual(skinId: string, baseUrl = ''): {
  skin: SkinItem;
  useSheet20: boolean;
  url: string;
} {
  const skin = SKINS_BY_ID[skinId] || SKINS_BY_ID.cat;
  const ready = skin.inMainPackage || !!subpkgLoaded[skin.subpackage] || typeof wx === 'undefined';
  const rel = ready ? skin.sheet20Path : skin.thumbPath;
  const prefix = baseUrl ? (baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`) : '';
  return {
    skin,
    useSheet20: ready,
    url: `${prefix}${rel}`,
  };
}

/**
 * Canvas 2D / 微信小游戏专用 20 帧渲染器
 * 在主循环 requestAnimationFrame 中调用 draw() 即可，零额外定时器开销。
 */
export class CanvasSprite20Instance {
  private frameIndex = 0;
  private elapsedMs = 0;
  private mode: 'idle' | 'once' | 'loop' = 'idle';
  private nextAutoBloomMs: number;
  private readonly frameDurationMs: number;

  constructor(fps = SPRITE20_DEFAULT_FPS) {
    this.frameDurationMs = 1000 / fps;
    this.nextAutoBloomMs = 2600 + Math.random() * 3400;
  }

  /** 翻出萌宠 / 点击棋盘萌宠 / 通关庆祝时调用：完整播放 0..19 帧表情动作 */
  playOnce() {
    this.mode = 'once';
    this.frameIndex = 0;
    this.elapsedMs = 0;
  }

  /** 商店预览卡调用：慢速循环播放 20 帧 */
  playLoop() {
    this.mode = 'loop';
    this.frameIndex = 0;
    this.elapsedMs = 0;
  }

  /** 回到温和待机（每 3~6 秒自然微笑眨眼一次，不抢推理注意力） */
  setIdle() {
    this.mode = 'idle';
    this.frameIndex = 0;
    this.elapsedMs = 0;
    this.nextAutoBloomMs = 3000 + Math.random() * 3500;
  }

  update(dtMs: number) {
    if (this.mode === 'idle') {
      this.nextAutoBloomMs -= dtMs;
      if (this.nextAutoBloomMs <= 0) {
        this.mode = 'once';
        this.frameIndex = 0;
        this.elapsedMs = 0;
      } else {
        // 待机时仅在 0..2 帧做极轻柔呼吸
        this.elapsedMs += dtMs;
        const breatheStep = Math.floor(this.elapsedMs / 380) % 4;
        this.frameIndex = breatheStep === 3 ? 1 : breatheStep;
      }
      return;
    }

    this.elapsedMs += dtMs;
    while (this.elapsedMs >= this.frameDurationMs) {
      this.elapsedMs -= this.frameDurationMs;
      this.frameIndex += 1;
      if (this.frameIndex >= SPRITE20_FRAME_COUNT) {
        if (this.mode === 'loop') {
          this.frameIndex = 0;
        } else {
          this.setIdle();
          break;
        }
      }
    }
  }

  /**
   * 将当前帧绘制到 Canvas 指定矩形区域
   * @param ctx CanvasRenderingContext2D
   * @param sheetImg 已加载的 2800×140 WebP Image 对象
   * @param dx 目标左上角 X
   * @param dy 目标左上角 Y
   * @param dw 目标绘制宽度
   * @param dh 目标绘制高度
   */
  draw(
    ctx: CanvasRenderingContext2D,
    sheetImg: HTMLImageElement | any,
    dx: number,
    dy: number,
    dw: number,
    dh: number
  ) {
    const sx = this.frameIndex * SPRITE20_FRAME_SIZE;
    ctx.drawImage(
      sheetImg,
      sx,
      0,
      SPRITE20_FRAME_SIZE,
      SPRITE20_FRAME_SIZE,
      dx,
      dy,
      dw,
      dh
    );
  }
}

/**
 * H5 DOM 节点 CSS 雪碧图辅助样式（用于 Vue/React/原生 DOM 渲染）
 * 用法：
 *   <div class="pet-sprite-20" style={getDomSprite20Style(skinId, 72, frameIndex)} />
 */
export function getDomSprite20Style(
  skinId: string,
  displayPx: number,
  frameIndex: number,
  baseUrl = ''
): Record<string, string> {
  const { useSheet20, url } = resolveSkinVisual(skinId, baseUrl);
  if (!useSheet20) {
    return {
      width: `${displayPx}px`,
      height: `${displayPx}px`,
      backgroundImage: `url("${url}")`,
      backgroundSize: `${displayPx}px ${displayPx}px`,
      backgroundPosition: '0px 0px',
      backgroundRepeat: 'no-repeat',
    };
  }
  const safeFrame = ((frameIndex % SPRITE20_FRAME_COUNT) + SPRITE20_FRAME_COUNT) % SPRITE20_FRAME_COUNT;
  return {
    width: `${displayPx}px`,
    height: `${displayPx}px`,
    backgroundImage: `url("${url}")`,
    backgroundSize: `${displayPx * SPRITE20_FRAME_COUNT}px ${displayPx}px`,
    backgroundPosition: `${-safeFrame * displayPx}px 0px`,
    backgroundRepeat: 'no-repeat',
  };
}
