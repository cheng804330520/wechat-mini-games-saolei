# 《猫猫藏哪啦》项目交接文档（v1.4.1 封版锚点）

- **项目名称**：猫猫藏哪啦（WeChat Mini Game + H5 统一纯 TypeScript + Canvas 2D 架构）
- **微信小游戏 AppID**：`wx572b5f2fce43f184`
- **H5 线上预览（GitHub Pages `main:/docs`）**：`https://cheng804330520.github.io/wechat-mini-games-saolei/`
- **当前稳定基线**：**v1.4.1**（Commit `3d94506`，已全量验收通过）
- **包体与兼容状态**：微信主包 **2.96 MB**（严格 `< 4 MB`），`skins` 分包 **1.26 MB**、`skins2` 分包 **0.69 MB**（均 `< 2 MB`）；全部 48 宠 4 表情透明 PNG 与双场景 BGM / 8 拟音 SFX 均在 `subpackages/skins/` 与 `subpackages/skins2/`；全仓零原生 `ctx.roundRect()`、零 Canvas Emoji 缺字、零前导 `/` 资源路径。

---

## 一、双端目录结构与构建发布流程

### 1. 源码与静态资源
- `src/entry-h5.ts` / `src/entry-wx.ts`：H5 与微信小游戏双端入口
- `src/canvas/`：`app.ts`（总控渲染/交互/弹窗/FTUE）、`assets.ts`（图片与分包按需加载）、`audioManager.ts`（统一音频入口）、`playerState.ts`（本地存档 + 全量 `maomao_*` 重置）
- `src/core/`：纯逻辑、商业化、UI 标准件、动画、音效与埋点核心模块
- `src/data/`：`levels_1000.json`（v3.0.0 1,000 关纯逻辑题库）、`skinsCatalog48.ts`（48 只萌宠配置表）
- `src/static/`：
  - 主包：`audio/`（兜底）、`assets/ui/`（含 3 张 5:4 分享封面）、`assets/ui_icons/`（6+1 枚 3D 图标）、`assets/tiles/`、`assets/thumbs/`（48 张 `_open.png` 同步缩略图）、`assets/fonts/`
  - 分包 1 `subpackages/skins/`：`pets_4f/`（前 24 宠原生 3D 4 帧透明 PNG）+ `audio/`（`bgm_home.mp3`、`bgm_game.mp3` + 8 个原声拟音 SFX MP3）
  - 分包 2 `subpackages/skins2/`：`pets_4f/`（后 24 宠原生 3D 4 帧透明 PNG）

### 2. 构建与交付工作流（铁律）
- **类型检查**：`npx.cmd tsc --noEmit`（必须 0 报错）
- **H5 构建**：`npm.cmd run build:h5` → 输出 `dist/h5/`，同步至 `docs/` 推送 GitHub Pages
- **微信小游戏构建**：`npm.cmd run build:wx`（`scripts/build-wx.mjs`）→ 输出 `dist/猫猫藏哪啦/`（直接导入微信开发者工具上传提审）
- **自动发布规范**：每次完成修改和双端构建后，必须按顺序执行 `npx tsc --noEmit` → 双端构建 → 核验微信主包 `< 4 MB` → `git commit` + `git push` 推送至 `main` 分支，并在回复末尾附上带 `?v=<短commit号>` 的最新 H5 预览链接：`https://cheng804330520.github.io/wechat-mini-games-saolei/?v=<短commit号>`。

---

## 二、已实装核心模块清单（严禁回退或破坏）

1. **1,000 关纯逻辑题库 + 硬核每日挑战**（`src/data/levels_1000.json`、`src/core/levelLoader.ts`）：
   - 1,000 关平滑分级，最大 **8×8**、零深灰分区折线边框、前 300 关 0 盲猜；`SavedRun` 校验 `levelsVersion === '3.0.0'`。
   - **每日挑战**：按当日日期哈希在 `7×7～8×8` 纯逻辑题库中随机确定全服同题棋盘；硬核限道具——**禁用「自动清格」与「查找」**（显示「挑战禁用」），**仅保留「思路(广告)」救急**，开局弹窗明确注明。
2. **48 只原生 3D 4 表情萌宠**（`src/core/petRarity60fpsAnimator.ts`、`src/core/petVictoryQuotes.ts`、`src/data/skinsCatalog48.ts`）：
   - 全部 48 宠升级原生 3D 多表情透明 PNG，单帧 100% 不透明干净切帧 + 微 Q 弹缓冲（**零重影**）；
   - 按 `R / SR / SSR / SP` 四档稀有度差异化表现 + **全矢量粒子 `drawVectorSpark`**（零 Emoji）+ **SP 彻底无水平翻转**；
   - `panda`（国宝滚滚）已升级为 `SP`（3500 币），已更名并重做「加菲猫」（`scottish_fold`）、「元气小螃蟹」（`turtle`）、「粉嫩小水母」（`beluga`），保留原内部 `id` 兼容老存档；
   - 通关胜利弹窗弹出时锁定 1 句 48 宠专属短台词气泡（`drawVictoryPetSpeechBubble`），位于萌宠头顶不压横幅。
