/**
 * 《猫猫藏哪啦》微信激励视频审核安全封装（严禁提审版出现“模拟广告 1.5s”假弹窗！）
 * ----------------------------------------------------------------------------
 * 提审规则：
 *   - 在微信小游戏真机环境：
 *       * 若已开通流量主并填入真实 REWARDED_AD_UNIT_ID -> 调 wx.createRewardedVideoAd()
 *       * 若尚未开通流量主（REWARDED_AD_UNIT_ID 为空字符串）-> 隐藏广告按钮或改用每日免费次数，
 *         绝对禁止弹出「模拟激励广告播放中(1.5s)」假弹窗，否则提审必被驳回！
 *   - 仅在纯 H5 预览环境保留模拟演示，方便开发验收。
 */

declare const wx: any;

import { REWARDED_AD_UNIT_ID as ACTIVE_REWARDED_AD_UNIT_ID } from './wechatAdManager';

/** 已开通微信流量主，复用 wechatAdManager 正式广告位 ID */
export const REWARDED_AD_UNIT_ID = ACTIVE_REWARDED_AD_UNIT_ID;

export function isWeChatMiniGameEnv(): boolean {
  return typeof wx !== 'undefined' && typeof wx.getSystemInfoSync === 'function';
}

/** 当前环境是否允许展示「看视频广告」按钮 */
export function isRewardedAdAvailable(): boolean {
  if (isWeChatMiniGameEnv()) {
    return Boolean(REWARDED_AD_UNIT_ID) && typeof wx.createRewardedVideoAd === 'function';
  }
  return true; // H5 预览保留演示
}

let cachedAd: any = null;

export function showRewardedVideoAd(onRewarded: () => void, onCancelOrFail?: (msg: string) => void): void {
  if (!isWeChatMiniGameEnv()) {
    // H5 预览演示分支
    setTimeout(onRewarded, 1200);
    return;
  }

  if (!REWARDED_AD_UNIT_ID || typeof wx.createRewardedVideoAd !== 'function') {
    onCancelOrFail?.('广告暂未开放');
    return;
  }

  try {
    if (!cachedAd) {
      cachedAd = wx.createRewardedVideoAd({ adUnitId: REWARDED_AD_UNIT_ID });
    }
    const handleClose = (res: any) => {
      cachedAd.offClose(handleClose);
      if (res && res.isEnded) {
        onRewarded();
      } else {
        onCancelOrFail?.('需观看完整视频才能获得奖励');
      }
    };
    cachedAd.onClose(handleClose);
    cachedAd.show().catch(() => {
      cachedAd
        .load()
        .then(() => cachedAd.show())
        .catch(() => {
          cachedAd.offClose(handleClose);
          onCancelOrFail?.('暂无可用广告，请稍后再试');
        });
    });
  } catch {
    onCancelOrFail?.('广告加载失败，请稍后再试');
  }
}
