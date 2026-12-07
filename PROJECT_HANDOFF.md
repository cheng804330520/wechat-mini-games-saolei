# 《猫猫藏哪啦》项目交接文档（v1.0.9 封版状态）

- **项目名称**：猫猫藏哪啦（WeChat Mini Game + H5 统一纯 TypeScript + Canvas 2D 架构）
- **微信小游戏 AppID**：`wx572b5f2fce43f184`
- **H5 线上预览（GitHub Pages `main:/docs`）**：`https://cheng804330520.github.io/wechat-mini-games-saolei/`
- **封版基线 Commit**：`cec5f35`

---

## 一、双端目录结构与构建输出

### 1. 源码目录（双端共用 100% 逻辑与渲染）
- `src/entry-h5.ts` / `src/entry-wx.ts`：H5 与微信小游戏双端入口
- `src/canvas/`：
  - `app.ts`：主渲染循环、首页/局内/弹窗/聚光灯引导/FTUE 强引导总控
  - `assets.ts`：图片、48 宠缩略图、20 帧精灵表、10 色果冻块、4 姿态舞台图预加载与分包按需加载
  - `audioManager.ts` / `crispAudioAndHaptics.ts`：BGM 淡入淡出与 6dB 闪避、清脆泡泡音效、滑动升调与 35ms 节流真机震动
  - `playerState.ts`：本地存档、半局断点续玩（含 `levelsVersion: '3.0.0'` 校验）、签到/首胜/宝箱/连胜结算
- `src/core/`：纯逻辑与商业化/合规核心模块（见第二节）
- `src/data/`：
  - `levels_1000.json`：v3.0.0 1,000 关题库（258 KB，最高 8×8，前 300 关 0 盲猜）
  - `skinsCatalog48.ts` / `Sprite20Player.ts`：48 只萌宠（8 系列 × 6 只）20 帧 12 FPS 精灵播放器
- `src/static/`：静态资源源目录（`audio/`、`assets/ui/`、`assets/tiles/`、`assets/stage/`、`assets/thumbs/`、`assets/main_pkg/`、`subpackages/skins/`、`subpackages/skins2/`）

### 2. 构建命令与产物路径
- **H5 构建**：`npm.cmd run build:h5` → 输出 `dist/h5/`，同步至 `docs/` 推送 GitHub Pages
- **微信小游戏构建**：`npm.cmd run build:wx`（`scripts/build-wx.mjs`）→ 输出 `dist/猫猫藏哪啦/`（可直接用微信开发者工具导入上传）
- **交付与发布工作流**：以后每次完成修改和双端构建后，都自动 `git commit` + `git push` 推送至 `main` 分支（触发 GitHub Pages 更新），并在回复末尾附上带 `?v=<短commit号>` 的最新 H5 预览链接：`https://cheng804330520.github.io/wechat-mini-games-saolei/?v=<短commit号>`
- **微信小游戏主包与分包现状**：
  - **主包**（`dist/猫猫藏哪啦/`，不含 `subpackages/`）：**3.91 MB**（< 4 MB 上限），含 `game.js`、`game.json`、`project.config.json`、`static/audio/`、`assets/ui/`（含 3 张 5:4 分享封面）、`assets/tiles/`、`assets/stage/`（橘猫 4 姿态）、`assets/thumbs/`（48 张）、`assets/main_pkg/`（4 只初始宠 20 帧）与子集字体
  - **分包 1 `skins`**（`dist/猫猫藏哪啦/subpackages/skins/`）：**1.58 MB**（< 2 MB），20 只 Wave 1 宠物 20 帧 WebP
  - **分包 2 `skins2`**（`dist/猫猫藏哪啦/subpackages/skins2/`）：**1.73 MB**（< 2 MB），24 只 Wave 2 宠物 20 帧 WebP

---

## 二、核心生效模块清单

