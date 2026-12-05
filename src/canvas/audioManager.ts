// Drop-in HealingAudioManager adapted for unified Canvas H5 (./audio/) & WeChat Mini Game (static/audio/)
import { SKINS_BY_ID } from '@/data/skinsCatalog48'

export type SfxName =
  | 'x'
  | 'clear'
  | 'click'
  | 'err'
  | 'hint'
  | 'coin'
  | 'deal'
  | 'win'
  | 'pet_cat'
  | 'pet_pig'
  | 'pet_dog'
  | 'pet_up'
  | 'reveal_pop'
  | 'reveal_sr'
  | 'reveal_ssr'
  | 'reveal_sp'

const CRISP_SFX_FILE_MAP: Partial<Record<SfxName, string>> = {
  x: 'sfx_cross_crisp.mp3',
  clear: 'sfx_uncross_crisp.mp3',
  click: 'sfx_btn_crisp.mp3',
  coin: 'sfx_coin_fly_crisp.mp3',
  reveal_pop: 'sfx_reveal_pop_crisp.mp3',
}

const BGM_BASE_VOL = 0.28
const BGM_DUCK_VOL = 0.13

class HealingAudioManager {
  private bgmAudio: any = null
  private sfxPool: Map<string, any> = new Map()
  private bgmEnabled = true
  private sfxEnabled = true
  private unlocked = false
  private currentScene: 'home' | 'play' | null = null
  private fadeTimer: any = null
  private duckTimer: any = null
  private currentVol = 0
  private isWechat = false

  private resolveSrc(file: string): string {
    return this.isWechat ? `static/audio/${file}` : `./audio/${file}`
  }

  public init(bgmOn: boolean, sfxOn: boolean, isWechat: boolean) {
    this.bgmEnabled = bgmOn
    this.sfxEnabled = sfxOn
    this.isWechat = isWechat
    if (isWechat) {
      const wxAny = (globalThis as any).wx
      if (wxAny && typeof wxAny.setInnerAudioOption === 'function') {
        wxAny.setInnerAudioOption({ obeyMuteSwitch: false, mixWithOther: false })
      }
      this.unlocked = true
    }
  }

  /** Call synchronously on first touchstart / click */
  public unlockOnFirstGesture() {
    if (this.unlocked) return
    this.unlocked = true
    if (this.bgmEnabled && this.currentScene) {
      this.playBgm(this.currentScene)
    }
  }

  public setBgmEnabled(on: boolean) {
    this.bgmEnabled = on
    if (!on) this.fadeBgmTo(0, 350, true)
    else if (this.currentScene && this.unlocked) this.playBgm(this.currentScene)
  }

  public setSfxEnabled(on: boolean) {
    this.sfxEnabled = on
  }

  public isAllMuted(): boolean {
    return !this.bgmEnabled && !this.sfxEnabled
  }

  public playBgm(scene: 'home' | 'play') {
    const file = 'bgm_lively_96bpm.mp3'
    if (this.currentScene === scene && this.bgmAudio && this.bgmEnabled && this.unlocked) return
    this.currentScene = scene
    if (!this.bgmEnabled || !this.unlocked) return
    // Keep same lively 96 BPM track playing smoothly across scenes without hard cut
    if (this.bgmAudio && this.currentVol > 0.02) return

    const startNew = () => {
      if (!this.bgmAudio) {
        this.bgmAudio = this.createCtx(this.resolveSrc(file), true)
      } else {
        this.bgmAudio.src = this.resolveSrc(file)
      }
      this.currentVol = 0.01
      try {
        this.bgmAudio.volume = 0.01
        const p = this.bgmAudio.play()
        if (p && typeof p.catch === 'function') p.catch(() => {})
      } catch {
        // ignore
      }
      this.fadeBgmTo(BGM_BASE_VOL, 500, false)
    }

    if (this.bgmAudio && this.currentVol > 0.02) {
      this.fadeBgmTo(0, 350, true, startNew)
    } else {
      startNew()
    }
  }

