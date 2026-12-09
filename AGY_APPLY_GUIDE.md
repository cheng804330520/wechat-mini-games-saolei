# 《猫猫藏哪啦》v1.5.0 零自由发挥 Drop-In 补丁执行指南（致 agy）

> 基线版本：`v1.4.3`（`commit 882856f`）
> **铁律**：本包内所有脚本与 `.ts` 模块均为标准件，严禁自由发挥、严禁改写算法或文案、严禁回退已稳定模块（48宠动效/语录、里程碑引擎、5条场景分析埋点、流量主广告位）。

---

## 微信小游戏 5 条硬红线（构建前必检）
1. 微信主包 `< 4.00 MB`；
2. 严禁使用原生 `ctx.roundRect()`（统一用 `quadraticCurveTo` 手写圆角）；
3. 严禁在 Canvas `fillText` 中使用高危 Emoji；
4. 严禁出现前导 `/` 相对路径（一律 `assets/...`、`subpackages/...`）；
5. 广告位保持不变：激励视频 `adunit-7f7ff56d8e700b55`，插屏 `adunit-afc9ea0912f5abf8`。

---

## 执行步骤（严格按序 1 → 5）

### 步骤 1（P0）：排查并统一底部工具栏 `safeArea` 热区与绘制坐标
1. 复制 `src/modules/toolbarSafeAreaCheck.ts` 到项目 `src/modules/`。
2. 定位局内棋盘底部工具栏（「思路」「查找」「纹路」等按钮）的**绘制代码**与**触摸点击检测代码**。
3. 核查两者是否共用同一个 `safeAreaBottom` 偏移量：
   - 若发现绘制层补偿了 `safeArea` 而点击检测层未同步（或 H5 预览与微信端回退高度不一致），**直接改为统一调用 `computeBottomToolbarLayout()` 返回的 `rects`**，确保绘制坐标与点击热区 100% 重合。
   - 若原本已完全一致，在交付汇报中注明“已核查代码，绘制与点击共用同一 `y` 坐标变量，无错位”。

### 步骤 2（P1）：压缩 `logo_maomao.png` 至 `< 100 KB`
1. 在项目根目录执行：
   ```bash
   python3 scripts/compress_logo.py
   ```
2. 确认终端输出压缩后体积 `< 100 KB`，且原文件名与路径保持不变。

### 步骤 3（P1）：1000 关题库「锯齿波浪」纯数据重排（`v3.1.0`）
1. 在项目根目录执行：
   ```bash
   python3 scripts/reflow_levels_sawtooth_v310.py
   ```
2. 脚本会自动备份原题库为 `src/data/levels_1000.v3.0.0.bak.json`，并原地更新 `src/data/levels_1000.json`（`version: "3.1.0"`，全部 `mechanic: null`，保证 1000/1000 唯一解，按 3 关爬坡 + 1 关放松的锯齿波浪重排并修正难度标签）。
3. **老存档无损迁移**：在存档加载处将 `levelsVersion` 升级校验改为 `3.1.0`。若检测到老版本存档，**仅保留 `clearedCount`（已通关关数）、金币、体力、已解锁宠物与图鉴、签到记录**，不按旧关号内容强校验，确保老玩家无缝衔接不丢档。

### 步骤 4（P1）：接入每日挑战 v1.5.0（限时 60s + 双倍领取 + 已挑战/已签到 + 拟真动态榜单）
1. 复制 `src/modules/dailyChallengeV150.ts` 到项目 `src/modules/`。
2. **限时与续命（仅限每日挑战，主线不计时）**：
   - 进每日挑战即启动 `DAILY_CHALLENGE_CONFIG.TIME_LIMIT_SEC`（60 秒）倒计时；剩余 ≤15 秒计时器文字变红脉冲。
   - 倒计时归零弹出超时弹窗（**不扣体力**）：主按钮「看视频 +30 秒继续」（拉起 `adunit-7f7ff56d8e700b55`，看完保留棋盘进度 `+30s` 继续），次按钮「重新挑战」「回主页」。
3. **奖励与每日一次**：
   - 每日挑战通关基础奖励：`+150 金币`；激励视频按钮改为「看视频双倍领取（+300 币）」（**严禁出现 10 倍奖励**）。
   - 领奖时调用 `recordDailyChallengeClear(clearSeconds)` 与 `claimDailyMilestoneIfEligible()`（3 天 +300 币 / 7 天送 SR 宠 / 15 天送 SSR 宠，已有返等额金币）。
4. **首页图标状态切换**：
   - 每日挑战图标：调用 `isDailyChallengeClearedToday()`，为 `true` 时文案/角标切为柔和绿标 **「已挑战」** 并消红点；再次点击直接弹出「今日战绩与全服榜单」弹窗（不再重复进关）。
   - 签到图标：当日签到完成后文案/角标切为 **「已签到」** 并消红点；点击仍可查看连续签到进度。
5. **全服同题拟真动态榜单**：
   - 在每日挑战结算页及首页「已挑战」弹窗中，调用 `buildDailyLeaderboardView(clearSeconds, clearTimestamp, dateKey)` 与 `drawDailyLeaderboardCard()` 渲染 5 人动态榜单（复用现有 48 宠头像，0 新增图片；每 40 分钟排名微降 1~3 名），底部保留「炫耀战绩」分享按钮。

### 步骤 5：构建、校验并推送
1. 执行构建，确认微信主包 `< 4.00 MB`。
2. `git add . && git commit -m "feat(v1.5.0): sawtooth level reflow, daily challenge 60s & leaderboard, logo compress, safeArea check" && git push`。
3. 回复中按以下 4 项逐条汇报：
   - ① 底部工具栏热区代码核查与修复结果；
   - ② `logo_maomao.png` 压缩前后体积（KB）及最新主包体积（MB）；
   - ③ `reflow_levels_sawtooth_v310.py` 输出的唯一解数量与尺寸切换次数；
   - ④ 每日挑战 60s 限时 / +30s 续命 / +150 双倍 / 已挑战与已签到状态 / 假榜单自检结果 + `?v=<commit_hash>` 预览链接。