| 模块路径 | 当前生效职责与关键参数 |
| :--- | :--- |
| `src/data/levels_1000.json`<br>`src/core/levelLoader.ts` | v3.0.0 共 1,000 关（`TOTAL_LEVELS = 1000`），T2→T5 平滑分级，前 300 关 0 盲猜，最高 8×8；超 1,000 关循环大师关；`SavedRun` 校验 `levelsVersion === '3.0.0'` |
| `src/core/smartLogicHint.ts` | 底部左侧「💡 思路」实时逻辑推导引擎；调用时动态传入 `JELLY_TILES_10.map(t => t.name)` 确保 1,000 关色名 100% 准确；触发深色聚光灯 + 白气泡（防标点行首换行）+ 明黄「⚡ 快速应用」 |
| `src/core/propEconomyManager.ts` | 双道具经济：`💡 思路` 与 `🔍 查找` 槽位硬上限均为 `2/2`（`grantPropsWithCap` 超 2 溢出）；Lv3/Lv5 首次解锁各送 1 次并触发硬性聚光灯 FTUE 强引导用掉；归 `0/2` 后看广告不限次数（微信未配广告位时走 `30币 / 50币` 兜底）；全站 7 日签到 / 5 关宝箱（单思路双查找）/ 3 连胜（+20币+1思路）/ 每日首胜（+60币+1查找）/ 添加桌面（+500币+1思路+1查找）穿插投放 |
| `src/core/progressiveUnlock.ts` | Lv 1–50 渐进解锁：Lv3 思路、Lv5 查找、Lv7 应援舞台、Lv10 自动清格（首赠 1 局）、Lv12 色盲纹路、Lv15/20/30/50 后续玩法；老玩家自动静默解锁 |
| `src/core/staminaOverhaul.ts` | 体力上限 `30`（每 5 分钟回 +2 点）；开局扣 2 体力，**通关胜利全额返还 +2 体力**；补体力弹窗未配广告位时展示「每日免费领 +10（3次/日）」+「30币换+10」，配广告位后切「看视频领 +12」 |
| `src/core/autoMarkPrivilege.ts` | 「⚡ 自动清格」商业化特权：默认关闭（保住推理难度）；每日免费试用 1 局；未配广告位 50 币开 3 局，配广告位看视频领 3 局；仅通关扣 1 局 |
| `src/core/cinematicJuiceFxEngine.ts` | 850–1050ms 慢放 2 套特效（`🌈 彩虹冲击波` 默认 / `🍬 果冻大爆破`，已移除闪电链）+ 55ms 多米诺白边闪光 + `interpolateSwipeCells` 防快划漏格 |
| `src/core/petAliveAnimator.ts` | 全 48 宠棋盘 `computeBoardTilePetTransform`（蹦出 + 歪头呼吸 + 随机小跳冒心）+ `AliveTopPetStage`（84px 舞台，橘猫 4 张全身 WebP 姿态自动切换，其余 47 宠同款 Q 弹变形与情绪贴纸） |
| `src/core/wxShareSetup.ts` | 启动调用 `initWeChatShareMenu` 点亮右上角「···」转发与朋友圈；3 张 5:4 封面 `assets/ui/share_cover_1~3.jpg` 随机轮播；通关「分享好友」调用 `shareVictoryToFriend`（纯分享不绑奖励） |
| `src/core/wxShortcutReward.ts` | 启动调用 `initShortcutRewardListener` 监听冷启动 + `wx.onShow`（5 场景值）+ `wx.checkIsAddedToMyMiniProgram`，打开弹窗再实时兜底；达标领 `+500币 +1思路 +1查找` |
| `src/core/victorySettlementGuard.ts` | 通关防卡死保护器：独立 `try/catch` 隔离副作用 + `1500ms` 看门狗兜底 + `600ms` 后点屏即弹胜利窗 |
| `src/core/gameClubCloudOverlay.ts` | 首页左侧第 3 位纯白 3D 云朵胶囊「游戏圈」（左右 3:3 对称），微信端叠加透明原生热区，仅首页无弹窗无启动页时 `show()` |
| `src/core/devSecretMenu.ts` | 首页「游戏设置」标题 2.5 秒连点 7 次呼出隐藏调试面板（满体力 / +1000币 / 1–1000 任意跳关 / 重置存档），普通玩家不可见 |

---

## 三、微信小游戏提审合规与视觉红线

1. **零假广告红线**（`src/core/wxAdComplianceWrapper.ts`）：微信端当 `REWARDED_AD_UNIT_ID === ''` 时，`isRewardedAdAvailable()` 返回 `false`，**自动隐藏全部「看视频」按钮**，严禁出现模拟广告弹窗；开通流量主后仅需填入真实 `adUnitId` 即可全站自动恢复。
2. **零未申报隐私 API & 零敏感词**：微信端不调用 `getUserInfo` / `getUserProfile` / `getLocation` / `setClipboardData`；分享不绑定任何奖励；文案无「白嫖/提现/红包」等敏感词。
3. **官方浮标与适龄提示避让**：首页顶部右留 `>= 154px`、局内顶栏第一行右留 `>= 204px`（避开微信胶囊与展开态「🎮+ 更多游戏」）；移除自绘 8+ 标识，交由微信后台官方启动页统一展示；自建启动页保留 32 字《健康游戏忠告》。
4. **棋盘视觉与包体底线**：最高 **8×8**、**禁止绘制深灰分区折线边框**（保持干净圆润 3D 果冻块）；微信主包严格 `< 4 MB`，`skins` / `skins2` 分包均 `< 2 MB`。

---

## 四、每次提交前必检 6 条工程红线

1. **【零 Emoji 缺字】**：全仓 Canvas `fillText` 严禁依赖高危 Unicode Emoji；核心图标统一走 `drawUiIcon(...)`，粒子/爱心/皇冠走 `drawVectorSpark(...)`，文案前缀装饰 Emoji 一律清理。
2. **【零原生 `ctx.roundRect`】**：严禁直接调用原生 `ctx.roundRect(`，统一使用手写 `quadraticCurveTo` 圆角工具函数，兼容低版本微信基础库。
3. **【零前导斜杠路径】**：全仓资源路径严禁出现 `'/assets/`、`'/subpackages/` 等前导 `/`，一律使用相对路径，确保微信 iOS 真机零 404。
4. **【音频防泄漏】**：严禁每次播放重复创建 `wx.createInnerAudioContext()`；统一走 `organicSfxPlayer`（轮询池）与 `dualBgmPlayer`（含 `wx.onHide` / `wx.onShow` / `wx.onAudioInterruptionEnd` 自动恢复）。
5. **【安全区与防溢出】**：底部道具栏在全面屏底部 `safeArea` 下不贴底；关键长文案带 `maxWidth` 防超出胶囊；隐藏按钮必须同步禁用点击热区。
6. **【存档向后兼容 & 零报错】**：存档读取必须带 `try/catch` 与全字段默认值合并；提交前必须跑 `npx tsc --noEmit` 零报错、双端构建通过且微信主包 `< 4 MB`。
