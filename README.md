# 《猫猫藏哪啦》微信小程序 & H5 双端项目

基于 **Uni-app（Vue 3 + Vite + TypeScript + Pinia + SCSS）** 构建，一套代码同时输出微信小程序与纯静态 H5 试玩版，严格遵循微信小程序 8 大防返工红线（零内联 `<svg>`、零 DOM/WebAudio API、主包 `< 1MB`、101~500 关分包加载）。

## 快速启动与构建

```bash
# 安装依赖
npm install --legacy-peer-deps

# 重新生成 500 关严格唯一解波浪题库（主包 100 关 + 分包 400 关）
npm run gen:levels

# 重新生成 8 款 3D 萌宠三帧透明 PNG 与轻量 MP3 音频
npm run gen:assets

# 本地 H5 开发预览
npm run dev:h5

# 构建纯静态 H5（产物在 dist/build/h5）
npm run build:h5

# 构建微信小程序（产物在 dist/build/mp-weixin）
npm run build:mp-weixin
```

## 一键部署 Cloudflare Pages（获取永久 H5 试玩链接）

1. 将本仓库推送至 GitHub / GitLab。
2. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**。
3. 选择本仓库并填写构建配置：
   - **Framework preset**：`None`
   - **Build command**：`npm install --legacy-peer-deps && npm run build:h5`
   - **Build output directory**：`dist/build/h5`
   - **Environment variables**：`NODE_VERSION = 20`
4. 点击 **Save and Deploy**，等待约 1 分钟即可获得永久 `https://<project>.pages.dev` 在线试玩链接，后续每次 `git push` 自动更新。

## 微信小程序真机体验版部署

1. 执行 `npm run build:mp-weixin`。
2. 打开 **微信开发者工具** → 导入项目 → 选择 `dist/build/mp-weixin`，填入你的小程序 `AppID`。
3. 在 `src/platform/platformSdk.ts` 中将激励视频 `adUnitId` 替换为微信流量主后台申请的真实广告位 ID。
4. 点击「上传」后在微信公众平台设为「体验版」，即可生成长期有效的真机体验码。
