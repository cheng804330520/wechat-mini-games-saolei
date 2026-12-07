/**
 * 猫猫藏哪啦 v1.0.1 — 微信小游戏全场景分享配置（右上角「···」转发 + 朋友圈 + 通关炫耀分享）
 * 严格合规：不包含任何诱导分享或强迫分享奖励，纯自然炫耀/求助转发。
 */

import { branchAnalytics } from './branchAnalytics';

declare const wx: any;

export interface SharePayload {
  title: string;
  imageUrl: string;
  query?: string;
}

/**
 * 3 张 500x400 (标准 5:4) 高点击率分享封面：
 * - share_cover_1.jpg: 果冻棋盘悬念找猫风（点击率最稳）
 * - share_cover_2.jpg: 残局推理钩子风（极易引发好友挑战欲）
 * - share_cover_3.jpg: 盲盒萌宠全家福（吸猫萌系拉新）
 *
 * 若只想固定使用某一张，将 LOCKED_COVER_INDEX 改为 0 / 1 / 2；
 * 保持 null 则每次分享自动在 3 张中随机轮播（提升好友群多次转发新鲜感）。
 */
export const LOCKED_COVER_INDEX: number | null = null;

const SHARE_COVERS: string[] = [
  'assets/ui/share_cover_1.jpg',
  'assets/ui/share_cover_2.jpg',
  'assets/ui/share_cover_3.jpg',
];

const DEFAULT_TITLES: string[] = [
  '这只橘猫到底藏在哪一格？90%的人第10关就卡住了！',
  '每行每列每色块只藏1只猫，你能30秒找出来吗？',
  '48只软萌小宠物躲在果冻格子里，快来帮我找出来！',
];

function pickShareCover(): string {
  if (LOCKED_COVER_INDEX !== null && SHARE_COVERS[LOCKED_COVER_INDEX]) {
    return SHARE_COVERS[LOCKED_COVER_INDEX];
  }
  const idx = Math.floor(Math.random() * SHARE_COVERS.length);
  return SHARE_COVERS[idx];
}

function pickDefaultTitle(): string {
  const idx = Math.floor(Math.random() * DEFAULT_TITLES.length);
  return DEFAULT_TITLES[idx];
}

export function buildVictorySharePayload(level: number, streak: number, timeStr?: string): SharePayload {
  const timePart = timeStr ? `仅用 ${timeStr} ` : '';
  const title =
    streak >= 3
      ? `我在《猫猫藏哪啦》已连胜 ${streak} 关，${timePart}秒破第 ${level} 关！敢来挑战吗？`
      : `我${timePart}通关《猫猫藏哪啦》第 ${level} 关啦！这只猫你找得到吗？`;
  return {
    title,
    imageUrl: pickShareCover(),
    query: `from=victory&level=${level}`,
  };
}

/**
 * 在小游戏启动入口（game.js / main.ts 初始化时）调用一次即可。
 * 作用：
 * 1. 点亮右上角「···」菜单里的「转发给朋友」与「分享到朋友圈」；
 * 2. 绑定自定义 5:4 高清封面与高点击率文案（彻底告别系统自动截黑屏/半张弹窗图）。
 */
export function initWeChatShareMenu(getProgress?: () => { level: number; streak: number }): void {
  if (typeof wx === 'undefined') return;

  try {
    if (typeof wx.showShareMenu === 'function') {
      wx.showShareMenu({
        withShareTicket: true,
        menus: ['shareAppMessage', 'shareTimeline'],
      });
    }

    if (typeof wx.onShareAppMessage === 'function') {
      wx.onShareAppMessage(() => {
        const prog = getProgress ? getProgress() : null;
        if (prog && prog.level > 1) {
          return {
            title: `我在《猫猫藏哪啦》打到第 ${prog.level} 关了，这只小猫藏得太深了！`,
            imageUrl: pickShareCover(),
            query: `from=menu&level=${prog.level}`,
          };
        }
        return {
          title: pickDefaultTitle(),
          imageUrl: pickShareCover(),
          query: 'from=menu',
        };
      });
    }

    if (typeof wx.onShareTimeline === 'function') {
      wx.onShareTimeline(() => {
        const prog = getProgress ? getProgress() : null;
        return {
          title:
            prog && prog.level > 1
              ? `《猫猫藏哪啦》已通关到第 ${prog.level} 关，快来找藏起来的果冻小猫！`
              : '超解压的果冻推理小游戏《猫猫藏哪啦》，你能找到藏起来的小猫吗？',
          imageUrl: pickShareCover(),
          query: 'from=timeline',
        };
      });
    }
  } catch (err) {
    console.warn('[wxShareSetup] initWeChatShareMenu failed:', err);
  }
}

/**
 * 供通关弹窗「分享好友」按钮直接调用
 */
export function shareVictoryToFriend(level: number, streak: number, timeStr?: string): void {
  const payload = buildVictorySharePayload(level, streak, timeStr);
  const branchQuery = branchAnalytics.reportShareClickAndGetQuery(level);
  payload.query = payload.query ? `${payload.query}&${branchQuery}` : branchQuery;
  if (typeof wx !== 'undefined' && typeof wx.shareAppMessage === 'function') {
    wx.shareAppMessage(payload);
    return;
  }
  // H5 预览端降级提示
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    navigator.clipboard.writeText(payload.title).catch(() => {});
  }
}
