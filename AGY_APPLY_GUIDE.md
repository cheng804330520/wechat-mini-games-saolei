# 《猫猫藏哪啦》v1.5.0 每日挑战弹窗 UI 零发挥标准件执行手册（致 agy）

> **铁律**：严禁自由发挥、严禁改动任何游戏逻辑/题库/广告位/5条埋点；严格遵守零 `ctx.roundRect()`、零 Canvas Emoji、零前导 `/`、微信主包 `< 4.00 MB`。

## 执行步骤（严格按序 1 → 4）

### 步骤 1：一键替换结算页文案 `(+300 币)` → `(+300金币)`
在项目根目录运行：
```bash
python3 scripts/patch_daily_ui_text.py
```
并顺手在每日挑战结算弹窗中收紧白色卡片底部留白（底部按钮下沿距白卡底边保持 `20px`）。

### 步骤 2：合入每日挑战入口弹窗标准渲染件
1. 将 `src/modules/dailyChallengeUiPolish.ts` 复制到项目 `src/modules/` 目录。
2. 在项目渲染「每日挑战入口弹窗」处，**彻底删除原有的直角蓝色边框与旧两行纯文本绘制**，直接调用：
   ```ts
   const rects = drawDailyChallengeEntryModal(ctx, canvasWidth, canvasHeight);
   ```
3. 在触摸/点击事件中，直接用 `hitTestDailyEntryModal(touchX, touchY, rects)` 判断 `'start'`（开始挑战）或 `'close'`（关闭弹窗）。

### 步骤 3：自检 5 条红线
- 确认 `src/modules/dailyChallengeUiPolish.ts` 无 `ctx.roundRect()`、无 Emoji；
- 确认微信主包 `< 4.00 MB`。

### 步骤 4：构建、提交并返回预览链接
```bash
git add . && git commit -m "style(daily): polish daily challenge entry modal & 300金币 label" && git push
```
回复中汇报：修改的文件列表、最新主包体积（MB）及 `?v=<commit_hash>` 预览链接。
