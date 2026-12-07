/**
 * 猫猫藏哪啦 v1.3.3 — 微信小游戏流量主广告管理器（真机预加载 + 无参安全降级 + 错误码透出加固版）
 *
 * 根治“开发者工具能播、真机总提示广告正在赶来的路上”的 3 大真机隐患：
 * 1. 启动预加载（wechatAd.preload()）：进游戏即提前创建 RewardedVideoAd 完成首条广告拉取，玩家点按钮秒播、不再撞并发 load() 报错；
 * 2. show() 参数双保险兼容：优先尝试带场景归因 ad.show({ branchId, branchDim })，若客户端基础库不认参则自动降级无参 ad.show()；
 * 3. 真机兜底提示附带极简错误码（如 1004），真机不用开 vConsole 也能一眼判断是微信无填充还是广告位异常。
 */

import { AdSceneKey, branchAnalytics } from './branchAnalytics';

export const REWARDED_AD_UNIT_ID = 'adunit-7f7ff56d8e700b55';
export const INTERSTITIAL_AD_UNIT_ID = 'adunit-afc9ea0912f5abf8';

export interface RewardedAdCallbacks {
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
  private lastAdErrCode: number | string = '';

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

  /**
   * 务必在游戏启动初始化时调用一次：提前创建广告单例并静默预拉取第一条广告！
   */
  public preload(): void {
    try {
      this.ensureRewardedAd();
    } catch {}
  }

  private ensureRewardedAd(): any {
    if (this.rewardedAd) return this.rewardedAd;
    const wx = this.wxApi;
    if (!wx || typeof wx.createRewardedVideoAd !== 'function') return null;

    const ad = wx.createRewardedVideoAd({ adUnitId: REWARDED_AD_UNIT_ID });
    ad.onLoad(() => {
      this.lastAdErrCode = '';
    });
    ad.onError((err: any) => {
      this.lastAdErrCode = err?.errCode ?? '';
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

  private tryShowWithFallback(ad: any, showOpts: { branchId: string; branchDim: string }): Promise<void> {
    // 先试带场景归因参数；若部分真机基础库不认 show() 传参，自动降级为无参 ad.show()
    return ad.show(showOpts).catch((err1: any) => {
      if (err1?.errCode) this.lastAdErrCode = err1.errCode;
      return ad.show();
    });
  }

  public showRewarded(callbacks: RewardedAdCallbacks): void {
    if (this.isShowingRewarded) return;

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

    this.tryShowWithFallback(ad, showOpts).catch((err: any) => {
      if (err?.errCode) this.lastAdErrCode = err.errCode;
      // 拉取未就绪时重新 load 后再尝试无参/带参展示
      ad.load()
        .then(() => this.tryShowWithFallback(ad, showOpts))
        .catch((err2: any) => {
          const code = err2?.errCode ?? this.lastAdErrCode;
          const cb = this.activeCallbacks;
          this.activeCallbacks = null;
          this.isShowingRewarded = false;
          try {
            cb?.onResumeAudio?.();
          } catch {}
          const suffix = code ? `(${code})` : '';
          cb?.onFail?.(`广告正在赶来的路上，请稍后再试${suffix}`);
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
