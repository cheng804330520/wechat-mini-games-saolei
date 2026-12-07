/**
 * 猫猫藏哪啦 v1.2.0 — 6 枚 3D 软萌核心 UI 图标加载与绘制工具
 * 替代高频系统原生 Emoji（🪙 ⚡ 💡 🔍 🔥 🎁），加载前自动降级为 Emoji，零闪烁、零错位。
 */

export type UiIconKey = 'coin' | 'energy' | 'hint' | 'find' | 'streak' | 'chest';

const ICON_PATHS: Record<UiIconKey, string> = {
  coin: 'assets/ui_icons/ic_coin.png',
  energy: 'assets/ui_icons/ic_energy.png',
  hint: 'assets/ui_icons/ic_hint.png',
  find: 'assets/ui_icons/ic_find.png',
  streak: 'assets/ui_icons/ic_streak.png',
  chest: 'assets/ui_icons/ic_chest.png',
};

const FALLBACK_EMOJI: Record<UiIconKey, string> = {
  coin: '🪙',
  energy: '⚡',
  hint: '💡',
  find: '🔍',
  streak: '🔥',
  chest: '🎁',
};

const iconCache = new Map<UiIconKey, CanvasImageSource>();
let preloaded = false;

function createPlatformImage(): any {
  if (typeof (globalThis as any).wx !== 'undefined' && typeof (globalThis as any).wx.createImage === 'function') {
    return (globalThis as any).wx.createImage();
  }
  return new Image();
}

/** 启动时调用一次，预加载全部 6 枚核心 3D 图标（合计仅 12.4 KB） */
export function preloadUiIcons(): void {
  if (preloaded) return;
  preloaded = true;
  (Object.keys(ICON_PATHS) as UiIconKey[]).forEach((key) => {
    const img = createPlatformImage();
    img.onload = () => {
      iconCache.set(key, img);
    };
    img.src = ICON_PATHS[key];
  });
}

/**
 * 在 Canvas 指定中心点绘制 3D 核心图标（未加载完自动回退系统 Emoji）
 */
export function drawUiIcon(
  ctx: CanvasRenderingContext2D,
  key: UiIconKey,
  cx: number,
  cy: number,
  size: number
): void {
  if (!preloaded) preloadUiIcons();
  const img = iconCache.get(key);
  if (img) {
    ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
    return;
  }
  ctx.save();
  ctx.font = `${Math.round(size * 0.85)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(FALLBACK_EMOJI[key], cx, cy);
  ctx.restore();
}
