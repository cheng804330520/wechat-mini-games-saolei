/**
 * 猫猫藏哪啦 v1.0.5 — 隐藏开发者调试后门（普通玩家完全不可见，审核零风险）
 *
 * 触发方式：打开首页「游戏设置」弹窗后，2.5 秒内连续快速点击弹窗顶部标题「游戏设置」7 次，
 * 即可呼出仅限开发者测试用的调试菜单：
 * - ⚡ 一键回满体力 (30/30)
 * - 🪙 加 1000 金币
 * - 🚀 跳到任意关卡（快速测试第 27 关 / 第 350 关 10x10 Boss / 第 1000 关）
 * - 🔄 重置本地存档（不再暴露给普通玩家，仅保留在隐藏测试面板中）
 */

export class SecretTapDetector {
  private taps = 0;
  private firstTapTs = 0;
  private readonly requiredTaps: number;
  private readonly windowMs: number;

  constructor(requiredTaps = 7, windowMs = 2500) {
    this.requiredTaps = requiredTaps;
    this.windowMs = windowMs;
  }

  /** 绑定到「游戏设置」标题的 click / tap 事件；返回 true 时打开隐藏调试弹窗 */
  public onTap(): boolean {
    const now = Date.now();
    if (this.taps === 0 || now - this.firstTapTs > this.windowMs) {
      this.taps = 1;
      this.firstTapTs = now;
      return false;
    }
    this.taps += 1;
    if (this.taps >= this.requiredTaps) {
      this.taps = 0;
      this.firstTapTs = 0;
      return true;
    }
    return false;
  }
}
