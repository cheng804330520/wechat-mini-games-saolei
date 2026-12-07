/**
 * 猫猫藏哪啦 v1.0.8 — Lv 1 -> Lv 50 渐进式功能解锁与新惊喜引导管理器
 *
 * 彻底告别「第 1 关一股脑塞满按钮」，让玩家从第 1 关到第 50 关隔几关就解锁新功能、一直有新鲜感！
 * 老玩家自动静默解锁所有 <= currentLevel 的功能，不弹多余弹窗。
 */

declare const wx: any;

export type FeatureKey =
  | 'logic_hint'      // Lv 3:  💡 思路（聚光灯讲局势 + 快速应用）
  | 'find_cat'        // Lv 5:  🔍 查找（直接翻出1只猫）
  | 'pet_dex_stage'   // Lv 7:  🎨 萌宠图鉴 + 顶部活体应援舞台
  | 'auto_clear_x'    // Lv 10: ⚡ 自动清格（首次解锁白送 1 局免费体验！）
  | 'colorblind_tex'  // Lv 12: 🌿 色盲立体纹路开关
  | 'mix_and_bg'      // Lv 15: ✨ 百变混搭 + 治愈底色切换
  | 'candy_fx'        // Lv 20: 🍬 第二套特效「果冻大爆破」
  | 'daily_challenge' // Lv 30: 🏆 每日挑战
  | 'master_badge';   // Lv 50: 👑 大师段位徽章 + 8×8 挑战

export interface FeatureUnlockDef {
  key: FeatureKey;
  unlockLevel: number;
  icon: string;
  title: string;
  desc: string;
}

export const PROGRESSIVE_UNLOCK_TABLE: FeatureUnlockDef[] = [
  { key: 'logic_hint',      unlockLevel: 3,  icon: '💡', title: '解锁新工具：解题思路', desc: '卡壳时点底部「思路」，聚光灯手把手教你这一步怎么推，还能一键快速应用！' },
  { key: 'find_cat',        unlockLevel: 5,  icon: '🔍', title: '解锁新工具：萌宠查找', desc: '直接帮你翻出 1 只藏起来的萌宠，每过 5 关宝箱都会免费补充次数！' },
  { key: 'pet_dex_stage',   unlockLevel: 7,  icon: '🎨', title: '解锁：萌宠图鉴与应援舞台', desc: '48 只可爱小宠物等你收集，带上它们到棋盘上方为你加油打气吧！' },
  { key: 'auto_clear_x',    unlockLevel: 10, icon: '⚡', title: '解锁神技：自动清格！', desc: '找对一只猫，自动用波浪特效扫平同行同列同色块！已为你免费赠送 1 局体验~' },
  { key: 'colorblind_tex',  unlockLevel: 12, icon: '🌿', title: '解锁贴心工具：立体纹路', desc: '觉得颜色相近时点右下角「纹路」，每种颜色都会浮现专属浮雕图案！' },
  { key: 'mix_and_bg',      unlockLevel: 15, icon: '✨', title: '解锁：百变混搭 & 治愈底色', desc: '去图鉴底部开启「百变混搭」，一局能拆出多只不同萌宠，还能换马卡龙底色！' },
  { key: 'candy_fx',        unlockLevel: 20, icon: '🍬', title: '解锁新特效：果冻大爆破', desc: '在左上角设置里可以随时切换「彩虹冲击波」与「果冻大爆破」两种满盘特效！' },
  { key: 'daily_challenge', unlockLevel: 30, icon: '🏆', title: '解锁：每日挑战', desc: '每天一道全网同题精选关卡，通关立领丰厚金币奖励！' },
  { key: 'master_badge',    unlockLevel: 50, icon: '👑', title: '恭喜晋级：找猫大师！', desc: '你已通关 50 关！前方将解锁更精彩的 8×8 高阶推理关卡，继续冲刺吧！' },
];

const KEY_SHOWN_UNLOCKS = 'maomao_shown_unlocks_v1';

function loadShownSet(): Set<string> {
  try {
    const raw =
      typeof wx !== 'undefined' && typeof wx.getStorageSync === 'function'
        ? wx.getStorageSync(KEY_SHOWN_UNLOCKS)
        : typeof localStorage !== 'undefined'
        ? JSON.parse(localStorage.getItem(KEY_SHOWN_UNLOCKS) || '[]')
        : [];
    if (Array.isArray(raw)) return new Set(raw);
  } catch {}
  return new Set();
}

function saveShownSet(set: Set<string>): void {
  const arr = Array.from(set);
  try {
    if (typeof wx !== 'undefined' && typeof wx.setStorageSync === 'function') {
      wx.setStorageSync(KEY_SHOWN_UNLOCKS, arr);
      return;
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(KEY_SHOWN_UNLOCKS, JSON.stringify(arr));
    }
  } catch {}
}

/** 判断某功能在当前进度（maxUnlockedLevel）下是否已解锁 */
export function isFeatureUnlocked(key: FeatureKey, maxUnlockedLevel: number): boolean {
  const def = PROGRESSIVE_UNLOCK_TABLE.find((d) => d.key === key);
  return !def || maxUnlockedLevel >= def.unlockLevel;
}

/**
 * 每次进入第 currentLevel 关时调用：
 * 若本关刚好是某功能的解锁节点且尚未弹过介绍卡，返回该 FeatureUnlockDef 供弹出庆祝引导卡；
 * 老玩家若直接处于更高级关卡（如第 27 关），静默标记已解锁不打扰。
 */
export function checkNewUnlockForLevel(currentLevel: number): FeatureUnlockDef | null {
  const shown = loadShownSet();
  let newlyTriggered: FeatureUnlockDef | null = null;
  let dirty = false;

  for (const def of PROGRESSIVE_UNLOCK_TABLE) {
    if (currentLevel > def.unlockLevel && !shown.has(def.key)) {
      // 老玩家早已超过该关，静默标记不弹旧弹窗
      shown.add(def.key);
      dirty = true;
    } else if (currentLevel === def.unlockLevel && !shown.has(def.key)) {
      shown.add(def.key);
      dirty = true;
      newlyTriggered = def;
    }
  }

  if (dirty) saveShownSet(shown);
  return newlyTriggered;
}
