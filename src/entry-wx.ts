// WeChat Mini Game entry with roundRect polyfill and visible on-canvas error fallback
import { createWechatPlatform } from './canvas/platform'
import { MaomaoCanvasApp } from './canvas/app'

function installRoundRectPolyfill() {
  try {
    const proto = (globalThis as any).CanvasRenderingContext2D?.prototype
    if (proto && typeof proto.roundRect !== 'function') {
      proto.roundRect = function (x: number, y: number, w: number, h: number, r: number | number[]) {
        const rad = Math.min(Array.isArray(r) ? r[0] : r || 0, w / 2, h / 2)
        this.beginPath()
        this.moveTo(x + rad, y)
        this.arcTo(x + w, y, x + w, y + h, rad)
        this.arcTo(x + w, y + h, x, y + h, rad)
        this.arcTo(x, y + h, x, y, rad)
        this.arcTo(x, y, x + w, y, rad)
        this.closePath()
      }
    }
  } catch {
    // ignore
  }
}

installRoundRectPolyfill()

const platform = createWechatPlatform()

function drawFatalError(err: unknown) {
  try {
    const ctx = platform.ctx
    ctx.fillStyle = '#B91C1C'
    ctx.fillRect(0, 0, platform.width, platform.height)
    ctx.fillStyle = '#FFFFFF'
    ctx.font = 'bold 16px sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText('RUNTIME ERROR:', 16, platform.safeTop + 30)
    const msg = String((err as any)?.stack || (err as any)?.message || err)
    ctx.font = '12px sans-serif'
    const lines = msg.match(/.{1,42}/g) || [msg]
    lines.slice(0, 20).forEach((line, i) => {
      ctx.fillText(line, 16, platform.safeTop + 56 + i * 18)
    })
  } catch {
    // ignore
  }
}

try {
  new MaomaoCanvasApp(platform)
} catch (err) {
  drawFatalError(err)
}
