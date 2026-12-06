/**
 * 《猫猫藏哪啦》微信小游戏官方「游戏圈」浮标管理器
 * -----------------------------------------------------------------
 * 官方文档：https://developers.weixin.qq.com/minigame/dev/api/open-api/game-club/wx.createGameClubButton.html
 *
 * 审核防坑要点：
 *   1. GameClubButton 是微信原生顶层浮标，会盖住一切 Canvas 弹窗！
 *      因此必须且只能在「首页 + 无任何弹窗打开」时 show()；
 *      一旦打开皮肤/签到/设置/适龄提示/添加桌面弹窗或进入局内关卡，立刻 hide()！
 *   2. 放置在首页右下角（与左下角 8+ CADPA 标识对称），绝不碰右上角微信胶囊与推荐浮标。
 */

declare const wx: any;

let clubButton: any = null;
let isVisible = false;

export function initGameClubButton(): void {
  if (clubButton) return;
  if (typeof wx === 'undefined' || typeof wx.createGameClubButton !== 'function') {
    return; // 非微信小游戏环境（如 H5 预览）自动跳过
  }
  try {
    const sys = typeof wx.getWindowInfo === 'function'
      ? wx.getWindowInfo()
      : wx.getSystemInfoSync();
    const winW = sys.windowWidth || 375;
    const winH = sys.windowHeight || 667;
    const size = 44;

    clubButton = wx.createGameClubButton({
      icon: 'green', // 绿白清新图标，贴合薄荷绿主界面
      style: {
        left: Math.round(winW - size - 16),
        top: Math.round(winH - size - 26),
        width: size,
        height: size,
      },
    });
    clubButton.hide();
    isVisible = false;
  } catch (err) {
    console.warn('[GameClub] createGameClubButton failed:', err);
  }
}

/**
 * 统一由页面状态同步：仅当 isHomeScreen && !hasAnyModalOpen 时为 true
 */
export function syncGameClubVisibility(shouldShow: boolean): void {
  if (!clubButton) return;
  if (shouldShow === isVisible) return;
  try {
    if (shouldShow) {
      clubButton.show();
    } else {
      clubButton.hide();
    }
    isVisible = shouldShow;
  } catch {
    // ignore
  }
}

export function destroyGameClubButton(): void {
  if (!clubButton) return;
  try {
    clubButton.destroy();
  } catch {
    // ignore
  }
  clubButton = null;
  isVisible = false;
}
