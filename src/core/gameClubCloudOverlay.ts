/**
 * 《猫猫藏哪啦》首页自定义云朵胶囊「游戏圈」透明原生热区管理器
 * -----------------------------------------------------------------
 * 原理：
 *   1. 在首页左侧第 3 个云朵胶囊位置（添加桌面正下方，与右侧 3 个按钮严格 3:3 对称！）
 *      绘制同款纯白 3D 云朵胶囊 + `assets/ui/icon_gameclub.png` + 深蓝字「游戏圈」；
 *   2. 在微信小游戏端，使用 `wx.createGameClubButton({ type: 'text', text: '', style: { backgroundColor: 'rgba(0,0,0,0)' } })`
 *      生成一个完全透明的官方游戏圈热区，精确贴合在「游戏圈」云朵胶囊正上方！
 *   3. 仅在「首页且无任何弹窗」时 show()；打开弹窗或进关立刻 hide()，杜绝穿透误点与审核遮挡。
 */

declare const wx: any;

export interface RectPx {
  left: number;
  top: number;
  width: number;
  height: number;
}

let clubBtn: any = null;
let visible = false;

export function mountTransparentGameClubOver(rect: RectPx): void {
  if (typeof wx === 'undefined' || typeof wx.createGameClubButton !== 'function') {
    return; // H5 预览端由自定义按钮自己弹轻提示「请在微信小游戏内打开游戏圈」
  }
  try {
    if (clubBtn) {
      clubBtn.style.left = Math.round(rect.left);
      clubBtn.style.top = Math.round(rect.top);
      clubBtn.style.width = Math.round(rect.width);
      clubBtn.style.height = Math.round(rect.height);
      return;
    }
    clubBtn = wx.createGameClubButton({
      type: 'text',
      text: '',
      style: {
        left: Math.round(rect.left),
        top: Math.round(rect.top),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        backgroundColor: 'rgba(0, 0, 0, 0)',
        borderColor: 'rgba(0, 0, 0, 0)',
        borderWidth: 0,
        borderRadius: 20,
      },
    });
    clubBtn.hide();
    visible = false;
  } catch (err) {
    console.warn('[GameClubOverlay] create failed:', err);
  }
}

export function setGameClubOverlayVisible(show: boolean): void {
  if (!clubBtn || visible === show) return;
  try {
    if (show) clubBtn.show();
    else clubBtn.hide();
    visible = show;
  } catch {
    // ignore
  }
}

export function destroyGameClubOverlay(): void {
  if (!clubBtn) return;
  try {
    clubBtn.destroy();
  } catch {
    // ignore
  }
  clubBtn = null;
  visible = false;
}
