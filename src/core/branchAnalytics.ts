/**
 * 猫猫藏哪啦 v1.2.4 — 微信小游戏「场景分析」全量 5 分支埋点上报标准件
 *
 * 严格遵循微信官方要求：
 * - branchDim 必须为取值 [1, 100] 的整数字符串（否则微信不统计！）
 * - 5 个正式分支 ID（已与公众平台场景管理一一对齐）：
 *   1. 关卡通关：BCBgAAoXHx5d1MGkYurB_W （eventType 1=开局曝光, 2=通关成功；branchDim="1"~"100" 关卡号）
 *   2. 关卡失败：BCBgAAoXHx5d1MGkYurB_X （eventType 1=开局曝光, 2=耗尽爱心失败；branchDim="1"~"100" 关卡号）
 *   3. 分享转化：BCBgAAoXHx5d1MGkYurB_U （eventType 1=胜利弹窗曝光, 2=点击分享；shareAppMessage query 透传）
 *   4. 激励广告：BCBgAAoXHx5d1MGkYurB_R （eventType 1=按钮曝光, 2=点击观看；ad.show 透传，branchDim="1"~"6"）
 *   5. 留存功能：BCBgAAoXHx5d1MGkYurB_Q （eventType 1=入口/弹窗曝光, 2=功能完成；branchDim="1"~"6"）
 */

export const BRANCH_IDS = {
  LEVEL_WIN: 'BCBgAAoXHx5d1MGkYurB_W',
  LEVEL_FAIL: 'BCBgAAoXHx5d1MGkYurB_X',
  SHARE: 'BCBgAAoXHx5d1MGkYurB_U',
  AD_REWARD: 'BCBgAAoXHx5d1MGkYurB_R',
  RETENTION_FEATURE: 'BCBgAAoXHx5d1MGkYurB_Q',
} as const;

/**
 * 激励广告 6 大入口 -> branchDim（_R）
 *  1 = 自动清格特权（auto_clear）
 *  2 = 通关10倍领取（victory_10x）
 *  3 = 局内思路（hint）
 *  4 = 局内查找（find）
 *  5 = 补充体力（stamina）
 *  6 = 失败满血复活（revive）
 */
export type AdSceneKey = 'auto_clear' | 'victory_10x' | 'hint' | 'find' | 'stamina' | 'revive';

export const AD_SCENE_DIM: Record<AdSceneKey, string> = {
  auto_clear: '1',
  victory_10x: '2',
  hint: '3',
  find: '4',
  stamina: '5',
  revive: '6',
};

/**
 * 核心留存 6 大功能 -> branchDim（_Q）
 *  1 = 萌宠图鉴打开（曝光=进主页, 完成=点开皮肤）
 *  2 = 解锁购买新萌宠（曝光=打开皮肤, 完成=成功购买新萌宠）
 *  3 = 每日挑战（曝光=打开每日挑战, 完成=每日挑战通关）
 *  4 = 7日签到（曝光=打开签到弹窗, 完成=成功领取签到）
 *  5 = 添加桌面（曝光=打开添加桌面弹窗, 完成=从桌面回流领奖）
 *  6 = 新手教学（曝光=进入玩法教学, 完成=完整看完未点跳过）
 */
export type RetentionFeatureKey =
  | 'open_dex'
  | 'buy_pet'
  | 'daily_challenge'
  | 'checkin'
  | 'add_desktop'
  | 'tutorial';

export const FEATURE_DIM: Record<RetentionFeatureKey, string> = {
  open_dex: '1',
  buy_pet: '2',
  daily_challenge: '3',
  checkin: '4',
  add_desktop: '5',
  tutorial: '6',
};

function clampLevelDim(level: number): string {
  const n = Math.floor(Number(level) || 1);
  return String(Math.max(1, Math.min(100, n)));
}

function reportBranch(branchId: string, branchDim: string, eventType: 1 | 2): void {
  try {
    const wxApi = (globalThis as any).wx;
    if (wxApi && typeof wxApi.reportUserBehaviorBranchAnalytics === 'function') {
      wxApi.reportUserBehaviorBranchAnalytics({
        branchId,
        branchDim,
        eventType,
      });
    }
  } catch {}
}

export const branchAnalytics = {
  /** 主线关卡开局 */
  reportLevelStart(level: number): void {
    const dim = clampLevelDim(level);
    reportBranch(BRANCH_IDS.LEVEL_WIN, dim, 1);
    reportBranch(BRANCH_IDS.LEVEL_FAIL, dim, 1);
  },

  /** 主线关卡通关 */
  reportLevelWin(level: number): void {
    reportBranch(BRANCH_IDS.LEVEL_WIN, clampLevelDim(level), 2);
  },

  /** 主线关卡失败 */
  reportLevelFail(level: number): void {
    reportBranch(BRANCH_IDS.LEVEL_FAIL, clampLevelDim(level), 2);
  },

  /** 胜利弹窗曝光（分享按钮出现） */
  reportShareExpose(level: number): void {
    reportBranch(BRANCH_IDS.SHARE, clampLevelDim(level), 1);
  },

  /** 点击「分享好友」，返回需拼入 wx.shareAppMessage({ query }) 的参数串 */
  reportShareClickAndGetQuery(level: number): string {
    const dim = clampLevelDim(level);
    reportBranch(BRANCH_IDS.SHARE, dim, 2);
    return `wxgamebranchid=${BRANCH_IDS.SHARE}&wxgamebranchdim=${dim}`;
  },

  /** 激励广告按钮/弹窗曝光 */
  reportAdExpose(scene: AdSceneKey): void {
    reportBranch(BRANCH_IDS.AD_REWARD, AD_SCENE_DIM[scene], 1);
  },

  /** 玩家点击激励广告按钮 */
  reportAdClick(scene: AdSceneKey): void {
    reportBranch(BRANCH_IDS.AD_REWARD, AD_SCENE_DIM[scene], 2);
  },

  /** 生成传给 rewardedVideoAd.show(...) 的场景归因参数 */
  getAdShowOptions(scene: AdSceneKey): { branchId: string; branchDim: string } {
    return {
      branchId: BRANCH_IDS.AD_REWARD,
      branchDim: AD_SCENE_DIM[scene],
    };
  },

  /** 核心留存功能曝光（eventType = 1） */
  reportFeatureExpose(feature: RetentionFeatureKey): void {
    reportBranch(BRANCH_IDS.RETENTION_FEATURE, FEATURE_DIM[feature], 1);
  },

  /** 核心留存功能完成（eventType = 2） */
  reportFeatureComplete(feature: RetentionFeatureKey): void {
    reportBranch(BRANCH_IDS.RETENTION_FEATURE, FEATURE_DIM[feature], 2);
  },
};
