# 《猫猫藏哪啦》v1.5.0 最终发布前合入包执行手册（致 agy）

> 基线版本：`v1.5.0`（`commit 50a3e0a`）
> **铁律**：严禁自由发挥、严禁修改未提及的稳定模块；严格遵守零 `ctx.roundRect()`、零 Canvas Emoji、零前导 `/`、微信主包 `< 4.00 MB`。

---

## 执行步骤（严格按序 1 → 4）

### 步骤 1：一键替换最终版题库 `src/data/levels_1000.json`
- 直接用本包内的 `src/data/levels_1000.json` **原样覆盖** 项目中的 `src/data/levels_1000.json`。
- **严禁改动题库内任何字段、顺序或版本号**（已验证 1000/1000 唯一解、18-20 关解锁 8×8、36-50 关起投放中高难度、全库 3 爬坡 + 1 放松锯齿波浪、8 档标签稀缺度校准）。

### 步骤 2：修复每日挑战「顶部双倒计时重叠」Bug
1. 将本包内的 `src/modules/dailyChallengeFixesV150.ts` 复制到项目 `src/modules/`。
2. 定位顶部状态栏计时器胶囊绘制代码：
   - **彻底删除**每日挑战额外叠加绘制的第二个红色倒计时文本（截图中 `00:10` 右侧重叠了一个红色 `00:10`）；
   - 改为**只绘制一次**时间文本，统一调用 `getUnifiedTimerDisplay({ isDailyChallenge, elapsedSec, dailyRemainingSec })`，直接用其返回的 `text`、`textColor`、`pulseScale` 绘制在胶囊居中位置，确保任何时候都只显示 1 个计时数字。

### 步骤 3：每日挑战「思路 + 查找双禁用」且「工程模式可调试」
1. 在局内底部工具栏渲染与点击拦截处，调用 `getDailyToolAccess(isDailyChallenge, isDevModeEnabled)`（其中 `isDevModeEnabled` 为 7 连点「游戏设置」开启的隐藏开发者模式开关状态）：
   - **普通玩家进入每日挑战**：`思路` 与 `查找` **全部禁用**，底部按钮文字均显示 `挑战禁用`，隐藏右上角视频小图标，点击无效/轻提示；
   - **工程模式开启时进入每日挑战**：`思路` 与 `查找` **放行可用**（按钮显示 `思路(调试)`、`查找(调试)`），方便开发者调试测试；
   - **主线关卡**：保持原有逻辑完全不变。
2. 同步将 `src/modules/dailyChallengeUiPolish.ts` 中第 3 条规则文案更新为 `DAILY_ENTRY_RULE_TEXT`（`免费不扣体力 · 禁用思路、查找与自动清格`）。

### 步骤 4：构建、校验并推送
1. 执行构建，确认微信主包 `< 4.00 MB`，Console 零报错；
2. 抽检：
   - 每日挑战顶部计时器胶囊在 `>15s` 与 `<=15s` 均只显示 **1 个**时间数字（`<=15s` 仅变红脉冲，无重叠）；
   - 每日挑战默认状态下，底栏「思路」「查找」均显示「挑战禁用」且不可点；7 连点开启工程模式后，两者均可正常点击使用；
   - 主线第 18 关为 8×8、第 39 关起出现中高难度题、第 1000 关为传说。
3. 提交并推送 GitHub：
   ```bash
   git add . && git commit -m "fix(v1.5.0): final fast-track sawtooth levels, fix daily dual timer, disable daily hint with dev override" && git push
   ```
4. 回复汇报：修改文件列表、最新微信主包体积（MB）及 `?v=<commit_hash>` 预览链接。
