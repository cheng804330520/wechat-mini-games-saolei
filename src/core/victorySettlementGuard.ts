/**
 * 猫猫藏哪啦 v1.0.2 — 通关胜利结算防卡死保护器（彻底根治「太棒啦！」卡住不弹胜利弹窗）
 *
 * 解决真机第27关等关卡出现「剩余:0 + 显示太棒啦 + 存档已进28关，但胜利弹窗永远弹不出来」的问题：
 * 1. 所有副作用（存盘、提示5/5满溢折算、连胜体力、宝箱、音效、粒子）全部独立 try/catch，单个异常绝不中断弹窗；
 * 2. 1500ms 看门狗兜底：只要「太棒啦！」弹出 1.5 秒后胜利弹窗仍未打开，强制关闭「太棒啦！」并拉起胜利弹窗；
 * 3. 600ms 后点击「太棒啦！」任意位置也可立即跳过动画进入胜利弹窗，彻底杜绝死锁。
 */

export interface VictoryGuardHooks {
  /** 1. 存档与结算数据计算（加金币、推进关卡、连胜、提示5/5折算等） */
  onCommitProgress: () => void;
  /** 2. 播放「太棒啦！」横幅 / 撒花 / 胜利音效 */
  onShowGreatBanner: () => void;
  /** 3. 关闭「太棒啦！」横幅 */
  onHideGreatBanner: () => void;
  /** 4. 打开通关胜利弹窗 */
  onOpenVictoryModal: () => void;
  /** 5. 查询胜利弹窗当前是否已处于可见状态 */
  isVictoryModalVisible: () => boolean;
}

export class VictorySettlementGuard {
  private settledForLevel: number | null = null;
  private openTimer: ReturnType<typeof setTimeout> | null = null;
  private watchdogTimer: ReturnType<typeof setTimeout> | null = null;
  private bannerShownAt = 0;
  private modalOpened = false;

  /** 每次进入新关卡或退出对局时调用，清理旧定时器与状态锁 */
  public reset(): void {
    this.settledForLevel = null;
    this.modalOpened = false;
    this.bannerShownAt = 0;
    if (this.openTimer) {
      clearTimeout(this.openTimer);
      this.openTimer = null;
    }
    if (this.watchdogTimer) {
      clearTimeout(this.watchdogTimer);
      this.watchdogTimer = null;
    }
  }

  /**
   * 玩家找齐最后一只萌宠（剩余:0）时调用此入口
   * @param levelNumber 当前刚通关的关卡号（用于防重入）
   * @param hooks 各阶段回调
   * @param bannerDurationMs 「太棒啦！」展示时长，默认 850ms
   */
  public triggerVictory(
    levelNumber: number,
    hooks: VictoryGuardHooks,
    bannerDurationMs = 850
  ): void {
    if (this.settledForLevel === levelNumber) return;
    this.reset();
    this.settledForLevel = levelNumber;
    this.bannerShownAt = Date.now();

    // Step 1: 独立隔离存档与奖励计算，防止任何字段异常阻断后续弹窗
    try {
      hooks.onCommitProgress();
    } catch (err) {
      console.error('[VictoryGuard] onCommitProgress error:', err);
    }

    // Step 2: 独立隔离「太棒啦！」横幅与音效播放
    try {
      hooks.onShowGreatBanner();
    } catch (err) {
      console.error('[VictoryGuard] onShowGreatBanner error:', err);
    }

    const safeOpenModal = () => {
      if (this.modalOpened && hooks.isVictoryModalVisible()) return;
      this.modalOpened = true;
      try {
        hooks.onHideGreatBanner();
      } catch (err) {
        console.error('[VictoryGuard] onHideGreatBanner error:', err);
      }
      try {
        hooks.onOpenVictoryModal();
      } catch (err) {
        console.error('[VictoryGuard] onOpenVictoryModal error:', err);
      }
    };

    // Step 3: 正常延迟弹出胜利弹窗
    this.openTimer = setTimeout(safeOpenModal, bannerDurationMs);

    // Step 4: 1500ms 强制看门狗兜底（绝不卡死在「太棒啦！」）
    this.watchdogTimer = setTimeout(() => {
      if (!hooks.isVictoryModalVisible()) {
        console.warn('[VictoryGuard] Watchdog forced VictoryModal open for level', levelNumber);
        safeOpenModal();
      }
    }, Math.max(1500, bannerDurationMs + 650));
  }

  /**
   * 绑定到「太棒啦！」遮罩或棋盘点击事件：展示满 600ms 后轻点任意处即可立即弹出胜利弹窗
   */
  public onTapDuringGreatBanner(hooks: VictoryGuardHooks): void {
    if (this.settledForLevel === null || this.modalOpened) return;
    if (Date.now() - this.bannerShownAt < 600) return;
    if (this.openTimer) {
      clearTimeout(this.openTimer);
      this.openTimer = null;
    }
    this.modalOpened = true;
    try {
      hooks.onHideGreatBanner();
    } catch {}
    try {
      hooks.onOpenVictoryModal();
    } catch (err) {
      console.error('[VictoryGuard] tap-open error:', err);
    }
  }
}
