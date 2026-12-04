import { initAudioSession } from '@/platform/platformSdk'
import { staticAsset } from './assetPath'

class AudioManager {
  private bgmCtx: UniApp.InnerAudioContext | null = null
  private currentBgm = ''
  public bgmEnabled = true
  public sfxEnabled = true

  init() {
    initAudioSession()
  }

  playBgm(name: 'bgm_home' | 'bgm_play') {
    if (!this.bgmEnabled) return
    if (this.currentBgm === name && this.bgmCtx) {
      this.bgmCtx.play()
      return
    }
    this.stopBgm()
    try {
      const ctx = uni.createInnerAudioContext()
      ctx.src = staticAsset(`audio/${name}.mp3`)
      ctx.loop = true
      ctx.volume = 0.35
      ctx.onError(() => {})
      ctx.play()
      this.bgmCtx = ctx
      this.currentBgm = name
    } catch {
      // ignore on unsupported env
    }
  }

  stopBgm() {
    if (this.bgmCtx) {
      try {
        this.bgmCtx.stop()
        this.bgmCtx.destroy()
      } catch {
        // ignore
      }
      this.bgmCtx = null
      this.currentBgm = ''
    }
  }

  playSfx(name: string) {
    if (!this.sfxEnabled) return
    try {
      const ctx = uni.createInnerAudioContext()
      ctx.src = staticAsset(`audio/${name}.mp3`)
      ctx.volume = 0.8
      ctx.onEnded(() => ctx.destroy())
      ctx.onError(() => ctx.destroy())
      ctx.play()
    } catch {
      // ignore
    }
  }
}

export const audioManager = new AudioManager()
