import { createH5Platform } from './canvas/platform'
import { MaomaoCanvasApp } from './canvas/app'

const platform = createH5Platform()
new MaomaoCanvasApp(platform)
