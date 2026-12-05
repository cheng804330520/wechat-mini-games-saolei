/**
 * 《猫猫藏哪啦》皮肤稀有度（R / SR / SSR / SP）局内专属反馈系统
 * --------------------------------------------------------------
 * 让不同稀有度的皮肤在每次翻出萌宠时都有肉眼可见、耳朵可听的排面差距！
 */

export type SkinRarity = 'R' | 'SR' | 'SSR' | 'SP';

export interface RarityRevealFX {
  rarity: SkinRarity;
  /** 翻出时在原有宠物叫声上叠加的专属稀有度和弦音效（R 为 null） */
  extraChimeAudio: string | null;
  /** 粒子数量 */
  particleCount: number;
  /** 粒子主色板 */
  particleColors: string[];
  /** 是否触发扩散光环涟漪 */
  ringColor: string | null;
  /** 已翻出萌宠格是否带常驻微弱流光边框 */
  tileAuraBorder: string | null;
  /** 翻出时萌宠额外弹跳幅度倍率 */
  hopBoost: number;
}

export const RARITY_REVEAL_FX: Record<SkinRarity, RarityRevealFX> = {
  R: {
    rarity: 'R',
    extraChimeAudio: null,
    particleCount: 5,
    particleColors: ['#FFFFFF', '#FFE082'],
    ringColor: null,
    tileAuraBorder: null,
    hopBoost: 1.0,
  },
  SR: {
    rarity: 'SR',
    extraChimeAudio: 'assets/audio/sfx_reveal_sr.mp3',
    particleCount: 9,
    particleColors: ['#E1BEE7', '#CE93D8', '#F48FB1', '#FFFFFF'],
    ringColor: 'rgba(186, 104, 200, 0.55)',
    tileAuraBorder: null,
    hopBoost: 1.12,
  },
  SSR: {
    rarity: 'SSR',
    extraChimeAudio: 'assets/audio/sfx_reveal_ssr.mp3',
    particleCount: 15,
    particleColors: ['#FFD54F', '#FFB300', '#FFF59D', '#FFFFFF'],
    ringColor: 'rgba(255, 193, 7, 0.72)',
    tileAuraBorder: 'rgba(255, 213, 79, 0.75)',
    hopBoost: 1.22,
  },
  SP: {
    rarity: 'SP',
    extraChimeAudio: 'assets/audio/sfx_reveal_sp.mp3',
    particleCount: 22,
    particleColors: ['#FF5252', '#FFD740', '#FFAB40', '#FFF8E1', '#FF80AB'],
    ringColor: 'rgba(255, 110, 64, 0.85)',
    tileAuraBorder: 'rgba(255, 179, 0, 0.92)',
    hopBoost: 1.32,
  },
};

export function getRarityRevealFX(rarity: SkinRarity | string): RarityRevealFX {
  return RARITY_REVEAL_FX[(rarity as SkinRarity)] || RARITY_REVEAL_FX.R;
}
