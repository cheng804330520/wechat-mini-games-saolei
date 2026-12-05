/**
 * 《猫猫藏哪啦》24只萌宠 · 5大盲盒系列 · 20帧动态皮肤配置表
 * ------------------------------------------------------------
 * 直接放入项目 src/data/skinsCatalog24.ts（或同级配置目录）即可使用。
 * 兼容旧档：原有 8 只宠物 ID（cat/pig/shiba/duck/panda/bunny/frog/bear）保持 100% 不变。
 */

export type SkinSeriesId = 'cats' | 'dogs' | 'farm' | 'forest' | 'vip';
export type SkinRarity = 'R' | 'SR' | 'SSR' | 'SP';
export type PetSfxType = 'cat' | 'dog' | 'pig' | 'duck' | 'frog' | 'soft_chirp';

export interface SkinSeriesMeta {
  id: SkinSeriesId;
  name: string;
  subtitle: string;
  icon: string;
  rewardCoins: number;
  rewardHints: number;
  petIds: string[];
}

export interface SkinItem {
  id: string;
  name: string;
  series: SkinSeriesId;
  rarity: SkinRarity;
  price: number;
  /** true = 随微信主包下发（4只初始萌宠）；false = 放在分包 subpackages/skins/ */
  inMainPackage: boolean;
  /** 20帧水平精灵表相对路径（2800×140 透明 WebP，12 FPS） */
  sheet20Path: string;
  /** 140×140 静态透明 PNG 缩略图（商店列表秒开 & 分包加载前兜底） */
  thumbPath: string;
  /** 翻出该萌宠时对应的专属音效分组 + 随机音高中心偏移（1.0 为基准） */
  sfxType: PetSfxType;
  sfxPitchBase: number;
  /** 图鉴趣味短评（显示在皮肤详情卡片下方） */
  tagline: string;
}

export const RARITY_STYLE: Record<
  SkinRarity,
  { label: string; bg: string; text: string; border: string; glow: string }
> = {
  R:   { label: 'R',   bg: '#EBF5FB', text: '#2E86C1', border: '#85C1E9', glow: 'rgba(46,134,193,0.18)' },
  SR:  { label: 'SR',  bg: '#F4ECF7', text: '#8E44AD', border: '#C39BD3', glow: 'rgba(142,68,173,0.24)' },
  SSR: { label: 'SSR', bg: '#FEF9E7', text: '#D4AC0D', border: '#F7DC6F', glow: 'rgba(241,196,15,0.34)' },
  SP:  { label: 'SP',  bg: '#FDEDEC', text: '#C0392B', border: '#F1948A', glow: 'rgba(231,76,60,0.38)' },
};

export const SKIN_SERIES: SkinSeriesMeta[] = [
  {
    id: 'cats',
    name: '喵星人家族',
    subtitle: '6款治愈系猫咪',
    icon: '🐱',
    rewardCoins: 200,
    rewardHints: 3,
    petIds: ['cat', 'cow_cat', 'british_blue', 'calico', 'ragdoll', 'lucky_cat'],
  },
  {
    id: 'dogs',
    name: '汪星人家族',
    subtitle: '6款人气名犬',
    icon: '🐶',
    rewardCoins: 200,
    rewardHints: 3,
    petIds: ['shiba', 'husky', 'corgi', 'golden', 'samoyed', 'malamute'],
  },
  {
    id: 'farm',
    name: '软萌农场',
    subtitle: '4款田园小可爱',
    icon: '🐷',
    rewardCoins: 200,
    rewardHints: 3,
    petIds: ['pig', 'duck', 'bunny', 'sheep'],
  },
  {
    id: 'forest',
    name: '森林奇遇',
    subtitle: '4款林间精灵',
    icon: '🐼',
    rewardCoins: 200,
    rewardHints: 3,
    petIds: ['panda', 'frog', 'bear', 'fox'],
  },
  {
    id: 'vip',
    name: '顶流限定',
    subtitle: '4款人气网红萌宠',
    icon: '🍊',
    rewardCoins: 200,
    rewardHints: 3,
    petIds: ['raccoon', 'penguin', 'capybara', 'seal'],
  },
];

