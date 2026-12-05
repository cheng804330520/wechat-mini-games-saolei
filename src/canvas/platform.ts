// Unified Platform Adapter for H5 (DOM Canvas) and WeChat Mini Game (wx.createCanvas)
import { WebAudioEngine } from './webAudio'

export interface PointerEventData {
  x: number // Logical coordinates (0..width)
  y: number // Logical coordinates (0..height)
}

export interface PlatformAdapter {
  readonly isWechat: boolean
  readonly width: number
  readonly height: number
  readonly dpr: number
  readonly safeTop: number
  readonly safeRight: number
  readonly displayFont: string
  readonly bodyFont: string
  readonly ctx: CanvasRenderingContext2D
  createImage(src: string): Promise<HTMLImageElement>
  storageGet<T>(key: string, fallback: T): T
  storageSet<T>(key: string, value: T): void
  playBgm(name: 'bgm_home' | 'bgm_play'): void
  stopBgm(): void
  playSfx(name: string): void
  vibrate(type?: 'light' | 'medium' | 'heavy'): void
  showRewardedAd(scene: string): Promise<boolean>
  onPointerDown(cb: (e: PointerEventData) => void): void
  onPointerMove(cb: (e: PointerEventData) => void): void
  onPointerUp(cb: (e: PointerEventData) => void): void
  requestFrame(cb: (ts: number) => void): void
}

export function createH5Platform(): PlatformAdapter {
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const vw = window.innerWidth
  const vh = window.innerHeight
  const width = Math.min(vw, 430)
  const height = Math.min(vh, 932)

  const canvas = document.createElement('canvas')
  canvas.id = 'game-canvas'
  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)
  canvas.style.width = `${width}px`
  canvas.style.height = `${height}px`
  document.body.appendChild(canvas)

  const ctx = canvas.getContext('2d')!
  ctx.scale(dpr, dpr)

  const downCbs: ((e: PointerEventData) => void)[] = []
  const moveCbs: ((e: PointerEventData) => void)[] = []
  const upCbs: ((e: PointerEventData) => void)[] = []

  const toLogical = (clientX: number, clientY: number): PointerEventData => {
    const rect = canvas.getBoundingClientRect()
    return {
      x: ((clientX - rect.left) / rect.width) * width,
      y: ((clientY - rect.top) / rect.height) * height
    }
  }

  let isDown = false
  let lastTouchTs = 0

  canvas.addEventListener('touchstart', (e) => {
    e.preventDefault()
    lastTouchTs = Date.now()
    const t = e.touches[0]
    if (!t) return
    isDown = true
    const pt = toLogical(t.clientX, t.clientY)
    downCbs.forEach((cb) => cb(pt))
  }, { passive: false })

  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault()
    lastTouchTs = Date.now()
    if (!isDown) return
    const t = e.touches[0]
    if (!t) return
    const pt = toLogical(t.clientX, t.clientY)
    moveCbs.forEach((cb) => cb(pt))
  }, { passive: false })

  canvas.addEventListener('touchend', (e) => {
    e.preventDefault()
    lastTouchTs = Date.now()
    if (!isDown) return
    isDown = false
    const t = e.changedTouches[0]
    const pt = t ? toLogical(t.clientX, t.clientY) : { x: -1, y: -1 }
    upCbs.forEach((cb) => cb(pt))
  }, { passive: false })

  canvas.addEventListener('mousedown', (e) => {
    if (Date.now() - lastTouchTs < 500 || e.button !== 0) return
    isDown = true
    const pt = toLogical(e.clientX, e.clientY)
    downCbs.forEach((cb) => cb(pt))
  })

  window.addEventListener('mousemove', (e) => {
    if (Date.now() - lastTouchTs < 500) return
    const pt = toLogical(e.clientX, e.clientY)
    moveCbs.forEach((cb) => cb(pt))
  })

  window.addEventListener('mouseup', (e) => {
    if (Date.now() - lastTouchTs < 500 || !isDown) return
    isDown = false
    const pt = toLogical(e.clientX, e.clientY)
    upCbs.forEach((cb) => cb(pt))
  })

  const audio = new WebAudioEngine()

  return {
    isWechat: false,
    width,
    height,
    dpr,
    safeTop: 14,
    safeRight: 14,
    displayFont: "'MaomaoFredoka', 'MaomaoKuaiLe', 'YouYuan', 'STYuanti-SC-Bold', 'PingFang SC', sans-serif",
    bodyFont: "'MaomaoFredoka', 'YouYuan', 'STYuanti-SC-Regular', 'PingFang SC', sans-serif",
    ctx,
    createImage(src: string) {
      return new Promise((resolve, reject) => {
        const img = new Image()
        img.onload = () => resolve(img)
        img.onerror = reject
        img.src = `./${src.replace(/^\.?\//, '')}`
      })
    },
    storageGet<T>(key: string, fallback: T): T {
      try {
        const raw = localStorage.getItem(key)
        return raw ? (JSON.parse(raw) as T) : fallback
      } catch {
        return fallback
      }
    },
    storageSet<T>(key: string, value: T) {
      try {
        localStorage.setItem(key, JSON.stringify(value))
      } catch {
        // ignore
      }
    },
    playBgm(name: 'bgm_home' | 'bgm_play') {
      audio.playBgm(name)
    },
    stopBgm() {
      audio.stopBgm()
    },
    playSfx(name: string) {
      audio.playSfx(name)
    },
    vibrate() {
      // no-op on desktop H5
    },
    showRewardedAd() {
      return new Promise((resolve) => setTimeout(() => resolve(true), 1500))
    },
    onPointerDown(cb) { downCbs.push(cb) },
    onPointerMove(cb) { moveCbs.push(cb) },
    onPointerUp(cb) { upCbs.push(cb) },
    requestFrame(cb) { requestAnimationFrame(cb) }
  }
}

