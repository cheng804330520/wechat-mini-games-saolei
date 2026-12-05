// Pure Canvas 2D vector icons (100% zero system Emoji -> zero tofu boxes / black circles on mobile)

export function drawCoinIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, r = 9) {
  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fillStyle = '#F59E0B'
  ctx.fill()
  ctx.beginPath()
  ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2)
  ctx.fillStyle = '#FFE02E'
  ctx.fill()
  ctx.fillStyle = '#B45309'
  ctx.font = `900 ${Math.round(r * 1.15)}px sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('¥', cx, cy + 0.5)
  ctx.restore()
}

export function drawBoltIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, s = 9) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.beginPath()
  ctx.moveTo(s * 0.15, -s)
  ctx.lineTo(-s * 0.65, s * 0.1)
  ctx.lineTo(0, s * 0.1)
  ctx.lineTo(-s * 0.2, s)
  ctx.lineTo(s * 0.65, -s * 0.1)
  ctx.lineTo(0, -s * 0.1)
  ctx.closePath()
  ctx.fillStyle = '#FF9500'
  ctx.fill()
  ctx.strokeStyle = '#C24D00'
  ctx.lineWidth = 1.2
  ctx.stroke()
  ctx.restore()
}

export function drawHeartIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, s = 8, filled = true) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.beginPath()
  ctx.moveTo(0, s * 0.85)
  ctx.bezierCurveTo(-s * 1.35, s * 0.1, -s * 1.1, -s * 0.95, 0, -s * 0.3)
  ctx.bezierCurveTo(s * 1.1, -s * 0.95, s * 1.35, s * 0.1, 0, s * 0.85)
  ctx.closePath()
  ctx.fillStyle = filled ? '#F43F5E' : '#E2E8F0'
  ctx.fill()
  if (filled) {
    ctx.fillStyle = 'rgba(255,255,255,0.45)'
    ctx.beginPath()
    ctx.arc(-s * 0.35, -s * 0.25, s * 0.18, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

export function drawGearIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, r = 8, color = '#475569') {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.fillStyle = color
  for (let i = 0; i < 8; i++) {
    ctx.save()
    ctx.rotate((Math.PI * 2 * i) / 8)
    ctx.fillRect(-2, -r, 4, r * 2)
    ctx.restore()
  }
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2)
  ctx.fillStyle = '#FFFFFF'
  ctx.fill()
  ctx.restore()
}

export function drawBackArrow(ctx: CanvasRenderingContext2D, cx: number, cy: number, s = 7, color = '#334155') {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.strokeStyle = color
  ctx.lineWidth = 2.6
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(s * 0.35, -s * 0.75)
  ctx.lineTo(-s * 0.45, 0)
  ctx.lineTo(s * 0.35, s * 0.75)
  ctx.stroke()
  ctx.restore()
}

export function drawUndoIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, s = 8, color = '#334155') {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.strokeStyle = color
  ctx.lineWidth = 2.2
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.arc(1, 2, s * 0.65, -Math.PI * 0.85, Math.PI * 0.45)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(-s * 0.75, -s * 0.2)
  ctx.lineTo(-s * 0.35, -s * 0.7)
  ctx.lineTo(-s * 0.15, -s * 0.05)
  ctx.stroke()
  ctx.restore()
}

export function drawBulbIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, s = 8) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.beginPath()
  ctx.arc(0, -s * 0.2, s * 0.65, 0, Math.PI * 2)
  ctx.fillStyle = '#FACC15'
  ctx.fill()
  ctx.strokeStyle = '#B45309'
  ctx.lineWidth = 1.4
  ctx.stroke()
  ctx.fillStyle = '#94A3B8'
  ctx.fillRect(-s * 0.32, s * 0.42, s * 0.64, s * 0.35)
  ctx.restore()
}

export function drawBookIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, s = 8, color = '#0284C7') {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.fillStyle = color
  ctx.fillRect(-s * 0.75, -s * 0.65, s * 1.5, s * 1.3)
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(-s * 0.55, -s * 0.45, s * 0.45, s * 0.9)
  ctx.fillRect(s * 0.1, -s * 0.45, s * 0.45, s * 0.9)
  ctx.restore()
}

export function drawPaletteIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, r = 10) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.fillStyle = '#FFFFFF'
  ctx.fill()
  const dots: [number, number, string][] = [
    [-4, -3, '#52D938'],
    [3, -4, '#FFE02E'],
    [4, 2, '#2EB8FF'],
    [-3, 4, '#F43F8E']
  ]
  dots.forEach(([x, y, c]) => {
    ctx.beginPath()
    ctx.arc(x, y, 2.5, 0, Math.PI * 2)
    ctx.fillStyle = c
    ctx.fill()
  })
  ctx.restore()
}

export function drawGiftIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, s = 9) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(-s * 0.8, -s * 0.35, s * 1.6, s * 1.15)
  ctx.fillStyle = '#FF5D8F'
  ctx.fillRect(-s * 0.18, -s * 0.35, s * 0.36, s * 1.15)
  ctx.fillRect(-s * 0.85, -s * 0.55, s * 1.7, s * 0.32)
  ctx.restore()
}

export function drawCalendarIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, s = 9) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(-s * 0.8, -s * 0.65, s * 1.6, s * 1.4)
  ctx.fillStyle = '#7E22CE'
  ctx.fillRect(-s * 0.8, -s * 0.65, s * 1.6, s * 0.42)
  ctx.fillStyle = '#7E22CE'
  ctx.font = 'bold 9px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('7', 0, s * 0.25)
  ctx.restore()
}

export function drawCloseIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, s = 7, color = '#64748B') {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.strokeStyle = color
  ctx.lineWidth = 2.4
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-s, -s)
  ctx.lineTo(s, s)
  ctx.moveTo(s, -s)
  ctx.lineTo(-s, s)
  ctx.stroke()
  ctx.restore()
}

export function drawVolumeIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, s = 8, muted = false) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.fillStyle = muted ? '#94A3B8' : '#2FA618'
  ctx.beginPath()
  ctx.moveTo(-s * 0.75, -s * 0.35)
  ctx.lineTo(-s * 0.25, -s * 0.35)
  ctx.lineTo(s * 0.25, -s * 0.75)
  ctx.lineTo(s * 0.25, s * 0.75)
  ctx.lineTo(-s * 0.25, s * 0.35)
  ctx.lineTo(-s * 0.75, s * 0.35)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = muted ? '#EF4444' : '#2FA618'
  ctx.lineWidth = 1.8
  ctx.lineCap = 'round'
  if (muted) {
    ctx.beginPath()
    ctx.moveTo(s * 0.4, -s * 0.35)
    ctx.lineTo(s * 0.9, s * 0.35)
    ctx.moveTo(s * 0.9, -s * 0.35)
    ctx.lineTo(s * 0.4, s * 0.35)
    ctx.stroke()
  } else {
    ctx.beginPath()
    ctx.arc(s * 0.35, 0, s * 0.38, -0.7, 0.7)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(s * 0.35, 0, s * 0.68, -0.75, 0.75)
    ctx.stroke()
  }
  ctx.restore()
}

export function drawPauseIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, s = 7, color = '#334155') {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.fillStyle = color
  ctx.fillRect(-s * 0.55, -s * 0.7, s * 0.36, s * 1.4)
  ctx.fillRect(s * 0.19, -s * 0.7, s * 0.36, s * 1.4)
  ctx.restore()
}