3. **萌宠全收集习惯引擎**（`src/core/petMilestoneAndCollection.ts`）：
   - 图鉴「全部」按 `sortPetsByRarity` 排齐（`R → SR → SSR → SP`）；
   - 固定 4 档里程碑送宠：**3 关奶牛猫 / 12 关哈士奇 / 35 关卡皮巴拉 / 100 关国宝滚滚**（已拥有自动折算金币）；
   - 冲刺终点感胜利进度条（`drawVictoryMilestoneBar`，领完 100 关自动切回 5 关宝箱循环）+「新萌宠报到！」高光弹窗（第 3 关顺势引导一键开启「百变混搭」）+ 分类顶部集邮进度条（集齐 `+500 金币`）。
4. **视听与全套高质感 UI 标准件**：
   - **双场景无缝切歌 BGM**（`src/core/dualBgmPlayer.ts`）：首页/图鉴播方案 B（动森风木吉他 `bgm_home.mp3`），进关卡/每日挑战 600ms 交叉淡入淡出切方案 A（原木卡林巴 `bgm_game.mp3`），含 `wx.onHide` / `wx.onShow` / `wx.onAudioInterruptionEnd` 自动恢复；
   - **8 个原声拟音 SFX**（`src/core/organicSfxPlayer.ts`）：轮询池零泄漏，保留降级兜底；
   - **6+1 枚 3D 核心图标**（`src/core/uiIconRegistry.ts`、`assets/ui_icons/ic_settings.png`）：`coin` / `energy` / `hint` / `find` / `streak` / `chest` / `settings`；
   - **全套 UI 渲染标准件**：放大 3D 齿轮与顶部 HUD（`topHudRenderer.ts`）、放大局内第二行状态栏（`inGameStatusBarRenderer.ts`）、双端滑动开关设置/暂停弹窗（`settingsModalRenderer.ts`）、自动清格特权弹窗（`autoClearModalRenderer.ts`）、3D 果冻主按钮（`homeCtaButtonRenderer.ts`）、全关卡磨砂规则条（`ruleBarRenderer.ts`）、局内飘字/连击/通关大字（`floatingTextSystem.ts`）、6 套治愈矢量底纹 + 实时预览窗（`homeThemeSystem.ts`）、圆润流光新手划动轨迹（`tutorialPathRenderer.ts`）；
   - **首屏与细节**：主界面前 2 关极简模式（隐藏左右 6 入口与游戏圈热区防误触，`currentLevel >= 3` 完整显示）、主界面与局内全局垂直居中、皮肤点进图鉴当日即消红点、第 3 关「思路」与第 5 关「查找」硬性聚光灯强引导、添加桌面严格双态按钮。
5. **流量主商业化与全量 5 分支埋点**：
   - **微信流量主**（`src/core/wechatAdManager.ts`、`src/core/wxAdComplianceWrapper.ts`）：激励视频 `adunit-7f7ff56d8e700b55`（启动 `wechatAd.preload()` 预拉取 + 带参 `ad.show` 失败自动降级无参 + 错误码透出 + 全量 6 大入口 + 严格 `isEnded` 校验 + 播放自动暂停/恢复 BGM）；插屏 `adunit-afc9ea0912f5abf8`（通关「下一关/回主页」转场调用，内置前 3 关保护 + 90s 冷却 + 3 关间隔 + 激励视频后 45s 保护）。
   - **微信场景分析全量 5 分支**（`src/core/branchAnalytics.ts`、`src/core/wxShareSetup.ts`）：`_W`（关卡通关）、`_X`（关卡失败）、`_U`（胜利弹窗分享曝光 + `query` 透传）、`_R`（激励广告 6 入口曝光与 `ad.show` 归因）、`_Q`（核心留存 6 功能：`open_dex` / `buy_pet` / `daily_challenge` / `checkin` / `add_desktop` / `tutorial`）。
6. **隐藏开发者调试菜单**（`src/core/devSecretMenu.ts`）：首页「游戏设置」标题 2.5 秒连点 7 次呼出（满体力 / +1000 币 / 1–1000 任意跳关 / 全量 `maomao_*` 重置存档 / **测试无限道具开关，内存态默认 `false`**，普通玩家与审核员完全不可见）。

---

## 三、每次提交前必检 6 条工程红线

1. **【零 Emoji 缺字】**：全仓 Canvas `fillText` 严禁依赖高危 Unicode Emoji；核心图标统一走 `drawUiIcon(...)`，粒子/爱心/皇冠走 `drawVectorSpark(...)`，文案前缀装饰 Emoji 一律清理。
2. **【零原生 `ctx.roundRect`】**：严禁直接调用原生 `ctx.roundRect(`，统一使用手写 `quadraticCurveTo` 圆角工具函数，兼容低版本微信基础库。
3. **【零前导斜杠路径】**：全仓资源路径严禁出现 `'/assets/`、`'/subpackages/` 等前导 `/`，一律使用相对路径，确保微信 iOS 真机零 404。
4. **【音频防泄漏】**：严禁每次播放重复创建 `wx.createInnerAudioContext()`；统一走 `organicSfxPlayer`（轮询池）与 `dualBgmPlayer`（含 `wx.onHide` / `wx.onShow` / `wx.onAudioInterruptionEnd` 自动恢复）。
5. **【安全区与防溢出】**：底部道具栏在全面屏底部 `safeArea` 下不贴底；关键长文案带 `maxWidth` 防超出胶囊；隐藏按钮必须同步禁用点击热区。
6. **【存档向后兼容 & 零报错】**：存档读取必须带 `try/catch` 与全字段默认值合并；提交前必须跑 `npx tsc --noEmit` 零报错、双端构建通过且微信主包 `< 4 MB`。
