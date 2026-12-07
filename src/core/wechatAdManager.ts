/**
 * 猫猫藏哪啦 v1.2.4 — 微信小游戏流量主广告管理器（升级支持场景分析 branchId/branchDim 归因）
 *
 * 广告位配置：
 * - 激励视频：adunit-7f7ff56d8e700b55（自动透传 BCBgAAoXHx5d1MGkYurB_R + 入口编号 1~6）
 * - 插屏广告：adunit-afc9ea0912f5abf8
 */

import { AdSceneKey, branchAnalytics } from './branchAnalytics';

export const REWARDED_AD_UNIT_ID = 'adunit-7f7ff56d8e700b55';
export const INTERSTITIAL_AD_UNIT_ID = 'adunit-afc9ea0912f5abf8';

export interface RewardedAdCallbacks {
  /** 广告入口标识，用于微信场景分析精准统计各入口收益与完播率 */
  scene: AdSceneKey;
  onReward: () => void;
  onCancel?: () => void;
  onFail?: (msg: string) => void;
  onPauseAudio?: () => void;
  onResumeAudio?: () => void;
}

class WechatAdManager {
  private rewardedAd: any = null;
  private interstitialAd: any = null;
  private activeCallbacks: RewardedAdCallbacks | null = null;
  private isShowingRewarded = false;

  private bootTs = Date.now();
  private lastInterstitialTs = 0;
  private lastRewardedTs = 0;
  private clearsSinceInterstitial = 0;

  private get wxApi(): any {
    return typeof (globalThis as any).wx !== 'undefined' ? (globalThis as any).wx : null;
  }

  public isRewardedEnabled(): boolean {
    return Boolean(REWARDED_AD_UNIT_ID);
  }

  private ensureRewardedAd(): any {
    if (this.rewardedAd) return this.rewardedAd;
    const wx = this.wxApi;
    if (!wx || typeof wx.createRewardedVideoAd !== 'function') return null;

    const ad = wx.createRewardedVideoAd({ adUnitId: REWARDED_AD_UNIT_ID });
    ad.onError((err: any) => {
      console.warn('[AdManager] RewardedVideo error:', err);
    });
    ad.onClose((res: any) => {
      const cb = this.activeCallbacks;
      this.activeCallbacks = null;
      this.isShowingRewarded = false;
      this.lastRewardedTs = Date.now();

      try {
        cb?.onResumeAudio?.();
      } catch {}

      const ended = Boolean(res && res.isEnded);
      if (ended) {
        cb?.onReward?.();
      } else {
        cb?.onCancel?.();
      }
    });

    this.rewardedAd = ad;
    return ad;
  }

  public showRewarded(callbacks: RewardedAdCallbacks): void {
    if (this.isShowingRewarded) return;

    // 自动上报「点击激励广告」场景行为
    branchAnalytics.reportAdClick(callbacks.scene);

    const ad = this.ensureRewardedAd();
    if (!ad) {
      callbacks.onFail?.('请在微信小游戏内观看视频领取奖励');
      return;
    }

    this.isShowingRewarded = true;
    this.activeCallbacks = callbacks;
    try {
      callbacks.onPauseAudio?.();
    } catch {}

    const showOpts = branchAnalytics.getAdShowOptions(callbacks.scene);
    ad.show(showOpts).catch(() => {
      ad.load()
        .then(() => ad.show(showOpts))
        .catch(() => {
          const cb = this.activeCallbacks;
          this.activeCallbacks = null;
          this.isShowingRewarded = false;
          try {
            cb?.onResumeAudio?.();
          } catch {}
          cb?.onFail?.('广告正在赶来的路上，请稍后再试');
        });
    });
  }

  private ensureInterstitialAd(): any {
    if (this.interstitialAd) return this.interstitialAd;
    const wx = this.wxApi;
    if (!wx || typeof wx.createInterstitialAd !== 'function') return null;

    const ad = wx.createInterstitialAd({ adUnitId: INTERSTITIAL_AD_UNIT_ID });
    ad.onError((err: any) => {
      console.warn('[AdManager] Interstitial error:', err);
    });
    this.interstitialAd = ad;
    return ad;
  }

  public tryShowInterstitialOnTransition(currentLevel: number): void {
    this.clearsSinceInterstitial++;
    if (currentLevel < 4) return;
    const now = Date.now();
    if (now - this.bootTs < 35_000) return;
    if (now - this.lastRewardedTs < 45_000) return;
    if (now - this.lastInterstitialTs < 90_000) return;
    if (this.clearsSinceInterstitial < 3) return;

    const ad = this.ensureInterstitialAd();
    if (!ad) return;

    ad.show()
      .then(() => {
        this.lastInterstitialTs = Date.now();
        this.clearsSinceInterstitial = 0;
      })
      .catch(() => {});
  }
}

export const wechatAd = new WechatAdManager();