const mainSheet = (id: string) => `assets/main_pkg/sprites_20f/sheet20_${id}.webp`;
const subSheet  = (id: string) => `subpackages/skins/sprites_20f/sheet20_${id}.webp`;
const thumb     = (id: string) => `assets/thumbs/thumb_${id}.png`;

export const SKINS_24: SkinItem[] = [
  // ============ 系列 1：喵星人家族 (6) ============
  {
    id: 'cat',
    name: '橘猫团子',
    series: 'cats',
    rarity: 'R',
    price: 0,
    inMainPackage: true,
    sheet20Path: mainSheet('cat'),
    thumbPath: thumb('cat'),
    sfxType: 'cat',
    sfxPitchBase: 0.94,
    tagline: '十只橘猫九只胖，还有一只压塌炕',
  },
  {
    id: 'cow_cat',
    name: '奶牛猫',
    series: 'cats',
    rarity: 'R',
    price: 200,
    inMainPackage: false,
    sheet20Path: subSheet('cow_cat'),
    thumbPath: thumb('cow_cat'),
    sfxType: 'cat',
    sfxPitchBase: 1.05,
    tagline: '猫界哈士奇，藏猫猫最爱搞偷袭',
  },
  {
    id: 'british_blue',
    name: '英短蓝猫',
    series: 'cats',
    rarity: 'SR',
    price: 450,
    inMainPackage: false,
    sheet20Path: subSheet('british_blue'),
    thumbPath: thumb('british_blue'),
    sfxType: 'cat',
    sfxPitchBase: 0.92,
    tagline: '圆滚滚的发腮小绅士，自带优雅滤镜',
  },
  {
    id: 'calico',
    name: '三花猫',
    series: 'cats',
    rarity: 'SR',
    price: 550,
    inMainPackage: false,
    sheet20Path: subSheet('calico'),
    thumbPath: thumb('calico'),
    sfxType: 'cat',
    sfxPitchBase: 1.08,
    tagline: '自带幸运 Buff 的甜心小公主',
  },
  {
    id: 'ragdoll',
    name: '布偶猫',
    series: 'cats',
    rarity: 'SSR',
    price: 1200,
    inMainPackage: false,
    sheet20Path: subSheet('ragdoll'),
    thumbPath: thumb('ragdoll'),
    sfxType: 'cat',
    sfxPitchBase: 1.12,
    tagline: '蓝宝石大眼睛，抱在怀里像一团云朵',
  },
  {
    id: 'lucky_cat',
    name: '招财金猫',
    series: 'cats',
    rarity: 'SP',
    price: 3500,
    inMainPackage: false,
    sheet20Path: subSheet('lucky_cat'),
    thumbPath: thumb('lucky_cat'),
    sfxType: 'cat',
    sfxPitchBase: 1.02,
    tagline: '典藏 SP 招财小金猫，每次翻牌都招好运',
  },

  // ============ 系列 2：汪星人家族 (6) ============
  {
    id: 'shiba',
    name: '柴犬阿柴',
    series: 'dogs',
    rarity: 'R',
    price: 60,
    inMainPackage: true,
    sheet20Path: mainSheet('shiba'),
    thumbPath: thumb('shiba'),
    sfxType: 'dog',
    sfxPitchBase: 1.02,
    tagline: '招牌治愈笑脸，摸头就会眯眯眼',
  },
  {
    id: 'husky',
    name: '哈士奇·二哈',
    series: 'dogs',
    rarity: 'SR',
    price: 500,
    inMainPackage: false,
    sheet20Path: subSheet('husky'),
    thumbPath: thumb('husky'),
    sfxType: 'dog',
    sfxPitchBase: 0.98,
    tagline: '冰蓝电眼邪魅一笑，拆家界头号选手',
  },
  {
    id: 'corgi',
    name: '柯基·小马达',
    series: 'dogs',
    rarity: 'SR',
    price: 600,
    inMainPackage: false,
    sheet20Path: subSheet('corgi'),
    thumbPath: thumb('corgi'),
    sfxType: 'dog',
    sfxPitchBase: 1.10,
    tagline: '大耳朵小短腿，开心起来原地蹦迪',
  },
  {
    id: 'golden',
    name: '大金毛',
    series: 'dogs',
    rarity: 'SR',
    price: 700,
    inMainPackage: false,
    sheet20Path: subSheet('golden'),
    thumbPath: thumb('golden'),
    sfxType: 'dog',
    sfxPitchBase: 0.90,
    tagline: '最温柔的阳光大暖男，永远为你加油',
  },
  {
    id: 'samoyed',
    name: '萨摩耶·微笑天使',
    series: 'dogs',
    rarity: 'SSR',
    price: 1500,
    inMainPackage: false,
    sheet20Path: subSheet('samoyed'),
    thumbPath: thumb('samoyed'),
    sfxType: 'dog',
    sfxPitchBase: 1.04,
    tagline: '雪白棉花糖本糖，一笑融化所有烦恼',
  },
  {
    id: 'malamute',
    name: '阿拉斯加·暖熊',
    series: 'dogs',
    rarity: 'SSR',
    price: 1800,
    inMainPackage: false,
    sheet20Path: subSheet('malamute'),
    thumbPath: thumb('malamute'),
    sfxType: 'dog',
    sfxPitchBase: 0.85,
    tagline: '毛茸茸的雪橇大宝宝，安全感直接拉满',
  },

  // ============ 系列 3：软萌农场 (4) ============
  {
    id: 'pig',
    name: '粉粉小猪',
    series: 'farm',
    rarity: 'R',
    price: 30,
    inMainPackage: true,
    sheet20Path: mainSheet('pig'),
    thumbPath: thumb('pig'),
    sfxType: 'pig',
    sfxPitchBase: 1.0,
    tagline: '哼哼唧唧的小吃货，圆脸手感超Q弹',
  },
  {
    id: 'duck',
    name: '呆萌小鸭',
    series: 'farm',
    rarity: 'R',
    price: 80,
    inMainPackage: true,
    sheet20Path: mainSheet('duck'),
    thumbPath: thumb('duck'),
    sfxType: 'duck',
    sfxPitchBase: 1.0,
    tagline: '头顶一撮小呆毛，嘎嘎开心一整天',
  },
  {
    id: 'bunny',
    name: '奶糖兔兔',
    series: 'farm',
    rarity: 'R',
    price: 120,
    inMainPackage: false,
    sheet20Path: subSheet('bunny'),
    thumbPath: thumb('bunny'),
    sfxType: 'soft_chirp',
    sfxPitchBase: 1.15,
    tagline: '竖起长耳朵偷听你的推理思路',
  },
  {
    id: 'sheep',
    name: '绵羊咩咩',
    series: 'farm',
    rarity: 'SR',
    price: 400,
    inMainPackage: false,
    sheet20Path: subSheet('sheep'),
    thumbPath: thumb('sheep'),
    sfxType: 'soft_chirp',
    sfxPitchBase: 0.96,
    tagline: '顶着一朵蓬松小云朵，软绵绵超助眠',
  },

  // ============ 系列 4：森林奇遇 (4) ============
  {
    id: 'panda',
    name: '国宝滚滚',
    series: 'forest',
    rarity: 'R',
    price: 100,
    inMainPackage: false,
    sheet20Path: subSheet('panda'),
    thumbPath: thumb('panda'),
    sfxType: 'soft_chirp',
    sfxPitchBase: 0.92,
    tagline: '自带烟熏妆的竹笋干饭王',
  },
  {
    id: 'frog',
    name: '呱呱青蛙',
    series: 'forest',
    rarity: 'R',
    price: 150,
    inMainPackage: false,
    sheet20Path: subSheet('frog'),
    thumbPath: thumb('frog'),
    sfxType: 'frog',
    sfxPitchBase: 1.0,
    tagline: '微笑荷叶守望者，总能带来好心情',
  },
  {
    id: 'bear',
    name: '蜂蜜小熊',
    series: 'forest',
    rarity: 'R',
    price: 180,
    inMainPackage: false,
    sheet20Path: subSheet('bear'),
    thumbPath: thumb('bear'),
    sfxType: 'soft_chirp',
    sfxPitchBase: 0.86,
    tagline: '圆耳朵憨憨小棕熊，最爱藏在糖果格里',
  },
  {
    id: 'fox',
    name: '红狐狸',
    series: 'forest',
    rarity: 'SSR',
    price: 1600,
    inMainPackage: false,
    sheet20Path: subSheet('fox'),
    thumbPath: thumb('fox'),
    sfxType: 'soft_chirp',
    sfxPitchBase: 1.08,
    tagline: '机灵狡黠的森林小精灵，眼神自带故事感',
  },

  // ============ 系列 5：顶流限定 (4) ============
  {
    id: 'raccoon',
    name: '干脆面小浣熊',
    series: 'vip',
    rarity: 'SR',
    price: 650,
    inMainPackage: false,
    sheet20Path: subSheet('raccoon'),
    thumbPath: thumb('raccoon'),
    sfxType: 'soft_chirp',
    sfxPitchBase: 1.04,
    tagline: '戴着黑眼罩的零食大盗，眨眼超会放电',
  },
  {
    id: 'penguin',
    name: '胖达小企鹅',
    series: 'vip',
    rarity: 'SR',
    price: 800,
    inMainPackage: false,
    sheet20Path: subSheet('penguin'),
    thumbPath: thumb('penguin'),
    sfxType: 'duck',
    sfxPitchBase: 1.18,
    tagline: '圆润丝滑的南极小糯米糍',
  },
  {
    id: 'capybara',
    name: '佛系卡皮巴拉',
    series: 'vip',
    rarity: 'SSR',
    price: 2000,
    inMainPackage: false,
    sheet20Path: subSheet('capybara'),
    thumbPath: thumb('capybara'),
    sfxType: 'soft_chirp',
    sfxPitchBase: 0.84,
    tagline: '头顶小橘子情绪超稳定，遇事不慌慢慢推',
  },
  {
    id: 'seal',
    name: '软糯白海豹',
    series: 'vip',
    rarity: 'SSR',
    price: 2200,
    inMainPackage: false,
    sheet20Path: subSheet('seal'),
    thumbPath: thumb('seal'),
    sfxType: 'soft_chirp',
    sfxPitchBase: 1.12,
    tagline: '一颗会眯眼笑的珍珠大福，捏起来软乎乎',
  },
];

export const SKINS_BY_ID: Record<string, SkinItem> = Object.fromEntries(
  SKINS_24.map((s) => [s.id, s])
);

/**
 * 判断某个系列是否已集齐且可领取系列全收集奖励
 */
export function getSeriesProgress(
  seriesId: SkinSeriesId,
  unlockedIds: string[],
  claimedSeriesIds: string[]
) {
  const meta = SKIN_SERIES.find((s) => s.id === seriesId)!;
  const unlockedSet = new Set(unlockedIds);
  const ownedCount = meta.petIds.filter((id) => unlockedSet.has(id)).length;
  const totalCount = meta.petIds.length;
  const isComplete = ownedCount === totalCount;
  const isClaimed = claimedSeriesIds.includes(seriesId);
  return {
    meta,
    ownedCount,
    totalCount,
    isComplete,
    isClaimed,
    canClaim: isComplete && !isClaimed,
  };
}
