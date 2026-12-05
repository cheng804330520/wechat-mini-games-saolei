/**
 * 《猫猫藏哪啦》3D厚实果冻贴图映射 + 10种色盲浮雕底纹 + 果冻Q弹物理回弹动画
 */

export interface JellyTileAsset {
  index: number;
  id: string;
  name: string;
  patternName: string;
  normalPng: string;
  colorblindPng: string;
}

export const JELLY_TILES_10: JellyTileAsset[] = [
  { index: 0, id: 'green',   name: '青苹果绿', patternName: '嫩芽叶纹', normalPng: 'assets/tiles/normal/tile_0_green.png',   colorblindPng: 'assets/tiles/colorblind/tile_0_green_cb.png' },
  { index: 1, id: 'purple',  name: '葡萄软糖', patternName: '星芒纹',   normalPng: 'assets/tiles/normal/tile_1_purple.png',  colorblindPng: 'assets/tiles/colorblind/tile_1_purple_cb.png' },
  { index: 2, id: 'blue',    name: '晴空天蓝', patternName: '波浪水纹', normalPng: 'assets/tiles/normal/tile_2_blue.png',    colorblindPng: 'assets/tiles/colorblind/tile_2_blue_cb.png' },
  { index: 3, id: 'yellow',  name: '柠檬奶黄', patternName: '小太阳纹', normalPng: 'assets/tiles/normal/tile_3_yellow.png',  colorblindPng: 'assets/tiles/colorblind/tile_3_yellow_cb.png' },
  { index: 4, id: 'pink',    name: '樱花粉糖', patternName: '小爱心纹', normalPng: 'assets/tiles/normal/tile_4_pink.png',    colorblindPng: 'assets/tiles/colorblind/tile_4_pink_cb.png' },
  { index: 5, id: 'orange',  name: '焦糖鲜橙', patternName: '波点纹',   normalPng: 'assets/tiles/normal/tile_5_orange.png',  colorblindPng: 'assets/tiles/colorblind/tile_5_orange_cb.png' },
  { index: 6, id: 'coral',   name: '草莓珊瑚', patternName: '菱格纹',   normalPng: 'assets/tiles/normal/tile_6_coral.png',   colorblindPng: 'assets/tiles/colorblind/tile_6_coral_cb.png' },
  { index: 7, id: 'mint',    name: '薄荷苏打', patternName: '斜条纹',   normalPng: 'assets/tiles/normal/tile_7_mint.png',    colorblindPng: 'assets/tiles/colorblind/tile_7_mint_cb.png' },
  { index: 8, id: 'indigo',  name: '蓝莓气泡', patternName: '圆环纹',   normalPng: 'assets/tiles/normal/tile_8_indigo.png',  colorblindPng: 'assets/tiles/colorblind/tile_8_indigo_cb.png' },
  { index: 9, id: 'caramel', name: '奶茶太妃', patternName: '小花纹',   normalPng: 'assets/tiles/normal/tile_9_caramel.png', colorblindPng: 'assets/tiles/colorblind/tile_9_caramel_cb.png' },
];

export function getJellyTileUrl(regionId: number, colorblindMode: boolean, baseUrl = ''): string {
  const item = JELLY_TILES_10[((regionId % 10) + 10) % 10];
  const rel = colorblindMode ? item.colorblindPng : item.normalPng;
  return baseUrl ? `${baseUrl.replace(/\/$/, '')}/${rel}` : rel;
}

/**
 * H5 DOM 果冻 Q 弹弹簧关键帧（直接注入全局样式）
 * - .jelly-tap-bounce    : 单击划/消 × 时的轻柔果冻抖动 (190ms)
 * - .jelly-reveal-bounce : 双击翻出萌宠时的饱满果冻大回弹 (340ms)
 */
export const JELLY_BOUNCE_CSS = `
@keyframes jellyTapBounce {
  0%   { transform: scale(1, 1); }
  30%  { transform: scale(0.90, 1.08); }
  65%  { transform: scale(1.05, 0.96); }
  100% { transform: scale(1, 1); }
}
@keyframes jellyRevealBounce {
  0%   { transform: scale(1, 1); }
  22%  { transform: scale(0.84, 1.14); }
  52%  { transform: scale(1.11, 0.91); }
  78%  { transform: scale(0.97, 1.03); }
  100% { transform: scale(1, 1); }
}
.jelly-tap-bounce {
  animation: jellyTapBounce 190ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
.jelly-reveal-bounce {
  animation: jellyRevealBounce 340ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
`;

/**
 * Canvas 2D / 微信小游戏专用：根据经过时间 tMs 计算当前格子的 (scaleX, scaleY)
 */
export function evalJellyScale(
  kind: 'tap' | 'reveal',
  tMs: number
): { sx: number; sy: number; done: boolean } {
  const dur = kind === 'tap' ? 190 : 340;
  if (tMs >= dur) return { sx: 1, sy: 1, done: true };
  const p = tMs / dur;
  const amp = kind === 'tap' ? 0.095 : 0.16;
  const decay = Math.exp(-4.2 * p);
  const wave = Math.sin(p * Math.PI * 2.5);
  const sx = 1 - amp * decay * wave;
  const sy = 1 + amp * decay * wave;
  return { sx, sy, done: false };
}