  public pauseBgm() {
    try {
      this.bgmAudio?.pause()
    } catch {
      // ignore
    }
  }

  public playPetSfx(petId: string) {
    const skin = SKINS_BY_ID[petId] || SKINS_BY_ID.cat
    let sfx: SfxName = 'pet_up'
    if (skin.sfxType === 'cat') sfx = 'pet_cat'
    else if (skin.sfxType === 'dog') sfx = 'pet_dog'
    else if (skin.sfxType === 'pig') sfx = 'pet_pig'
    else sfx = 'pet_up'
    this.playSfx('reveal_pop', false, 1.0)
    this.playSfx(sfx, true, skin.sfxPitchBase)
    if (skin.rarity === 'SR') this.playSfx('reveal_sr', true, 1.0)
    else if (skin.rarity === 'SSR') this.playSfx('reveal_ssr', true, 1.0)
    else if (skin.rarity === 'SP') this.playSfx('reveal_sp', true, 1.0)
  }

  public playSfx(name: SfxName, duckBgm = false, pitchBase = 1.0, exactPitch = false) {
    if (!this.sfxEnabled) return
    this.unlockOnFirstGesture()
    const file = CRISP_SFX_FILE_MAP[name] || `sfx_${name}.mp3`
    const src = this.resolveSrc(file)
    let ctx = this.sfxPool.get(name)
    if (!ctx) {
      ctx = this.createCtx(src, false)
      this.sfxPool.set(name, ctx)
    }

    // Apply exact pitch (e.g. swipe combo scale) or skin.sfxPitchBase with ±5% random pitch jitter
    try {
      const rate = exactPitch ? pitchBase : pitchBase * (0.95 + Math.random() * 0.1)
      if ('playbackRate' in ctx) ctx.playbackRate = Math.max(0.5, Math.min(2.0, rate))
    } catch {
      // ignore
    }

    try {
      ctx.volume = name === 'click' ? 0.55 : 0.85
      if (typeof ctx.stop === 'function') ctx.stop()
      else {
        ctx.pause()
        ctx.currentTime = 0
      }
      const p = ctx.play()
      if (p && typeof p.catch === 'function') p.catch(() => {})
    } catch {
      // ignore
    }

    if (duckBgm || name === 'win' || name === 'hint') {
      this.duckBgm(name === 'win' ? 2800 : 520)
    }
  }

  private duckBgm(holdMs: number) {
    if (!this.bgmAudio || !this.bgmEnabled) return
    this.fadeBgmTo(BGM_DUCK_VOL, 100, false)
    clearTimeout(this.duckTimer)
    this.duckTimer = setTimeout(() => {
      if (this.bgmEnabled) this.fadeBgmTo(BGM_BASE_VOL, 450, false)
    }, holdMs)
  }

  private fadeBgmTo(target: number, durMs: number, pauseAtEnd: boolean, onDone?: () => void) {
    if (!this.bgmAudio) {
      onDone?.()
      return
    }
    clearInterval(this.fadeTimer)
    const steps = Math.max(1, Math.round(durMs / 35))
    const start = this.currentVol
    let i = 0
    this.fadeTimer = setInterval(() => {
      i++
      this.currentVol = start + (target - start) * (i / steps)
      try {
        this.bgmAudio.volume = Math.max(0, Math.min(1, this.currentVol))
      } catch {
        // ignore
      }
      if (i >= steps) {
        clearInterval(this.fadeTimer)
        if (pauseAtEnd) {
          try {
            this.bgmAudio.pause()
          } catch {
            // ignore
          }
        }
        onDone?.()
      }
    }, 35)
  }

  private createCtx(src: string, loop: boolean): any {
    if (this.isWechat) {
      const wxAny = (globalThis as any).wx
      const ctx = wxAny.createInnerAudioContext()
      ctx.src = src
      ctx.loop = loop
      ctx.onError((err: any) => console.error('[WX AUDIO ERROR]', src, err))
      return ctx
    }
    const audio = new Audio(src)
    audio.loop = loop
    return audio
  }
}

export const healingAudio = new HealingAudioManager()
