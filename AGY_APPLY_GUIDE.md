# 《猫猫藏哪啦》v1.5.0 方案 A 零自由发挥补丁包执行手册（致 agy）

> 基线版本：`v1.5.0`（`commit f6d2e17`）
> **铁律**：严禁自由发挥、严禁改动题库/48宠/流量主广告位/5条场景分析埋点/每日挑战核心逻辑。

---

## 微信小游戏 5 条硬红线（构建前逐条自检）
1. 微信主包严格 `< 4.00 MB`；
2. 严禁使用原生 `ctx.roundRect()`（统一用 `quadraticCurveTo` 手写圆角）；
3. 严禁在 Canvas `fillText` 中使用高危 Emoji（分享角标使用本包纯矢量函数绘制）；
4. 严禁出现前导 `/` 相对路径（一律 `assets/...`、`subpackages/...`）；
5. 广告位保持不变：激励视频 `adunit-7f7ff56d8e700b55`，插屏 `adunit-afc9ea0912f5abf8`。

---

## 执行步骤（严格按序 1 → 4）

### 步骤 1：复制标准件到项目目录
将本包内以下 2 个文件原样复制到项目 `src/modules/` 目录：
- `src/modules/hintDoubleTapHelper.ts`
- `src/modules/toolbarDynamicV150.ts`

### 步骤 2：接入「思路高亮格支持双击放猫」
1. 在局内棋盘触摸/点击事件处理处引入 `HintDoubleTapHelper`（来自 `src/modules/hintDoubleTapHelper.ts`）。
2. 当「思路」提示层处于激活状态且存在高亮目标格（如“只剩 1 个空位，萌宠一定藏在这里”的紫色高亮格）时：
   - 保留底部「快速应用」按钮原有点击逻辑不变；
   - 同时放行对高亮目标格的点击事件，调用 `hintDoubleTap.onCellTap(row, col, highlightedTargetCells)`；
   - 若返回 `true`（双击命中高亮格），直接触发与「快速应用」完全相同的回调（放猫/执行提示并关闭思路提示层）。

### 步骤 3：接入底栏「纹路 · 思路 · 查找 · 助力」4 变 3 动态布局
1. 在局内底部工具栏绘制与点击检测处，**统一改用** `computeDynamicToolbarLayout()`（绘制与点击碰撞共用同一份 `rects`，确保 `safeArea` 绝对对齐）。
2. 按钮顺序严格固定（左 → 右）：
   - 当 `isAssistAvailableToday(currentLevel, isDailyChallenge)` 为 `true`（主线 `>= 10` 关、非每日挑战、当日尚未使用）时：显示 **4 格** **`纹路` → `思路` → `查找` → `助力`**。
   - 否则（前 9 关 / 每日挑战 / 今日已用过助力）：自动收拢为 **3 格居中** **`纹路` → `思路` → `查找`**（每日挑战中「查找」仍显示「挑战禁用」保持不变）。
3. 「助力」按钮视觉：
   - 按钮文字仅写 **`助力`**，**严禁**出现“分享到群免费领”“邀请好友点击”等任何诱导文案；
   - 右上角调用 `drawShareBadgeIcon(ctx, cx, cy, r)` 绘制纯矢量分享角标（零 Emoji、零新增图片）；
   - **不需要**做任何新手引导或强弹窗提示。
4. 「助力」点击逻辑：
   - 调用 `triggerAssistShare({ shareImageUrl, onSuccess })`；
   - 在 `onSuccess` 回调中，直接复用现有「查找」的放猫逻辑（帮玩家在棋盘上找出并放置 1 只正确萌宠），无需二次弹窗。
   - 执行完毕后，因 `markAssistUsedToday()` 已写入当日日期，底栏会自动重排收拢为 3 格（当日剩余所有关卡均为 3 格，次日自动恢复）。

### 步骤 4：构建、自检并推送
1. 执行构建，确认微信主包 `< 4.00 MB`，Console 零报错；
2. 抽检：
   - 第 3 关：底栏为 3 格（`纹路 · 思路 · 查找`），点「思路」后双击高亮目标格可直接放猫并关闭提示层；
   - 第 10 关：底栏为 4 格（`纹路 · 思路 · 查找 · 助力`），点「助力」触发找猫后，底栏立刻变为 3 格，进第 11 关仍为 3 格；
   - 每日挑战：底栏为 3 格，无「助力」。
3. 提交并推送 GitHub：
   ```bash
   git add . && git commit -m "feat(v1.5.0): hint target double-tap & 4-to-3 dynamic toolbar with daily assist" && git push
   ```
4. 回复汇报：修改文件列表、最新主包体积（MB）及 `?v=<commit_hash>` 预览链接。
