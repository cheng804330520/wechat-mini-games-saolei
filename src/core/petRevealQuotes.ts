/**
 * 《猫猫藏哪啦》v1.5.4 — 48 只萌宠局内找猫专属短语库 & 连击夸奖词库
 *
 * 规则：
 * 1. 1~2 连揭示萌宠时，弹出当前格子对应萌宠的专属短语（2~4 汉字，轮播不连续重复）；
 * 2. 3 连及以上时，切换为连击夸奖短语，强化连续推理的爽感节奏；
 * 3. 全库零系统 Emoji、零 SP/SSR/SR 抽卡黑话，适配微信小游戏全机型。
 */

export const PET_REVEAL_PHRASES: Record<string, string[]> = {
  // 1. 喵星人家族
  cat: ['喵呜!', '被发现啦!', '要贴贴~'],
  cow_cat: ['喵哈!', '偷袭失败!', '已老实~'],
  british_blue: ['优雅喵~', '摸摸头~', '被找到啦!'],
  calico: ['好运喵!', '小鱼干呢?', '抓到我啦!'],
  ragdoll: ['软乎乎~', '抱抱我~', '喵喵贴贴!'],
  lucky_cat: ['招财喵!', '好运来啦!', '进宝喽!'],

  // 2. 汪星人家族
  shiba: ['汪呜!', '眯眼笑~', '摸摸阿柴!'],
  husky: ['嗷呜!', '不拆家啦!', '被抓包了!'],
  corgi: ['扭扭屁股!', '哒哒哒!', '摇尾巴啦!'],
  golden: ['暖暖汪~', '求抱抱!', '贴贴贴贴!'],
  samoyed: ['微笑汪~', '软绵绵~', '转圈圈啦!'],
  malamute: ['大毛球!', '汪汪报到!', '抱紧你~'],

  // 3. 名猫名犬馆
  siamese: ['挖煤回来!', '喵唠叨~', '黑脸害羞!'],
  american_shorthair: ['机灵喵!', '踩踩奶~', '藏不住啦!'],
  scottish_fold: ['躺平喵~', '干饭时间!', '懒洋洋~'],
  border_collie: ['满分推理!', '汪·正解!', '棋逢对手!'],
  french_bulldog: ['酷酷汪~', '稳得很!', '求揉脸~'],
  pomeranian: ['蓬松松~', '元气汪!', '甜到冒泡!'],

  // 4. 软萌农场
  pig: ['哼哼唧!', '圆滚滚~', '开饭啦?'],
  duck: ['嘎嘎嘎!', '冲鸭冲鸭!', '摇摇摆摆!'],
  chick: ['叽叽喳!', '拍拍翅膀!', '元气满满!'],
  bunny: ['蹦蹦跳!', '竖耳朵~', '奶糖味~'],
  sheep: ['咩咩咩~', '软云朵~', '毛茸茸!'],
  alpaca: ['嚼草中~', '甩甩刘海!', '软萌报到!'],

  // 5. 森林奇遇
  panda: ['竹子掉了!', '滚过来啦!', '国宝驾到!'],
  frog: ['呱呱呱!', '跳出来啦!', '荷叶好运!'],
  bear: ['蜂蜜甜~', '熊抱一下!', '憨憨露头!'],
  koala: ['刚睡醒~', '抱紧树干!', '慢半拍~'],
  red_panda: ['举爪投降!', '吓我一跳!', '蓬松尾巴!'],
  fox: ['被看穿啦!', '机灵鬼~', '溜不掉啦!'],

  // 6. 顶流限定
  hamster: ['吱吱吱!', '藏满瓜子!', '鼓鼓腮帮!'],
  raccoon: ['洗洗爪~', '干脆面来!', '眨眨眼~'],
  penguin: ['滑过来啦!', '摇摇摆摆!', '圆糯米糍!'],
  otter: ['牵牵手~', '抱紧贝壳!', '顺水漂来!'],
  capybara: ['稳得很~', '顶着橘子!', '情绪稳定~'],
  seal: ['拍拍肚皮!', '软糯大福!', '海豹鼓掌!'],

  // 7. 海洋奇缘
  pufferfish: ['气鼓鼓!', '变圆啦!', '噗噗吐泡!'],
  turtle: ['横着走啦!', '夹住好运!', '咔嚓咔嚓!'],
  octopus: ['八爪点赞!', '咕噜噜~', '小丸子来!'],
  whale: ['喷水花啦!', '鲸喜来啦!', '浪花朵朵!'],
  dolphin: ['海豚音~', '跃出水面!', '好运浪花!'],
  beluga: ['亮晶晶~', '软萌果冻!', '飘过来啦!'],

  // 8. 奇幻萌兽
  hedgehog: ['收起刺刺!', '害羞缩团!', '奶黄包~'],
  owl: ['咕咕咕~', '火眼金睛!', '夜巡打卡!'],
  dino: ['奶凶嗷呜!', '露小虎牙!', '求摸头~'],
  deer: ['踏光而来!', '鹿茸好运!', '林间报到!'],
  unicorn: ['星光闪闪!', '梦幻降临!', '魔法点亮!'],
  loong: ['祥瑞降临!', '金光闪闪!', '腾云来啦!'],
};

const FALLBACK_REVEAL_PHRASES = ['被发现啦!', '好眼力!', '真聪明!'];

const VICTORY_BANNER_PHRASES = ['满盘通关!', '全员找到啦!'];

const lastPickedByPet: Record<string, string> = {};
let lastComboPhrase = '';
let lastVictoryBanner = '';

/** 挑选当前萌宠的局内找猫短语（不连续重复） */
export function pickPetRevealPhrase(petId: string): string {
  const pool = PET_REVEAL_PHRASES[petId] || FALLBACK_REVEAL_PHRASES;
  const prev = lastPickedByPet[petId];
  const candidates = pool.filter((p) => p !== prev);
  const picked =
    candidates.length > 0
      ? candidates[Math.floor(Math.random() * candidates.length)]
      : pool[0];
  lastPickedByPet[petId] = picked;
  return picked;
}

/** 挑选 3 连及以上的连击夸奖短语（不连续重复） */
export function pickComboPraisePhrase(combo: number): string {
  const safeCombo = Math.max(3, Math.floor(combo));
  const pool =
    safeCombo === 3
      ? [`3连破 · 太丝滑!`, `3连破 · 好眼力!`]
      : safeCombo === 4
        ? [`4连破 · 绝绝子!`, `4连破 · 真神准!`]
        : [`${safeCombo}连破 · 天才脑瓜!`, `${safeCombo}连破 · 降维打击!`];
  const candidates = pool.filter((p) => p !== lastComboPhrase);
  const picked =
    candidates.length > 0
      ? candidates[Math.floor(Math.random() * candidates.length)]
      : pool[0];
  lastComboPhrase = picked;
  return picked;
}

/** 挑选满盘通关主视觉大字（不含任何系统 Emoji） */
export function pickVictoryBannerText(): string {
  const candidates = VICTORY_BANNER_PHRASES.filter((p) => p !== lastVictoryBanner);
  const picked =
    candidates.length > 0
      ? candidates[Math.floor(Math.random() * candidates.length)]
      : VICTORY_BANNER_PHRASES[0];
  lastVictoryBanner = picked;
  return picked;
}