export function createWechatPlatform(): PlatformAdapter {
  const wxAny = (globalThis as any).wx
  const winInfo = typeof wxAny.getWindowInfo === 'function' ? wxAny.getWindowInfo() : wxAny.getSystemInfoSync()
  const dpr = Math.min(winInfo.pixelRatio || 2, 3)
  const width = winInfo.windowWidth
  const height = winInfo.windowHeight
  let safeTop = (winInfo.statusBarHeight || 20) + 6
  let safeRight = 100
  try {
    const menu = wxAny.getMenuButtonBoundingClientRect()
    if (menu && menu.height > 0) {
      safeTop = menu.top
      safeRight = width - menu.left + 8
    }
  } catch {
    // ignore
  }

  const canvas = wxAny.createCanvas()
  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D
  ctx.scale(dpr, dpr)

  // Polyfill roundRect on CanvasRenderingContext2D for WeChat Mini Game runtime
  if (typeof (ctx as any).roundRect !== 'function') {
    ;(ctx as any).roundRect = function (x: number, y: number, w: number, h: number, r: number | number[]) {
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

  try {
    wxAny.setInnerAudioOption?.({ obeyMuteSwitch: false })
  } catch {
    // ignore
  }

  let bgmAudio: any = null
  let currentBgm = ''
  let wxKuaile = ''
  let wxFredoka = ''
  try {
    if (typeof wxAny.loadFont === 'function') {
      wxKuaile = wxAny.loadFont('assets/fonts/maomao_kuaile_subset.ttf') || ''
      wxFredoka = wxAny.loadFont('assets/fonts/maomao_fredoka_num.ttf') || ''
    }
  } catch {
    // ignore
  }
  const wxDisplayFont = [wxFredoka, wxKuaile, 'sans-serif'].filter(Boolean).join(', ')
  const wxBodyFont = [wxFredoka, 'sans-serif'].filter(Boolean).join(', ')

  const downCbs: ((e: PointerEventData) => void)[] = []
  const moveCbs: ((e: PointerEventData) => void)[] = []
  const upCbs: ((e: PointerEventData) => void)[] = []

  wxAny.onTouchStart((e: any) => {
    const t = e.touches?.[0]
    if (t) downCbs.forEach((cb) => cb({ x: t.clientX, y: t.clientY }))
  })
  wxAny.onTouchMove((e: any) => {
    const t = e.touches?.[0]
    if (t) moveCbs.forEach((cb) => cb({ x: t.clientX, y: t.clientY }))
  })
  wxAny.onTouchEnd((e: any) => {
    const t = e.changedTouches?.[0]
    const pt = t ? { x: t.clientX, y: t.clientY } : { x: -1, y: -1 }
    upCbs.forEach((cb) => cb(pt))
  })

  return {
    isWechat: true,
    width,
    height,
    dpr,
    safeTop,
    safeRight,
    displayFont: wxDisplayFont,
    bodyFont: wxBodyFont,
    ctx,
    createImage(src: string) {
      return new Promise((resolve, reject) => {
        const img = wxAny.createImage()
        img.onload = () => resolve(img)
        img.onerror = reject
        img.src = src.replace(/^\.?\//, '')
      })
    },
    storageGet<T>(key: string, fallback: T): T {
      try {
        const raw = wxAny.getStorageSync(key)
        if (!raw) return fallback
        return typeof raw === 'string' ? (JSON.parse(raw) as T) : (raw as T)
      } catch {
        return fallback
      }
    },
    storageSet<T>(key: string, value: T) {
      try {
        wxAny.setStorageSync(key, JSON.stringify(value))
      } catch {
        // ignore
      }
    },
    playBgm(name: 'bgm_home' | 'bgm_play') {
      try {
        if (currentBgm === name && bgmAudio) return
        if (bgmAudio) {
          bgmAudio.stop()
          bgmAudio.destroy()
        }
        bgmAudio = wxAny.createInnerAudioContext()
        bgmAudio.src = `static/audio/${name}.wav`
        bgmAudio.loop = true
        bgmAudio.volume = 0.38
        bgmAudio.onError((err: any) => console.error('[WX BGM ERROR]', name, err))
        bgmAudio.play()
        currentBgm = name
      } catch (e) {
        console.error('[WX BGM EXCEPTION]', e)
      }
    },
    stopBgm() {
      try {
        if (bgmAudio) {
          bgmAudio.stop()
          bgmAudio.destroy()
          bgmAudio = null
          currentBgm = ''
        }
      } catch {
        // ignore
      }
    },
    playSfx(name: string) {
      try {
        const ctxAudio = wxAny.createInnerAudioContext()
        ctxAudio.src = `static/audio/${name}.wav`
        ctxAudio.onEnded(() => ctxAudio.destroy())
        ctxAudio.onError((err: any) => {
          console.error('[WX SFX ERROR]', name, err)
          ctxAudio.destroy()
        })
        ctxAudio.play()
      } catch (e) {
        console.error('[WX SFX EXCEPTION]', e)
      }
    },
    vibrate(type = 'light') {
      try {
        wxAny.vibrateShort({ type })
      } catch {
        // ignore
      }
    },
    showRewardedAd(scene: string) {
      return new Promise((resolve) => {
        try {
          const ad = wxAny.createRewardedVideoAd({ adUnitId: `adunit-placeholder-${scene}` })
          const onClose = (res: any) => {
            ad.offClose(onClose)
            resolve(!!(res && res.isEnded))
          }
          ad.onClose(onClose)
          ad.show().catch(() => resolve(true))
        } catch {
          resolve(true)
        }
      })
    },
    onPointerDown(cb) { downCbs.push(cb) },
    onPointerMove(cb) { moveCbs.push(cb) },
    onPointerUp(cb) { upCbs.push(cb) },
    requestFrame(cb) { requestAnimationFrame(cb) }
  }
}
