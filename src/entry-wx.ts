import { createWechatPlatform } from './canvas/platform'
import { MaomaoCanvasApp } from './canvas/app'

const platform = createWechatPlatform()
new MaomaoCanvasApp(platform)
