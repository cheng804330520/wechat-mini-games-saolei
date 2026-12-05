/**
 * 《猫猫藏哪啦》48只萌宠 · 8大对称盲盒系列（每系列严格 6 只，手机 3×2 单页铺满）
 * --------------------------------------------------------------------------
 * 100% 向下兼容旧档：原有 24 只宠物 ID、价格与路径完全不变；
 * 新增 24 只热门萌宠精灵表放在第二微信分包 `subpackages/skins2/`（~1.7 MB，双分包均 < 2 MB 安全线）。
 */

export type SkinSeriesId =
  | 'cats'
  | 'dogs'
  | 'farm'
  | 'forest'
  | 'vip'
  | 'breeds'
  | 'ocean'
  | 'fantasy';

export type SkinRarity = 'R' | 'SR' | 'SSR' | 'SP';
export type PetSfxType = 'cat' | 'dog' | 'pig' | 'duck' | 'frog' | 'soft_chirp';
export type SubpackageName = 'main' | 'skins' | 'skins2';

export interface SkinSeriesMeta {
  id: SkinSeriesId;
  name: string;
  shortTab: string;
  subtitle: string;
  icon: string;
  rewardCoins: number;
  rewardHints: number;
  petIds: string[];
}

export interface SkinItem {
  id: string;
  /** 顶部预览区全称 */
  name: string;
  /** 3列卡片内短称（保证永不截断） */
  shortName: string;
  series: SkinSeriesId;
  rarity: SkinRarity;
  price: number;
  inMainPackage: boolean;
  subpackage: SubpackageName;
  sheet20Path: string;
  thumbPath: string;
  sfxType: PetSfxType;
  sfxPitchBase: number;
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

export const SKIN_SERIES_8: SkinSeriesMeta[] = [
  {
    id: 'cats',
    name: '喵星人家族',
    shortTab: '喵星人',
    subtitle: '6款治愈系猫咪',
    icon: '🐱',
    rewardCoins: 200,
    rewardHints: 3,
    petIds: ['cat', 'cow_cat', 'british_blue', 'calico', 'ragdoll', 'lucky_cat'],
  },
  {
    id: 'dogs',
    name: '汪星人家族',
    shortTab: '汪星人',
    subtitle: '6款人气名犬',
    icon: '🐶',
    rewardCoins: 200,
    rewardHints: 3,
    petIds: ['shiba', 'husky', 'corgi', 'golden', 'samoyed', 'malamute'],
  },
  {
    id: 'breeds',
    name: '名猫名犬馆',
    shortTab: '名宠馆',
    subtitle: '6款超人气品种',
    icon: '🎀',
    rewardCoins: 250,
    rewardHints: 3,
    petIds: ['siamese', 'american_shorthair', 'scottish_fold', 'border_collie', 'french_bulldog', 'pomeranian'],
  },
  {
    id: 'farm',
    name: '软萌农场',
    shortTab: '农场',
    subtitle: '6款田园小可爱',
    icon: '🐷',
    rewardCoins: 200,
    rewardHints: 3,
    petIds: ['pig', 'duck', 'chick', 'bunny', 'sheep', 'alpaca'],
  },
  {
    id: 'forest',
    name: '森林奇遇',
    shortTab: '森林',
    subtitle: '6款林间精灵',
    icon: '🐼',
    rewardCoins: 200,
    rewardHints: 3,
    petIds: ['panda', 'frog', 'bear', 'koala', 'red_panda', 'fox'],
  },
  {
    id: 'vip',
    name: '顶流限定',
    shortTab: '顶流',
    subtitle: '6款网红人气萌宠',
    icon: '🍊',
    rewardCoins: 250,
    rewardHints: 3,
    petIds: ['hamster', 'raccoon', 'penguin', 'otter', 'capybara', 'seal'],
  },
  {
    id: 'ocean',
    name: '海洋奇缘',
    shortTab: '海洋',
    subtitle: '6款治愈深海萌宝',
    icon: '🐳',
    rewardCoins: 250,
    rewardHints: 3,
    petIds: ['turtle', 'pufferfish', 'octopus', 'whale', 'dolphin', 'beluga'],
  },
  {
    id: 'fantasy',
    name: '奇幻萌兽',
    shortTab: '奇幻',
    subtitle: '6款梦幻典藏神兽',
    icon: '🦄',
    rewardCoins: 350,
    rewardHints: 3,
    petIds: ['hedgehog', 'owl', 'dino', 'deer', 'unicorn', 'loong'],
  },
];

const mainSheet = (id: string) => `assets/main_pkg/sprites_20f/sheet20_${id}.webp`;
const sub1Sheet = (id: string) => `subpackages/skins/sprites_20f/sheet20_${id}.webp`;
const sub2Sheet = (id: string) => `subpackages/skins2/sprites_20f/sheet20_${id}.webp`;
const thumb     = (id: string) => `assets/thumbs/thumb_${id}.png`;

export const SKINS_48: SkinItem[] = [
  // ============ 系列 1：喵星人家族 (6) ============
  { id: 'cat',          name: '橘猫团子',     shortName: '橘猫团子', series: 'cats', rarity: 'R',   price: 0,    inMainPackage: true,  subpackage: 'main',  sheet20Path: mainSheet('cat'),          thumbPath: thumb('cat'),          sfxType: 'cat', sfxPitchBase: 0.94, tagline: '十只橘猫九只胖，还有一只压塌炕' },
  { id: 'cow_cat',      name: '奶牛猫',       shortName: '奶牛猫',   series: 'cats', rarity: 'R',   price: 200,  inMainPackage: false, subpackage: 'skins', sheet20Path: sub1Sheet('cow_cat'),      thumbPath: thumb('cow_cat'),      sfxType: 'cat', sfxPitchBase: 1.05, tagline: '猫界哈士奇，藏猫猫最爱搞偷袭' },
  { id: 'british_blue', name: '英短蓝猫',     shortName: '英短蓝猫', series: 'cats', rarity: 'SR',  price: 450,  inMainPackage: false, subpackage: 'skins', sheet20Path: sub1Sheet('british_blue'), thumbPath: thumb('british_blue'), sfxType: 'cat', sfxPitchBase: 0.92, tagline: '圆滚滚的发腮小绅士，自带优雅滤镜' },
  { id: 'calico',       name: '三花猫',       shortName: '三花猫',   series: 'cats', rarity: 'SR',  price: 550,  inMainPackage: false, subpackage: 'skins', sheet20Path: sub1Sheet('calico'),       thumbPath: thumb('calico'),       sfxType: 'cat', sfxPitchBase: 1.08, tagline: '自带幸运 Buff 的甜心小公主' },
  { id: 'ragdoll',      name: '布偶猫',       shortName: '布偶猫',   series: 'cats', rarity: 'SSR', price: 1200, inMainPackage: false, subpackage: 'skins', sheet20Path: sub1Sheet('ragdoll'),      thumbPath: thumb('ragdoll'),      sfxType: 'cat', sfxPitchBase: 1.12, tagline: '蓝宝石大眼睛，抱在怀里像一团云朵' },
  { id: 'lucky_cat',    name: '招财金猫',     shortName: '招财金猫', series: 'cats', rarity: 'SP',  price: 3500, inMainPackage: false, subpackage: 'skins', sheet20Path: sub1Sheet('lucky_cat'),    thumbPath: thumb('lucky_cat'),    sfxType: 'cat', sfxPitchBase: 1.02, tagline: '典藏 SP 招财小金猫，每次翻牌都招好运' },

  // ============ 系列 2：汪星人家族 (6) ============
  { id: 'shiba',    name: '柴犬阿柴',       shortName: '柴犬阿柴', series: 'dogs', rarity: 'R',   price: 60,   inMainPackage: true,  subpackage: 'main',  sheet20Path: mainSheet('shiba'),    thumbPath: thumb('shiba'),    sfxType: 'dog', sfxPitchBase: 1.02, tagline: '招牌治愈笑脸，摸头就会眯眯眼' },
  { id: 'husky',    name: '哈士奇·二哈',    shortName: '哈士奇',   series: 'dogs', rarity: 'SR',  price: 500,  inMainPackage: false, subpackage: 'skins', sheet20Path: sub1Sheet('husky'),    thumbPath: thumb('husky'),    sfxType: 'dog', sfxPitchBase: 0.98, tagline: '冰蓝电眼邪魅一笑，拆家界头号选手' },
  { id: 'corgi',    name: '柯基·小马达',    shortName: '柯基',     series: 'dogs', rarity: 'SR',  price: 600,  inMainPackage: false, subpackage: 'skins', sheet20Path: sub1Sheet('corgi'),    thumbPath: thumb('corgi'),    sfxType: 'dog', sfxPitchBase: 1.10, tagline: '大耳朵小短腿，开心起来原地蹦迪' },
  { id: 'golden',   name: '大金毛',         shortName: '大金毛',   series: 'dogs', rarity: 'SR',  price: 700,  inMainPackage: false, subpackage: 'skins', sheet20Path: sub1Sheet('golden'),   thumbPath: thumb('golden'),   sfxType: 'dog', sfxPitchBase: 0.90, tagline: '最温柔的阳光大暖男，永远为你加油' },
  { id: 'samoyed',  name: '萨摩耶·微笑天使', shortName: '萨摩耶',   series: 'dogs', rarity: 'SSR', price: 1500, inMainPackage: false, subpackage: 'skins', sheet20Path: sub1Sheet('samoyed'),  thumbPath: thumb('samoyed'),  sfxType: 'dog', sfxPitchBase: 1.04, tagline: '雪白棉花糖本糖，一笑融化所有烦恼' },
  { id: 'malamute', name: '阿拉斯加·暖熊',   shortName: '阿拉斯加', series: 'dogs', rarity: 'SSR', price: 1800, inMainPackage: false, subpackage: 'skins', sheet20Path: sub1Sheet('malamute'), thumbPath: thumb('malamute'), sfxType: 'dog', sfxPitchBase: 0.85, tagline: '毛茸茸的雪橇大宝宝，安全感直接拉满' },

  // ============ 系列 3：名猫名犬馆 (6，新增) ============
  { id: 'siamese',            name: '暹罗猫·挖煤工', shortName: '暹罗猫',   series: 'breeds', rarity: 'SR',  price: 500,  inMainPackage: false, subpackage: 'skins2', sheet20Path: sub2Sheet('siamese'),            thumbPath: thumb('siamese'),            sfxType: 'cat', sfxPitchBase: 1.06, tagline: '天一冷脸就糊，自带话痨撒娇技能' },
  { id: 'american_shorthair', name: '美短虎斑',      shortName: '美短虎斑', series: 'breeds', rarity: 'SR',  price: 460,  inMainPackage: false, subpackage: 'skins2', sheet20Path: sub2Sheet('american_shorthair'), thumbPath: thumb('american_shorthair'), sfxType: 'cat', sfxPitchBase: 0.98, tagline: '额头自带 M 字徽章的机灵小甜猫' },
  { id: 'scottish_fold',      name: '折耳白猫',      shortName: '折耳白猫', series: 'breeds', rarity: 'SSR', price: 1300, inMainPackage: false, subpackage: 'skins2', sheet20Path: sub2Sheet('scottish_fold'),      thumbPath: thumb('scottish_fold'),      sfxType: 'cat', sfxPitchBase: 1.14, tagline: '圆乎乎糯米团子，耳朵折叠萌度翻倍' },
  { id: 'border_collie',      name: '学霸边牧',      shortName: '学霸边牧', series: 'breeds', rarity: 'SR',  price: 620,  inMainPackage: false, subpackage: 'skins2', sheet20Path: sub2Sheet('border_collie'),      thumbPath: thumb('border_collie'),      sfxType: 'dog', sfxPitchBase: 1.05, tagline: '戴上小眼镜，300 关逻辑题全拿捏' },
  { id: 'french_bulldog',     name: '酷萌法斗',      shortName: '酷萌法斗', series: 'breeds', rarity: 'SR',  price: 560,  inMainPackage: false, subpackage: 'skins2', sheet20Path: sub2Sheet('french_bulldog'),     thumbPath: thumb('french_bulldog'),     sfxType: 'dog', sfxPitchBase: 0.88, tagline: '大蝙蝠耳小肉脸，又酷又憨超好rua' },
  { id: 'pomeranian',         name: '棉花糖博美',    shortName: '博美',     series: 'breeds', rarity: 'SSR', price: 1400, inMainPackage: false, subpackage: 'skins2', sheet20Path: sub2Sheet('pomeranian'),         thumbPath: thumb('pomeranian'),         sfxType: 'dog', sfxPitchBase: 1.16, tagline: '一团会笑的焦糖云朵，元气值爆表' },

  // ============ 系列 4：软萌农场 (6) ============
  { id: 'pig',    name: '粉粉小猪', shortName: '粉粉小猪', series: 'farm', rarity: 'R',  price: 30,  inMainPackage: true,  subpackage: 'main',   sheet20Path: mainSheet('pig'),    thumbPath: thumb('pig'),    sfxType: 'pig',        sfxPitchBase: 1.00, tagline: '哼哼唧唧的小吃货，圆脸手感超Q弹' },
  { id: 'duck',   name: '呆萌小鸭', shortName: '呆萌小鸭', series: 'farm', rarity: 'R',  price: 80,  inMainPackage: true,  subpackage: 'main',   sheet20Path: mainSheet('duck'),   thumbPath: thumb('duck'),   sfxType: 'duck',       sfxPitchBase: 1.00, tagline: '头顶一撮小呆毛，嘎嘎开心一整天' },
  { id: 'chick',  name: '元气小鸡', shortName: '元气小鸡', series: 'farm', rarity: 'R',  price: 90,  inMainPackage: false, subpackage: 'skins2', sheet20Path: sub2Sheet('chick'),  thumbPath: thumb('chick'),  sfxType: 'duck',       sfxPitchBase: 1.22, tagline: '叽叽喳喳的小太阳，早起签到好搭子' },
  { id: 'bunny',  name: '奶糖兔兔', shortName: '奶糖兔兔', series: 'farm', rarity: 'R',  price: 120, inMainPackage: false, subpackage: 'skins',  sheet20Path: sub1Sheet('bunny'),  thumbPath: thumb('bunny'),  sfxType: 'soft_chirp', sfxPitchBase: 1.15, tagline: '竖起长耳朵偷听你的推理思路' },
  { id: 'sheep',  name: '绵羊咩咩', shortName: '绵羊咩咩', series: 'farm', rarity: 'SR', price: 400, inMainPackage: false, subpackage: 'skins',  sheet20Path: sub1Sheet('sheep'),  thumbPath: thumb('sheep'),  sfxType: 'soft_chirp', sfxPitchBase: 0.96, tagline: '顶着一朵蓬松小云朵，软绵绵超助眠' },
  { id: 'alpaca', name: '软萌羊驼', shortName: '软萌羊驼', series: 'farm', rarity: 'SR', price: 520, inMainPackage: false, subpackage: 'skins2', sheet20Path: sub2Sheet('alpaca'), thumbPath: thumb('alpaca'), sfxType: 'soft_chirp', sfxPitchBase: 0.92, tagline: '卷毛刘海遮不住的温柔治愈小眼神' },

  // ============ 系列 5：森林奇遇 (6) ============
  { id: 'panda',     name: '国宝滚滚', shortName: '国宝滚滚', series: 'forest', rarity: 'R',   price: 100,  inMainPackage: false, subpackage: 'skins',  sheet20Path: sub1Sheet('panda'),     thumbPath: thumb('panda'),     sfxType: 'soft_chirp', sfxPitchBase: 0.92, tagline: '自带烟熏妆的竹笋干饭王' },
  { id: 'frog',      name: '呱呱青蛙', shortName: '呱呱青蛙', series: 'forest', rarity: 'R',   price: 150,  inMainPackage: false, subpackage: 'skins',  sheet20Path: sub1Sheet('frog'),      thumbPath: thumb('frog'),      sfxType: 'frog',       sfxPitchBase: 1.00, tagline: '微笑荷叶守望者，总能带来好心情' },
  { id: 'bear',      name: '蜂蜜小熊', shortName: '蜂蜜小熊', series: 'forest', rarity: 'R',   price: 180,  inMainPackage: false, subpackage: 'skins',  sheet20Path: sub1Sheet('bear'),      thumbPath: thumb('bear'),      sfxType: 'soft_chirp', sfxPitchBase: 0.86, tagline: '圆耳朵憨憨小棕熊，最爱藏在糖果格里' },
  { id: 'koala',     name: '瞌睡考拉', shortName: '瞌睡考拉', series: 'forest', rarity: 'SR',  price: 580,  inMainPackage: false, subpackage: 'skins2', sheet20Path: sub2Sheet('koala'),     thumbPath: thumb('koala'),     sfxType: 'soft_chirp', sfxPitchBase: 0.84, tagline: '慢吞吞也能稳过关，不急不躁最佛系' },
  { id: 'red_panda', name: '小熊猫',   shortName: '小熊猫',   series: 'forest', rarity: 'SSR', price: 1500, inMainPackage: false, subpackage: 'skins2', sheet20Path: sub2Sheet('red_panda'), thumbPath: thumb('red_panda'), sfxType: 'soft_chirp', sfxPitchBase: 1.06, tagline: '焦糖红毛配白眉毛，举爪投降可爱犯规' },
  { id: 'fox',       name: '红狐狸',   shortName: '红狐狸',   series: 'forest', rarity: 'SSR', price: 1600, inMainPackage: false, subpackage: 'skins',  sheet20Path: sub1Sheet('fox'),       thumbPath: thumb('fox'),       sfxType: 'soft_chirp', sfxPitchBase: 1.08, tagline: '机灵狡黠的森林小精灵，眼神自带故事感' },

  // ============ 系列 6：顶流限定 (6) ============
  { id: 'hamster',  name: '腮帮小仓鼠',   shortName: '小仓鼠',   series: 'vip', rarity: 'SR',  price: 480,  inMainPackage: false, subpackage: 'skins2', sheet20Path: sub2Sheet('hamster'),  thumbPath: thumb('hamster'),  sfxType: 'soft_chirp', sfxPitchBase: 1.24, tagline: '两颊塞满瓜子金币，替你守住小金库' },
  { id: 'raccoon',  name: '干脆面小浣熊', shortName: '小浣熊',   series: 'vip', rarity: 'SR',  price: 650,  inMainPackage: false, subpackage: 'skins',  sheet20Path: sub1Sheet('raccoon'),  thumbPath: thumb('raccoon'),  sfxType: 'soft_chirp', sfxPitchBase: 1.04, tagline: '戴着黑眼罩的零食大盗，眨眼超会放电' },
  { id: 'penguin',  name: '胖达小企鹅',   shortName: '小企鹅',   series: 'vip', rarity: 'SR',  price: 800,  inMainPackage: false, subpackage: 'skins',  sheet20Path: sub1Sheet('penguin'),  thumbPath: thumb('penguin'),  sfxType: 'duck',       sfxPitchBase: 1.18, tagline: '圆润丝滑的南极小糯米糍' },
  { id: 'otter',    name: '牵手小水獭',   shortName: '小水獭',   series: 'vip', rarity: 'SSR', price: 1700, inMainPackage: false, subpackage: 'skins2', sheet20Path: sub2Sheet('otter'),    thumbPath: thumb('otter'),    sfxType: 'soft_chirp', sfxPitchBase: 1.10, tagline: '自带贝壳小肚皮，睡觉都要牵紧小手' },
  { id: 'capybara', name: '佛系卡皮巴拉', shortName: '卡皮巴拉', series: 'vip', rarity: 'SSR', price: 2000, inMainPackage: false, subpackage: 'skins',  sheet20Path: sub1Sheet('capybara'), thumbPath: thumb('capybara'), sfxType: 'soft_chirp', sfxPitchBase: 0.84, tagline: '头顶小橘子情绪超稳定，遇事不慌慢慢推' },
  { id: 'seal',     name: '软糯白海豹',   shortName: '白海豹',   series: 'vip', rarity: 'SSR', price: 2200, inMainPackage: false, subpackage: 'skins',  sheet20Path: sub1Sheet('seal'),     thumbPath: thumb('seal'),     sfxType: 'soft_chirp', sfxPitchBase: 1.12, tagline: '一颗会眯眼笑的珍珠大福，捏起来软乎乎' },

  // ============ 系列 7：海洋奇缘 (6，新增) ============
  { id: 'pufferfish', name: '气鼓小河豚', shortName: '小河豚',   series: 'ocean', rarity: 'R',   price: 220,  inMainPackage: false, subpackage: 'skins2', sheet20Path: sub2Sheet('pufferfish'), thumbPath: thumb('pufferfish'), sfxType: 'soft_chirp', sfxPitchBase: 1.18, tagline: '一戳就圆滚滚的小气球，软萌不扎手' },
  { id: 'turtle',     name: '慢悠小海龟', shortName: '小海龟',   series: 'ocean', rarity: 'R',   price: 260,  inMainPackage: false, subpackage: 'skins2', sheet20Path: sub2Sheet('turtle'),     thumbPath: thumb('turtle'),     sfxType: 'frog',       sfxPitchBase: 0.90, tagline: '慢慢想不着急，稳扎稳打每关必胜' },
  { id: 'octopus',    name: '章鱼小丸子', shortName: '小章鱼',   series: 'ocean', rarity: 'SR',  price: 540,  inMainPackage: false, subpackage: 'skins2', sheet20Path: sub2Sheet('octopus'),    thumbPath: thumb('octopus'),    sfxType: 'soft_chirp', sfxPitchBase: 1.12, tagline: '粉嘟嘟的章鱼丸子，八只触手帮你找线索' },
  { id: 'whale',      name: '微笑蓝鲸',   shortName: '微笑蓝鲸', series: 'ocean', rarity: 'SR',  price: 680,  inMainPackage: false, subpackage: 'skins2', sheet20Path: sub2Sheet('whale'),      thumbPath: thumb('whale'),      sfxType: 'soft_chirp', sfxPitchBase: 0.86, tagline: '头顶冒出一颗爱心小水花，治愈力满分' },
  { id: 'dolphin',    name: '甜心海豚',   shortName: '甜心海豚', series: 'ocean', rarity: 'SR',  price: 720,  inMainPackage: false, subpackage: 'skins2', sheet20Path: sub2Sheet('dolphin'),    thumbPath: thumb('dolphin'),    sfxType: 'soft_chirp', sfxPitchBase: 1.20, tagline: '海洋里的智商担当，眨眼自带好运浪花' },
  { id: 'beluga',     name: '白鲸王子',   shortName: '白鲸王子', series: 'ocean', rarity: 'SSR', price: 1900, inMainPackage: false, subpackage: 'skins2', sheet20Path: sub2Sheet('beluga'),     thumbPath: thumb('beluga'),     sfxType: 'soft_chirp', sfxPitchBase: 1.02, tagline: '头戴小金冠的微笑小王子，温柔又贵气' },

  // ============ 系列 8：奇幻萌兽 (6，新增，含 2 只典藏 SP!) ============
  { id: 'hedgehog', name: '团子小刺猬', shortName: '小刺猬',   series: 'fantasy', rarity: 'R',   price: 280,  inMainPackage: false, subpackage: 'skins2', sheet20Path: sub2Sheet('hedgehog'), thumbPath: thumb('hedgehog'), sfxType: 'soft_chirp', sfxPitchBase: 1.14, tagline: '卷成一颗巧克力奶黄包，萌化全场' },
  { id: 'owl',      name: '夜巡猫头鹰', shortName: '猫头鹰',   series: 'fantasy', rarity: 'SR',  price: 640,  inMainPackage: false, subpackage: 'skins2', sheet20Path: sub2Sheet('owl'),      thumbPath: thumb('owl'),      sfxType: 'soft_chirp', sfxPitchBase: 0.94, tagline: '金棕色大眼睛一眼锁定藏猫盲区' },
  { id: 'dino',     name: '奶凶小恐龙', shortName: '小恐龙',   series: 'fantasy', rarity: 'SR',  price: 750,  inMainPackage: false, subpackage: 'skins2', sheet20Path: sub2Sheet('dino'),     thumbPath: thumb('dino'),     sfxType: 'soft_chirp', sfxPitchBase: 1.02, tagline: '露出一颗小虎牙装凶，其实最爱被摸头' },
  { id: 'deer',     name: '森林小鹿',   shortName: '森林小鹿', series: 'fantasy', rarity: 'SSR', price: 1450, inMainPackage: false, subpackage: 'skins2', sheet20Path: sub2Sheet('deer'),     thumbPath: thumb('deer'),     sfxType: 'soft_chirp', sfxPitchBase: 1.08, tagline: '林间踏光而来的幸运梅花小鹿' },
  { id: 'unicorn',  name: '星梦独角兽', shortName: '独角兽',   series: 'fantasy', rarity: 'SP',  price: 3800, inMainPackage: false, subpackage: 'skins2', sheet20Path: sub2Sheet('unicorn'),  thumbPath: thumb('unicorn'),  sfxType: 'soft_chirp', sfxPitchBase: 1.15, tagline: '典藏 SP 星空眼独角兽，自带梦幻流光特效' },
  { id: 'loong',    name: '瑞兽小金龙', shortName: '小金龙',   series: 'fantasy', rarity: 'SP',  price: 4200, inMainPackage: false, subpackage: 'skins2', sheet20Path: sub2Sheet('loong'),    thumbPath: thumb('loong'),    sfxType: 'soft_chirp', sfxPitchBase: 0.96, tagline: '终极典藏 SP 祥瑞小金龙，翻牌必爆红金庆典' },
];

export const SKINS_48_BY_ID: Record<string, SkinItem> = Object.fromEntries(
  SKINS_48.map((s) => [s.id, s])
);


export const SKINS_BY_ID: Record<string, SkinItem> = Object.fromEntries(
  SKINS_48.map((s) => [s.id, s])
);

export function getSeriesProgress(
  seriesId: SkinSeriesId,
  unlockedIds: string[],
  claimedSeriesIds: string[]
) {
  const meta = SKIN_SERIES_8.find((s) => s.id === seriesId)!;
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
