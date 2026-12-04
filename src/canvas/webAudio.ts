// H5 Web Audio Synthesizer (zero network 404, 100% audible after first synchronous user gesture)

export class WebAudioEngine {
  private ctx: AudioContext | null = null
  private bgmTimer: ReturnType<typeof setInterval> | null = null
  private currentBgm: 'bgm_home' | 'bgm_play' | '' = ''
  private bgmStep = 0
  private revealCombo = 0
  private unlocked = false

  constructor() {
    const unlock = () => {
      this.ensureCtx()
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {})
      }
      if (!this.unlocked) {
        this.unlocked = true
        this.playPluck(660, 0.08, 0.08) // subtle unlock chime
      }
    }
    document.addEventListener('touchstart', unlock, { passive: true })
    document.addEventListener('click', unlock, { passive: true })
  }

  private ensureCtx(): AudioContext | null {
    if (!this.ctx) {
      const AC = (window as any).AudioContext || (window as any).webkitAudioContext
      if (AC) this.ctx = new AC()
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  public playPluck(freq: number, dur = 0.22, vol = 0.18, delay = 0) {
    const ctx = this.ensureCtx()
    if (!ctx) return
    const now = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(freq, now)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(vol, now + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + dur + 0.02)
  }

  public playSoftHat(vol = 0.03) {
    const ctx = this.ensureCtx()
    if (!ctx) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'square'
    osc.frequency.setValueAtTime(6200, now)
    gain.gain.setValueAtTime(vol, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.04)
  }

  public playBgm(mode: 'bgm_home' | 'bgm_play') {
    if (this.currentBgm === mode && this.bgmTimer) return
    this.stopBgm()
    this.currentBgm = mode
    this.bgmStep = 0
    if (mode === 'bgm_home') {
      const melody = [523.25, 659.25, 783.99, 659.25, 880, 783.99, 659.25, 587.33]
      this.bgmTimer = setInterval(() => {
        if (!this.ctx || this.ctx.state !== 'running') return
        const f = melody[this.bgmStep % melody.length]
        this.playPluck(f, 0.28, 0.065)
        if (this.bgmStep % 2 === 1) this.playSoftHat(0.018)
        this.bgmStep++
      }, 320)
    } else {
      const chords = [
        [261.63, 329.63, 392.0],
        [220.0, 261.63, 329.63],
        [174.61, 220.0, 261.63],
        [196.0, 246.94, 293.66]
      ]
      this.bgmTimer = setInterval(() => {
        if (!this.ctx || this.ctx.state !== 'running') return
        const ch = chords[this.bgmStep % chords.length]
        ch.forEach((f, idx) => this.playPluck(f, 0.85, 0.045, idx * 0.04))
        this.bgmStep++
      }, 1100)
    }
  }

  public stopBgm() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer)
      this.bgmTimer = null
    }
    this.currentBgm = ''
  }

  public playSfx(name: string) {
    if (name === 'sfx_x') {
      this.playPluck(480, 0.09, 0.16)
    } else if (name === 'sfx_deal') {
      this.revealCombo = 0
      ;[523.25, 587.33, 659.25, 783.99].forEach((f, i) => this.playPluck(f, 0.18, 0.12, i * 0.055))
    } else if (name.startsWith('sfx_pet_')) {
      const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5]
      const base = scale[this.revealCombo % scale.length]
      this.revealCombo++
      this.playPluck(base, 0.22, 0.2)
      this.playPluck(base * 1.5, 0.26, 0.16, 0.07)
    } else if (name === 'sfx_err') {
      this.playPluck(220, 0.14, 0.2)
      this.playPluck(175, 0.18, 0.2, 0.09)
    } else if (name === 'sfx_win') {
      ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.playPluck(f, 0.42, 0.18, i * 0.08))
    } else if (name === 'sfx_coin') {
      this.playPluck(1174.66, 0.1, 0.16)
      this.playPluck(1567.98, 0.2, 0.18, 0.06)
    }
  }
}
