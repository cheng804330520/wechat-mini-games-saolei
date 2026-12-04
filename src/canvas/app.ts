import { BG_THEMES, DOUBLE_TAP_MS, MAX_ENERGY, PET_SKINS, REGION_COLORS } from '@/core/config'
import { GameEngine } from '@/core/gameEngine'
import { getDailyLevel, getLevelById, getMainLevelSync } from '@/core/levelLoader'
import { TutorialEngine } from '@/core/tutorialEngine'
import type { LevelData } from '@/core/types'
import { AssetStore } from './assets'
import type { PlatformAdapter, PointerEventData } from './platform'
import { PlayerState } from './playerState'

interface HitRect {
  id: string
  x: number
  y: number
  w: number
  h: number
  onTap: () => void
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  color: string
  size: number
  text?: string
}

export class MaomaoCanvasApp {
  private p: PlatformAdapter
  private assets = new AssetStore()
  private player: PlayerState

  private scene: 'home' | 'game' = 'home'
  private modal: '' | 'skins' | 'guide' | 'win' | 'revive' | 'energy' = ''

  // Game state
  private isDaily = false
  private level: LevelData | null = null
  private engine: GameEngine | null = null
  private tutorial: TutorialEngine | null = null
  private levelStartTs = 0
  private elapsedSec = 0
  private hintCell: [number, number] | null = null
  private shakeCell = ''
  private shakeType: 'err' | 'warn' | '' = ''
  private shakeUntil = 0
  private winGlowStart = 0
  private claimed10x = false

  // Toast
  private toastText = ''
  private toastColor = ''
  private toastUntil = 0

  // Pet animation (blink / act)
  private nextBlinkTs = 0
  private blinkEndTs = 0
  private heroActUntil = 0
  private justRevealedKey = ''
  private justRevealedStart = 0
  private bgmStarted = false

  // Board layout & pointer gesture
  private boardRect = { x: 0, y: 0, size: 0, cellSize: 0, gap: 5 }
  private hoverCell: [number, number] | null = null
  private isDragging = false
  private dragMoved = false
  private dragStartCell: [number, number] | null = null
  private dragLastKey = ''
  private dragTargetX = true
  private dragSnapTaken = false
  private lastTapKey = ''
  private lastTapTs = 0

  private hitRects: HitRect[] = []
  private particles: Particle[] = []
  private now = 0

  constructor(platform: PlatformAdapter) {
    this.p = platform
    this.player = new PlayerState(platform)
    this.now = Date.now()
    this.scheduleNextBlink(this.now)
    this.bindInput()
    this.assets.preloadAll(platform)
    this.loop()
  }

  private scheduleNextBlink(now: number) {
    this.nextBlinkTs = now + 2200 + Math.random() * 2200
  }

  private showToast(text: string, color = '', ms = 2600) {
    this.toastText = text
    this.toastColor = color
    this.toastUntil = this.now + ms
  }

