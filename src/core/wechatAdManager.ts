/**
 * 猫猫藏哪啦 v1.2.3 — 微信小游戏流量主广告管理器（激励视频 + 合规插屏，零重复发奖标准件）
 *
 * 广告位配置：
 * - 激励视频：adunit-7f7ff56d8e700b55
 * - 插屏广告：adunit-afc9ea0912f5abf8
 *
 * 内置防踩坑与微信审核合规护栏：
 * 1. 单例 RewardedVideoAd + 单回调锁，彻底杜绝重复绑定 onClose 导致“看1次发多次奖励”；
 * 2. 严格校验 res.isEnded 才发奖；加载失败自动 load() 重试一次，仍失败绝不白给奖励；
 * 3. 看广告自动暂停 BGM，关闭广告自动恢复 BGM；
 * 4. 插屏广告内置新手保护（第 1~3 关不弹）、90 秒冷却、每 3 关最多 1 次、刚看完激励视频 45 秒内不弹，且报错静默放行绝不卡关。
 */

export const REWARDED_AD_UNIT_ID = 'adunit-7f7ff56d8e700b55';
export const INTERSTITIAL_AD_UNIT_ID = 'adunit-afc9ea0912f5abf8';

export interface RewardedAdCallbacks {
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

  // 插屏合规频控状态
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

  /**
   * 展示激励视频广告（严格校验完整观看 isEnded 才执行 onReward）
   */
  public showRewarded(callbacks: RewardedAdCallbacks): void {
    if (this.isShowingRewarded) return;

    const ad = this.ensureRewardedAd();
    if (!ad) {
      // H5 预览环境或低版本不支持：给出明确提示，绝不静默假发奖
      callbacks.onFail?.('请在微信小游戏内观看视频领取奖励');
      return;
    }

    this.isShowingRewarded = true;
    this.activeCallbacks = callbacks;
    try {
      callbacks.onPauseAudio?.();
    } catch {}

    ad.show().catch(() => {
      // 首次拉取未就绪时自动重试一次 load -> show
      ad.load()
        .then(() => ad.show())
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

  /**
   * 在自然转场节点（如通关点击「下一关」或「回主页」）尝试展示插屏广告
   * 自动满足微信合规红线：
   * - 新手前 3 关不弹（level < 4 不弹）
   * - 启动前 35 秒不弹
   * - 至少间隔 3 关 且 距上次插屏 >= 90 秒
   * - 距上次看完激励视频 >= 45 秒（不打扰刚看完激励视频的玩家）
   */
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
      .catch(() => {
        // 无填充或微信自身频控时静默放行，绝不影响玩家正常切关
      });
  }
}

export const wechatAd = new WechatAdManager();