  private spawnBurst(x: number, y: number, count = 8, text?: string) {
    const colors = ['#FFD426', '#FF5D8F', '#62DF35', '#38BDF8', '#FF8A2B']
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4
      const spd = 1.6 + Math.random() * 2.8
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.2,
        life: 0,
        maxLife: 45 + Math.random() * 20,
        color: colors[i % colors.length],
        size: 5 + Math.random() * 4,
        text
      })
    }
  }

  private bindInput() {
    this.p.onPointerDown((pt) => this.handleDown(pt))
    this.p.onPointerMove((pt) => this.handleMove(pt))
    this.p.onPointerUp((pt) => this.handleUp(pt))
  }

  private pointToCell(pt: PointerEventData): [number, number] | null {
    if (!this.level || this.scene !== 'game' || this.modal) return null
    const { x, y, size } = this.boardRect
    if (pt.x < x || pt.y < y || pt.x >= x + size || pt.y >= y + size) return null
    const n = this.level.size
    const c = Math.min(n - 1, Math.max(0, Math.floor(((pt.x - x) / size) * n)))
    const r = Math.min(n - 1, Math.max(0, Math.floor(((pt.y - y) / size) * n)))
    return [r, c]
  }

  private handleDown(pt: PointerEventData) {
    if (!this.bgmStarted) {
      this.bgmStarted = true
      this.p.playBgm(this.scene === 'home' ? 'bgm_home' : 'bgm_play')
    }
    // Check board first when in game without modal
    const cell = this.pointToCell(pt)
    if (cell) {
      this.hoverCell = cell
      this.isDragging = true
      this.dragMoved = false
      this.dragStartCell = cell
      this.dragLastKey = `${cell[0]},${cell[1]}`
      return
    }

    // Check UI buttons (top-most first)
    for (let i = this.hitRects.length - 1; i >= 0; i--) {
      const h = this.hitRects[i]
      if (pt.x >= h.x && pt.x <= h.x + h.w && pt.y >= h.y && pt.y <= h.y + h.h) {
        h.onTap()
        return
      }
    }
  }

  private handleMove(pt: PointerEventData) {
    const cell = this.pointToCell(pt)
    this.hoverCell = cell
    if (!this.isDragging || !cell || !this.engine) return
    const key = `${cell[0]},${cell[1]}`
    if (key !== this.dragLastKey) {
      if (!this.dragMoved && this.dragStartCell) {
        this.dragMoved = true
        const [sr, sc] = this.dragStartCell
        this.dragTargetX = this.engine.board[sr][sc] === 0
        this.dragSnapTaken = false
        this.applyCellX(sr, sc, this.dragTargetX, true)
        this.dragSnapTaken = true
      }
      this.dragLastKey = key
      this.applyCellX(cell[0], cell[1], this.dragTargetX, !this.dragSnapTaken)
      this.dragSnapTaken = true
    }
  }

  private handleUp(pt: PointerEventData) {
    void pt
    if (!this.isDragging) return
    this.isDragging = false
    if (this.dragMoved) {
      this.dragStartCell = null
      return
    }
    if (this.dragStartCell) {
      const [r, c] = this.dragStartCell
      const key = `${r},${c}`
      const now = Date.now()
      if (key === this.lastTapKey && now - this.lastTapTs <= DOUBLE_TAP_MS) {
        this.lastTapKey = ''
        this.lastTapTs = 0
        this.applyReveal(r, c)
      } else {
        this.lastTapKey = key
        this.lastTapTs = now
        if (this.engine) {
          this.applyCellX(r, c, this.engine.board[r][c] === 0, true)
        }
      }
    }
    this.dragStartCell = null
  }

  private applyCellX(r: number, c: number, targetX: boolean, recordSnap: boolean) {
    if (!this.engine) return
    const res = this.engine.setCellX(r, c, targetX, recordSnap)
    if (res.type === 'marked_x' || res.type === 'erased_x') {
      this.p.vibrate('light')
      this.p.playSfx('sfx_x')
    }
  }

  private applyReveal(r: number, c: number) {
    if (!this.engine || !this.level) return
    const res = this.engine.revealCell(r, c)
    if (res.type === 'revealed_ok' || res.type === 'won') {
      this.p.vibrate('medium')
      const skin = PET_SKINS.find((s) => s.id === this.player.data.equippedPet)
      this.p.playSfx(skin?.sfx || 'sfx_pet_cat')
      const key = `${r},${c}`
      this.justRevealedKey = key
      this.justRevealedStart = this.now
      if (this.hintCell && this.hintCell[0] === r && this.hintCell[1] === c) this.hintCell = null
      const cx = this.boardRect.x + (c + 0.5) * (this.boardRect.size / this.level.size)
      const cy = this.boardRect.y + (r + 0.5) * (this.boardRect.size / this.level.size)
      this.spawnBurst(cx, cy, 8)

      if (res.type === 'won') {
        this.p.playSfx('sfx_win')
        this.winGlowStart = this.now
        setTimeout(() => {
          if (!this.level) return
          const bonus = this.player.onWin(this.level.id, this.isDaily, this.elapsedSec)
          if (bonus) this.showToast('🔥 3连胜达成！体力 ⚡+2 已到账！')
          this.modal = 'win'
        }, 900)
      }
    } else if (res.type === 'revealed_err') {
      this.p.vibrate('heavy')
      this.p.playSfx('sfx_err')
      this.shakeCell = `${r},${c}`
      this.shakeType = 'err'
      this.shakeUntil = this.now + 340
      this.showToast(res.message || '这里没有宠物哦！（红心 -1）')
      if (this.engine.hearts <= 0) {
        this.modal = 'revive'
      }
    }
  }

  private async startLevel(lvId: number, daily = false) {
    if (!daily && !this.player.consumeEnergy()) {
      this.modal = 'energy'
      return
    }
    this.isDaily = daily
    const lv = daily ? getDailyLevel() : getMainLevelSync(lvId) || (await getLevelById(lvId))
    this.level = lv
    this.engine = new GameEngine(lv)
    this.tutorial = daily ? null : new TutorialEngine(lv)
    this.levelStartTs = this.now
    this.elapsedSec = 0
    this.hintCell = null
    this.winGlowStart = 0
    this.claimed10x = false
    this.modal = ''
    this.scene = 'game'
    this.justRevealedKey = ''
    this.justRevealedStart = 0
    this.p.playBgm('bgm_play')
    this.p.playSfx('sfx_deal')
  }

  private loop() {
    const ts = Date.now()
    this.now = ts
    try {
      if (this.scene === 'game' && !this.modal && this.winGlowStart === 0) {
        this.elapsedSec = Math.floor((ts - this.levelStartTs) / 1000)
      }
      if (ts >= this.nextBlinkTs) {
        this.blinkEndTs = ts + 145
        this.scheduleNextBlink(ts)
      }
      this.render()
    } catch (err) {
      const ctx = this.p.ctx
      ctx.fillStyle = '#B91C1C'
      ctx.fillRect(0, 0, this.p.width, this.p.height)
      ctx.fillStyle = '#FFFFFF'
      ctx.font = '13px sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText('RENDER ERROR: ' + String((err as any)?.message || err), 14, this.p.safeTop + 40)
      return
    }
    this.p.requestFrame(() => this.loop())
  }

  private addHit(id: string, x: number, y: number, w: number, h: number, onTap: () => void) {
    this.hitRects.push({ id, x, y, w, h, onTap })
  }

  private roundRect(x: number, y: number, w: number, h: number, r: number) {
    const ctx = this.p.ctx
    const rad = Math.min(r, w / 2, h / 2)
    ctx.beginPath()
    ctx.moveTo(x + rad, y)
    ctx.arcTo(x + w, y, x + w, y + h, rad)
    ctx.arcTo(x + w, y + h, x, y + h, rad)
    ctx.arcTo(x, y + h, x, y, rad)
    ctx.arcTo(x, y, x + w, y, rad)
    ctx.closePath()
  }

  private drawPet(petId: string, cx: number, cy: number, size: number, acting: boolean, breathing: boolean) {
    const ctx = this.p.ctx
    const isBlink = this.now < this.blinkEndTs && !acting
    const img = this.assets.getPetImage(petId, acting ? 'act' : isBlink ? 'blink' : 'idle')
    if (!img) return
    ctx.save()
    let dy = 0
    let sx = 1
    let sy = 1
    let rot = 0
    if (acting) {
      rot = -0.07
      sx = 1.06
      sy = 0.96
      dy = -4
    } else if (breathing) {
      const wave = Math.sin(this.now / 420)
      dy = wave * -3
      sx = 1 + wave * 0.018
      sy = 1 - wave * 0.018
    }
    ctx.translate(cx, cy + dy)
    ctx.rotate(rot)
    ctx.scale(sx, sy)
    ctx.drawImage(img, -size / 2, -size / 2, size, size)
    ctx.restore()
  }

  private render() {
    const ctx = this.p.ctx
    const W = this.p.width
    const H = this.p.height
    this.hitRects = []

    // Background theme
    const bgColor = BG_THEMES.find((t) => t.id === this.player.data.bgTheme)?.color || '#EEF9F2'
    ctx.fillStyle = bgColor
    ctx.fillRect(0, 0, W, H)

    // Soft dot pattern
    ctx.fillStyle = 'rgba(62, 178, 24, 0.11)'
    for (let y = 16; y < H; y += 26) {
      for (let x = 16; x < W; x += 26) {
        ctx.beginPath()
        ctx.arc(x, y, 2, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    if (this.scene === 'home') {
      this.renderHome(W, H)
    } else {
      this.renderGame(W, H)
    }

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i]
      pt.x += pt.vx
      pt.y += pt.vy
      pt.vy += 0.06
      pt.life++
      const alpha = Math.max(0, 1 - pt.life / pt.maxLife)
      ctx.save()
      ctx.globalAlpha = alpha
      if (pt.text) {
        ctx.font = '20px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(pt.text, pt.x, pt.y)
      } else {
        ctx.fillStyle = pt.color
        ctx.beginPath()
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
      if (pt.life >= pt.maxLife) this.particles.splice(i, 1)
    }

    // Active modal
    if (this.modal) {
      this.renderModal(W, H)
    }

    // Topmost dark toast (always above modals & rules bar, never clipped)
    if (this.toastText && this.now < this.toastUntil) {
      ctx.save()
      ctx.font = '600 12px sans-serif'
      const maxW = Math.floor(W * 0.86)
      const padX = 16
      const textMaxW = maxW - padX * 2 - (this.toastColor ? 16 : 0)
      const lines: string[] = []
      let curLine = ''
      for (const ch of this.toastText) {
        if (ctx.measureText(curLine + ch).width > textMaxW && curLine.length > 0) {
          lines.push(curLine)
          curLine = ch
        } else {
          curLine += ch
        }
      }
      if (curLine) lines.push(curLine)
      const showLines = lines.slice(0, 2)
      const longest = Math.max(...showLines.map((l) => ctx.measureText(l).width))
      const tw = Math.min(maxW, Math.max(120, longest + padX * 2 + (this.toastColor ? 16 : 0)))
      const th = showLines.length > 1 ? 46 : 32
      const tx = (W - tw) / 2
      const ty = Math.max(8, this.p.safeTop - 4)
      this.roundRect(tx, ty, tw, th, 16)
      ctx.fillStyle = 'rgba(28, 38, 34, 0.94)'
      ctx.fill()
      if (this.toastColor) {
        ctx.fillStyle = this.toastColor
        ctx.beginPath()
        ctx.arc(tx + 16, ty + th / 2, 5, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.fillStyle = '#FFFFFF'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const textCx = W / 2 + (this.toastColor ? 6 : 0)
      if (showLines.length === 1) {
        ctx.fillText(showLines[0], textCx, ty + th / 2)
      } else {
        ctx.fillText(showLines[0], textCx, ty + 15)
        ctx.fillText(showLines[1], textCx, ty + 32)
      }
      ctx.restore()
    }
  }

  private drawPill(x: number, y: number, w: number, h: number, text: string, bg = 'rgba(255,255,255,0.94)', color = '#2C3E50') {
    const ctx = this.p.ctx
    ctx.save()
    ctx.shadowColor = 'rgba(42, 92, 68, 0.14)'
    ctx.shadowBlur = 8
    ctx.shadowOffsetY = 3
    this.roundRect(x, y, w, h, h / 2)
    ctx.fillStyle = bg
    ctx.fill()
    ctx.restore()

    ctx.fillStyle = color
    ctx.font = '700 13px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, x + w / 2, y + h / 2)
  }

  private drawJellySideBtn(x: number, y: number, icon: string, label: string, bg: string, edge: string, onTap: () => void, badge?: string) {
    const ctx = this.p.ctx
    const s = 54
    this.roundRect(x, y + 4, s, s, 15)
    ctx.fillStyle = edge
    ctx.fill()
    this.roundRect(x, y, s, s, 15)
    ctx.fillStyle = bg
    ctx.fill()
    // Gloss
    this.roundRect(x + 6, y + 4, s - 12, 14, 7)
    ctx.fillStyle = 'rgba(255,255,255,0.38)'
    ctx.fill()

    ctx.fillStyle = '#FFFFFF'
    ctx.font = '20px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(icon, x + s / 2, y + 22)
    ctx.font = '700 10px sans-serif'
    ctx.fillText(label, x + s / 2, y + 42)

    if (badge) {
      ctx.fillStyle = '#FF3B30'
      ctx.beginPath()
      ctx.arc(x + s - 2, y + 2, 9, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#FFFFFF'
      ctx.font = '700 10px sans-serif'
      ctx.fillText(badge, x + s - 2, y + 2.5)
    }
    this.addHit(`side_${label}`, x, y, s, s + 4, onTap)
  }

  private renderHome(W: number, H: number) {
    const ctx = this.p.ctx
    const top = this.p.safeTop

    // Top bar
    this.drawPill(14, top, 82, 32, `🪙 ${this.player.data.coins}`)
    this.drawPill(104, top, 98, 32, `⚡ ${this.player.data.energy}/${MAX_ENERGY} +`)
    this.addHit('energy_top', 104, top, 98, 32, () => { this.modal = 'energy' })

    // Side jelly buttons
    const sideY = top + 74
    this.drawJellySideBtn(14, sideY, '🎨', '皮肤', '#FF5D8F', '#DB2763', () => { this.modal = 'skins' }, '8')
    this.drawJellySideBtn(14, sideY + 68, '🎁', '入口有奖', '#FF8A2B', '#D95B00', () => {
      if (!this.player.data.claimedEntryReward) {
        this.player.data.claimedEntryReward = true
        this.player.data.coins += 30
        this.player.data.energy = Math.min(MAX_ENERGY + 6, this.player.data.energy + 4)
        this.player.save()
        this.spawnBurst(W / 2, H / 2, 10, '🪙')
        this.showToast('入口有奖 🪙+30 ⚡+4 已到账！')
      } else {
        this.showToast('今日入口奖励已领取，明天再来吧~')
      }
    })
    this.drawJellySideBtn(W - 68, sideY, '📅', '每日挑战', '#A86BFF', '#7C3AED', () => this.startLevel(1, true))
    this.drawJellySideBtn(W - 68, sideY + 68, '📖', '思路手册', '#38BDF8', '#0284C7', () => { this.modal = 'guide' })

    // Center streak badge
    const cy = H * 0.45
    this.drawPill(W / 2 - 102, cy - 172, 204, 28, `🔥 连胜 ${this.player.data.streak}/3 送体力 ⚡+2`, 'rgba(255,255,255,0.9)', '#D95B00')

    // 3-color title
    ctx.save()
    ctx.font = '900 38px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineWidth = 6
    ctx.strokeStyle = '#FFFFFF'
    ctx.strokeText('猫猫藏哪啦', W / 2, cy - 120)
    ctx.fillStyle = '#FF8A2B'
    ctx.fillText('猫猫', W / 2 - 58, cy - 120)
    ctx.fillStyle = '#3EB218'
    ctx.fillText('藏哪', W / 2 + 18, cy - 120)
    ctx.fillStyle = '#FF5D8F'
    ctx.fillText('啦', W / 2 + 76, cy - 120)
    ctx.restore()

    // White halo + 3D Pet
    const grad = ctx.createRadialGradient(W / 2, cy, 10, W / 2, cy, 100)
    grad.addColorStop(0, 'rgba(255,255,255,0.92)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(W / 2, cy, 100, 0, Math.PI * 2)
    ctx.fill()

    this.drawPet(this.player.data.equippedPet, W / 2, cy, 160, this.now < this.heroActUntil, true)
    this.addHit('hero_pet', W / 2 - 75, cy - 75, 150, 150, () => {
      this.heroActUntil = this.now + 900
      this.spawnBurst(W / 2, cy - 20, 8)
      this.p.playSfx('sfx_pet_cat')
    })

    // Main candy green CTA button
    const btnW = 240
    const btnH = 56
    const bx = (W - btnW) / 2
    const by = cy + 108
    this.roundRect(bx, by + 5, btnW, btnH, 28)
    ctx.fillStyle = '#349812'
    ctx.fill()
    this.roundRect(bx, by, btnW, btnH, 28)
    const gBtn = ctx.createLinearGradient(0, by, 0, by + btnH)
    gBtn.addColorStop(0, '#74EB48')
    gBtn.addColorStop(1, '#4EC924')
    ctx.fillStyle = gBtn
    ctx.fill()
    this.roundRect(bx + 18, by + 5, btnW - 36, 16, 8)
    ctx.fillStyle = 'rgba(255,255,255,0.45)'
    ctx.fill()
    ctx.fillStyle = '#FFFFFF'
    ctx.font = '900 20px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(`第 ${this.player.data.currentLevel} 关 (⚡-2)`, W / 2, by + btnH / 2)
    this.addHit('start_play', bx, by, btnW, btnH + 5, () => this.startLevel(this.player.data.currentLevel, false))

    // Progress pill
    this.drawPill(W / 2 - 78, by + 72, 156, 26, `已通关 ${this.player.data.clearedCount} / 100 关`, 'rgba(255,255,255,0.78)', '#4F6B5C')
  }

  private renderGame(W: number, H: number) {
    if (!this.level || !this.engine) return
    const ctx = this.p.ctx
    const top = this.p.safeTop

    // Top HUD
    this.drawPill(14, top, 36, 32, '◀')
    this.addHit('back_home', 14, top, 36, 32, () => { this.scene = 'home'; this.modal = '' })
    const title = this.isDaily ? '📅 每日挑战' : `第 ${this.level.id} 关${this.level.relax ? ' 🍃' : ''}`
    this.drawPill(56, top, 114, 32, title)
    const heartsStr = (this.engine.hearts >= 1 ? '❤️' : '🤍') + (this.engine.hearts >= 2 ? '❤️' : '🤍')
    this.drawPill(176, top, 66, 32, heartsStr)

    // Sub status
    const subY = top + 40
    const m = String(Math.floor(this.elapsedSec / 60)).padStart(2, '0')
    const s = String(this.elapsedSec % 60).padStart(2, '0')
    this.drawPill(W / 2 - 118, subY, 120, 24, `🐾 已找到 ${this.engine.getFoundCount()} / ${this.level.size}`, 'rgba(255,255,255,0.8)', '#466153')
    this.drawPill(W / 2 + 10, subY, 84, 24, `⏱ ${m}:${s}`, 'rgba(255,255,255,0.8)', '#466153')

    // 3x3 Visual Mini Rules Bar (#miniRuleBar style)
    const ruleY = subY + 30
    const cardW = (W - 36) / 3
    const cardH = 44
    const ruleSpecs = [
      { label: '每色块1只', mode: 'region' },
      { label: '每行每列1只', mode: 'line' },
      { label: '周围8格不碰', mode: 'adj' }
    ]
    ruleSpecs.forEach((spec, idx) => {
      const rx = 12 + idx * (cardW + 6)
      this.roundRect(rx, ruleY, cardW, cardH, 10)
      ctx.fillStyle = 'rgba(255,255,255,0.92)'
      ctx.fill()

      const gx = rx + 6
      const gy = ruleY + 5
      const cs = 10
      const gp = 1.5
      for (let rr = 0; rr < 3; rr++) {
        for (let cc = 0; cc < 3; cc++) {
          const cx = gx + cc * (cs + gp)
          const cy = gy + rr * (cs + gp)
          let fill = '#E2ECE7'
          let isPet = false
          let isX = false
          if (spec.mode === 'region') {
            fill = rr === 0 || (rr === 1 && cc === 0) ? '#62DF35' : '#FFD426'
            if (rr === 0 && cc === 0) isPet = true
            else if (rr === 0 || (rr === 1 && cc === 0)) isX = true
          } else if (spec.mode === 'line') {
            fill = rr === 1 || cc === 1 ? '#38BDF8' : '#E8F4FD'
            if (rr === 1 && cc === 1) isPet = true
            else if (rr === 1 || cc === 1) isX = true
          } else {
            fill = rr === 1 && cc === 1 ? '#FF8A2B' : '#FFE4CC'
            if (rr === 1 && cc === 1) isPet = true
            else isX = true
          }
          ctx.fillStyle = fill
          ctx.fillRect(cx, cy, cs, cs)
          if (isPet) {
            const pImg = this.assets.getPetImage(this.player.data.equippedPet, 'idle')
            if (pImg) ctx.drawImage(pImg, cx - 1, cy - 1, cs + 2, cs + 2)
          } else if (isX) {
            ctx.fillStyle = 'rgba(34,48,60,0.68)'
            ctx.font = 'bold 8px sans-serif'
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.fillText('×', cx + cs / 2, cy + cs / 2 + 0.5)
          }
        }
      }

      ctx.fillStyle = '#3F5C4D'
      ctx.font = '700 10px sans-serif'
      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      ctx.fillText(spec.label, rx + 43, ruleY + cardH / 2)
    })

    // Tutorial bubble
    const tutStep = this.tutorial?.getCurrentStep(this.engine.board) || null
    let boardTop = ruleY + cardH + 10
    if (tutStep) {
      const bx = 14
      const bw = W - 28
      const bh = 54
      this.roundRect(bx, boardTop, bw, bh, 14)
      ctx.fillStyle = 'rgba(255,255,255,0.95)'
      ctx.fill()
      this.drawPet(this.player.data.equippedPet, bx + 28, boardTop + 27, 42, false, true)
      ctx.fillStyle = '#3EB218'
      ctx.font = '800 11px sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText(`引导 ${tutStep.stepIndex}/${tutStep.totalSteps}`, bx + 56, boardTop + 16)
      ctx.fillStyle = '#8C9BA5'
      ctx.textAlign = 'right'
      ctx.fillText('跳过', bx + bw - 12, boardTop + 16)
      this.addHit('tut_skip', bx + bw - 48, boardTop, 48, 28, () => this.tutorial?.skip())
      ctx.fillStyle = '#2C3E50'
      ctx.font = '600 12px sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText(tutStep.text.slice(0, 26), bx + 56, boardTop + 37)
      boardTop += bh + 10
    }

    // Board Tray
    const maxBoard = Math.min(W - 28, H - boardTop - 92)
    const trayPad = 10
    const trayX = (W - maxBoard) / 2
    const trayY = boardTop + Math.max(0, (H - boardTop - 86 - maxBoard) / 2)
    this.roundRect(trayX, trayY, maxBoard, maxBoard, 20)
    ctx.fillStyle = 'rgba(255,255,255,0.9)'
    ctx.fill()

    const gridSize = maxBoard - trayPad * 2
    const n = this.level.size
    const gap = 5
    const cellSize = (gridSize - gap * (n - 1)) / n
    this.boardRect = { x: trayX + trayPad, y: trayY + trayPad, size: gridSize, cellSize, gap }

    const elapsedDeal = this.now - this.levelStartTs
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const delay = (r + c) * 32
        const prog = Math.min(1, Math.max(0, (elapsedDeal - delay) / 240))
        const scale = 0.35 + 0.65 * prog
        const reg = this.level.regions[r][c] % REGION_COLORS.length
        const token = REGION_COLORS[reg]
        let cx = this.boardRect.x + c * (cellSize + gap)
        const cy = this.boardRect.y + r * (cellSize + gap)
        const key = `${r},${c}`

        if (this.shakeCell === key && this.now < this.shakeUntil) {
          cx += Math.sin(this.now / 25) * 4
        }

        ctx.save()
        ctx.translate(cx + cellSize / 2, cy + cellSize / 2)
        ctx.scale(scale, scale)
        ctx.globalAlpha = prog

        // Bottom 3D edge
        this.roundRect(-cellSize / 2, -cellSize / 2 + 4, cellSize, cellSize - 4, 10)
        ctx.fillStyle = token.edge
        ctx.fill()
        // Main jelly face
        this.roundRect(-cellSize / 2, -cellSize / 2, cellSize, cellSize - 4, 10)
        ctx.fillStyle = token.main
        ctx.fill()
        // Top gloss arc
        this.roundRect(-cellSize * 0.4, -cellSize / 2 + 3, cellSize * 0.8, cellSize * 0.24, 6)
        ctx.fillStyle = 'rgba(255,255,255,0.46)'
        ctx.fill()

        // Tutorial / Hint highlights
        const isTutHl = tutStep?.highlightCells.some(([tr, tc]) => tr === r && tc === c)
        const isTutDash = tutStep?.dashedCells?.some(([tr, tc]) => tr === r && tc === c)
        const isHint = this.hintCell && this.hintCell[0] === r && this.hintCell[1] === c
        if (isTutHl || isHint) {
          ctx.strokeStyle = '#FFFFFF'
          ctx.lineWidth = 3.5
          this.roundRect(-cellSize / 2 + 2, -cellSize / 2 + 2, cellSize - 4, cellSize - 8, 9)
          ctx.stroke()
        } else if (isTutDash) {
          ctx.setLineDash([5, 4])
          ctx.strokeStyle = '#2C3E50'
          ctx.lineWidth = 2.5
          this.roundRect(-cellSize / 2 + 3, -cellSize / 2 + 3, cellSize - 6, cellSize - 10, 8)
          ctx.stroke()
          ctx.setLineDash([])
        }

        // Cell state: 1 = X (dimmed ~0.76 brightness), 2 = Revealed Pet
        const st = this.engine.board[r][c]
        if (st === 1) {
          this.roundRect(-cellSize / 2, -cellSize / 2, cellSize, cellSize, 10)
          ctx.fillStyle = 'rgba(0, 0, 0, 0.24)'
          ctx.fill()
          ctx.fillStyle = 'rgba(255, 255, 255, 0.85)'
          ctx.font = `800 ${Math.round(cellSize * 0.48)}px sans-serif`
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText('×', 0, -1)
        } else if (st === 2) {
          const isWinGlow = this.winGlowStart > 0
          const isJust = this.justRevealedKey === key && this.now - this.justRevealedStart < 900
          if (isWinGlow) {
            ctx.strokeStyle = '#FFF7C2'
            ctx.lineWidth = 3
            this.roundRect(-cellSize / 2 + 1, -cellSize / 2 + 1, cellSize - 2, cellSize - 6, 9)
            ctx.stroke()
          }
          let petScale = 1
          if (isJust) {
            const t = Math.min(1, (this.now - this.justRevealedStart) / 360)
            petScale = 1.72 - 0.72 * (1 - Math.pow(1 - t, 3))
          }
          const owned = this.player.data.ownedPets
          const cellPetId =
            this.player.data.mixPets && owned.length >= 2
              ? owned[(reg + this.level.seed) % owned.length]
              : this.player.data.equippedPet
          this.drawPet(cellPetId, 0, -2, cellSize * 0.84 * petScale, isJust || isWinGlow, false)
        }

        // Tutorial bouncing finger
        if (tutStep?.fingerCell && tutStep.fingerCell[0] === r && tutStep.fingerCell[1] === c) {
          const bob = Math.sin(this.now / 150) * 4
          ctx.font = '22px sans-serif'
          ctx.textAlign = 'center'
          ctx.fillText('👆', cellSize * 0.22, cellSize * 0.22 + bob)
        }

        ctx.restore()
      }
    }

    // Bottom tool bar
    const barY = H - 66
    const tbW = (W - 56) / 3
    this.drawPill(16, barY, tbW, 44, '↩️ 撤回')
    this.addHit('tool_undo', 16, barY, tbW, 44, () => { this.engine?.undo() })

    const hintTxt = `💡 提示 (${this.player.data.hints > 0 ? this.player.data.hints : '🎬'})`
    this.drawPill(28 + tbW, barY, tbW, 44, hintTxt, '#FFF7DB', '#B56E00')
    this.addHit('tool_hint', 28 + tbW, barY, tbW, 44, async () => {
      if (!this.engine) return
      if (this.player.data.hints <= 0) {
        const ok = await this.p.showRewardedAd('hint')
        if (!ok) return
        this.player.data.hints += 1
      }
      this.player.data.hints -= 1
      this.player.save()
      const h = this.engine.getHint()
      if (h) {
        this.hintCell = h.cell
        this.showToast(h.reason, '', 4200)
      }
    })

    this.drawPill(40 + tbW * 2, barY, tbW, 44, '📖 思路')
    this.addHit('tool_guide', 40 + tbW * 2, barY, tbW, 44, () => { this.modal = 'guide' })
  }

  private renderModal(W: number, H: number) {
    const ctx = this.p.ctx
    ctx.fillStyle = 'rgba(20, 32, 26, 0.56)'
    ctx.fillRect(0, 0, W, H)

    const cw = Math.min(W - 36, 350)
    const ch = this.modal === 'skins' ? 456 : 320
    const cx = (W - cw) / 2
    const cy = (H - ch) / 2
    this.roundRect(cx, cy, cw, ch, 22)
    ctx.fillStyle = '#FFFFFF'
    ctx.fill()

    // Close button (except win/revive)
    if (this.modal === 'skins' || this.modal === 'guide' || this.modal === 'energy') {
      ctx.fillStyle = '#8C9BA5'
      ctx.font = '700 22px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('×', cx + cw - 22, cy + 26)
      this.addHit('modal_close', cx + cw - 44, cy + 4, 40, 40, () => { this.modal = '' })
    }

    ctx.textAlign = 'center'
    ctx.fillStyle = '#2C3E50'

    if (this.modal === 'skins') {
      ctx.font = '800 18px sans-serif'
      ctx.fillText(`🎨 萌宠皮肤（余额 🪙 ${this.player.data.coins}）`, W / 2, cy + 28)

      // Mix-and-match pets toggle at top of skin shop
      const canMix = this.player.data.ownedPets.length >= 2
      const mixOn = canMix && this.player.data.mixPets
      const mixLabel = canMix
        ? `🎲 百变混搭出场：${mixOn ? '已开启' : '未开启'}`
        : '🎲 百变混搭出场（解锁2只宠开启）'
      this.drawPill(cx + 16, cy + 48, cw - 32, 36, mixLabel, mixOn ? '#62DF35' : '#F2F6F4', mixOn ? '#FFFFFF' : '#5C7066')
      this.addHit('toggle_mix_pets', cx + 16, cy + 48, cw - 32, 36, () => {
        if (!canMix) {
          this.showToast('再解锁 1 只萌宠即可开启百变混搭哦~')
          return
        }
        this.player.data.mixPets = !this.player.data.mixPets
        this.player.save()
      })

      const cols = 4
      const itemW = (cw - 36) / cols
      PET_SKINS.forEach((skin, idx) => {
        const r = Math.floor(idx / cols)
        const c = idx % cols
        const ix = cx + 12 + c * (itemW + 4)
        const iy = cy + 96 + r * 114
        const equipped = this.player.data.equippedPet === skin.id
        const owned = this.player.data.ownedPets.includes(skin.id)
        this.roundRect(ix, iy, itemW, 104, 12)
        ctx.fillStyle = equipped ? '#EEFBE9' : '#F5F9F7'
        ctx.fill()
        if (equipped) {
          ctx.strokeStyle = '#62DF35'
          ctx.lineWidth = 2
          ctx.stroke()
        }
        this.drawPet(skin.id, ix + itemW / 2, iy + 38, 56, false, false)
        ctx.fillStyle = '#2C3E50'
        ctx.font = '700 11px sans-serif'
        ctx.fillText(skin.name, ix + itemW / 2, iy + 78)
        ctx.fillStyle = equipped ? '#3EB218' : '#D95B00'
        ctx.font = '700 10px sans-serif'
        ctx.fillText(equipped ? '使用中' : owned ? '已拥有' : `🪙 ${skin.price}`, ix + itemW / 2, iy + 94)
        this.addHit(`skin_${skin.id}`, ix, iy, itemW, 104, () => {
          if (this.player.buyOrEquipPet(skin.id, skin.price)) {
            this.p.playSfx('sfx_coin')
          } else {
            this.showToast('金币不足，通关可赚取金币哦~')
          }
        })
      })
      // Theme color dots
      BG_THEMES.forEach((t, i) => {
        const dx = cx + 38 + i * 52
        const dy = cy + 368
        ctx.fillStyle = t.color
        ctx.beginPath()
        ctx.arc(dx, dy, 17, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = this.player.data.bgTheme === t.id ? '#62DF35' : '#D9E4DF'
        ctx.lineWidth = 3
        ctx.stroke()
        this.addHit(`theme_${t.id}`, dx - 20, dy - 20, 40, 40, () => {
          this.player.data.bgTheme = t.id
          this.player.save()
        })
      })
    } else if (this.modal === 'win') {
      this.drawPet(this.player.data.equippedPet, W / 2, cy + 72, 96, true, false)
      ctx.font = '900 22px sans-serif'
      ctx.fillText(`🌿 第 ${this.level?.id} 关 通关！ 🌿`, W / 2, cy + 138)
      ctx.font = '600 13px sans-serif'
      ctx.fillStyle = '#5C7066'
      ctx.fillText(`奖励 🪙+5 · 5关宝箱 (${this.player.data.chestProgress}/5)`, W / 2, cy + 166)

      if (!this.claimed10x) {
        this.drawPill(cx + 24, cy + 190, cw - 48, 44, '🎬 10倍奖励 (+50🪙)', '#FF8A2B', '#FFFFFF')
        this.addHit('win_10x', cx + 24, cy + 190, cw - 48, 44, async () => {
          if (await this.p.showRewardedAd('win_10x')) {
            this.claimed10x = true
            this.player.data.coins += 50
            this.player.save()
            this.spawnBurst(W / 2, cy + 120, 12, '🪙')
          }
        })
      }
      this.drawPill(cx + 24, cy + 246, cw - 48, 46, this.isDaily ? '返回主页' : '下一关 (⚡-2)', '#54D428', '#FFFFFF')
      this.addHit('win_next', cx + 24, cy + 246, cw - 48, 46, () => {
        if (this.isDaily) { this.scene = 'home'; this.modal = '' }
        else this.startLevel(this.player.data.currentLevel, false)
      })
    } else if (this.modal === 'revive') {
      ctx.font = '900 22px sans-serif'
      ctx.fillText('💔 红心用完啦', W / 2, cy + 62)
      ctx.font = '600 13px sans-serif'
      ctx.fillStyle = '#5C7066'
      ctx.fillText('看视频满血复活保留进度，不会断连胜！', W / 2, cy + 104)
      this.drawPill(cx + 24, cy + 150, cw - 48, 46, '🎬 看视频满血复活', '#FF8A2B', '#FFFFFF')
      this.addHit('revive_ad', cx + 24, cy + 150, cw - 48, 46, async () => {
        if (await this.p.showRewardedAd('revive')) {
          this.engine?.revive()
          this.modal = ''
        }
      })
      this.drawPill(cx + 24, cy + 214, cw - 48, 44, '断连胜重玩本关 (⚡-2)', '#E2ECE7', '#5C7066')
      this.addHit('revive_restart', cx + 24, cy + 214, cw - 48, 44, () => {
        this.player.data.streak = 0
        this.player.save()
        if (this.level) this.startLevel(this.level.id, this.isDaily)
      })
    } else if (this.modal === 'energy') {
      ctx.font = '900 20px sans-serif'
      ctx.fillText('⚡ 补充体力', W / 2, cy + 62)
      ctx.font = '600 13px sans-serif'
      ctx.fillStyle = '#5C7066'
      ctx.fillText('每5分钟恢复1点，连胜3关额外送 ⚡+2', W / 2, cy + 112)
      this.drawPill(cx + 24, cy + 172, cw - 48, 46, '🎬 看视频领体力 ⚡+6', '#FF8A2B', '#FFFFFF')
      this.addHit('energy_ad', cx + 24, cy + 172, cw - 48, 46, async () => {
        if (await this.p.showRewardedAd('energy')) {
          this.player.data.energy = Math.min(MAX_ENERGY + 10, this.player.data.energy + 6)
          this.player.save()
          this.modal = ''
        }
      })
    } else if (this.modal === 'guide') {
      ctx.font = '900 18px sans-serif'
      ctx.fillText('📖 萌宠推理思路手册', W / 2, cy + 42)
      ctx.textAlign = 'left'
      ctx.font = '600 13px sans-serif'
      ctx.fillStyle = '#3C4F46'
      const lines = [
        '1. 每行、每列、每个颜色块恰好藏有 1 只萌宠。',
        '2. 任意两只萌宠周围 8 格（含斜对角）不碰触。',
        '3. 单击或滑动划 × 排除，快速双击翻开萌宠。',
        '4. 口诀：先找格数最少的颜色，看是否锁行/锁列。'
      ]
      lines.forEach((l, i) => ctx.fillText(l, cx + 20, cy + 90 + i * 36))
      this.drawPill(cx + 24, cy + 250, cw - 48, 44, '我明白啦', '#54D428', '#FFFFFF')
      this.addHit('guide_ok', cx + 24, cy + 250, cw - 48, 44, () => { this.modal = '' })
    }
  }
}
