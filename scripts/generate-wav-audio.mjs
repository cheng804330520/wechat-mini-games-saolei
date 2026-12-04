import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const AUDIO_DIR = path.join(ROOT, 'src', 'static', 'audio')

const SR = 22050 // 22.05kHz mono 16-bit PCM: crisp, warm, tiny file size

function encodeWav(samples) {
  const numSamples = samples.length
  const buf = Buffer.alloc(44 + numSamples * 2)
  buf.write('RIFF', 0)
  buf.writeUInt32LE(36 + numSamples * 2, 4)
  buf.write('WAVE', 8)
  buf.write('fmt ', 12)
  buf.writeUInt32LE(16, 16)
  buf.writeUInt16LE(1, 20) // PCM
  buf.writeUInt16LE(1, 22) // mono
  buf.writeUInt32LE(SR, 24)
  buf.writeUInt32LE(SR * 2, 28)
  buf.writeUInt16LE(2, 32)
  buf.writeUInt16LE(16, 34)
  buf.write('data', 36)
  buf.writeUInt32LE(numSamples * 2, 40)
  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]))
    buf.writeInt16LE(Math.round(s * 32767), 44 + i * 2)
  }
  return buf
}

function addPluck(buf, startSec, freq, durSec, vol = 0.45) {
  const start = Math.floor(startSec * SR)
  const len = Math.floor(durSec * SR)
  for (let i = 0; i < len && start + i < buf.length; i++) {
    const t = i / SR
    const env = Math.min(1, t / 0.008) * Math.exp(-t * (4.5 / durSec))
    const val =
      (Math.sin(2 * Math.PI * freq * t) * 0.72 +
        Math.sin(2 * Math.PI * freq * 2 * t) * 0.22 +
        Math.sin(2 * Math.PI * freq * 3 * t) * 0.06) *
      env *
      vol
    buf[start + i] += val
  }
}

function makeBuf(sec) {
  return new Float32Array(Math.floor(sec * SR))
}

function main() {
  fs.mkdirSync(AUDIO_DIR, { recursive: true })
  // Remove old silent mp3s
  for (const f of fs.readdirSync(AUDIO_DIR)) {
    if (f.endsWith('.mp3')) fs.unlinkSync(path.join(AUDIO_DIR, f))
  }

  // 1. bgm_home.wav: 4.8s cheerful kalimba loop
  const home = makeBuf(4.8)
  const homeNotes = [523.25, 659.25, 783.99, 659.25, 880, 783.99, 659.25, 587.33, 523.25, 659.25, 783.99, 1046.5, 880, 783.99, 659.25, 587.33]
  homeNotes.forEach((f, i) => addPluck(home, i * 0.3, f, 0.38, 0.28))

  // 2. bgm_play.wav: 4.8s gentle Lo-Fi chords
  const play = makeBuf(4.8)
  const chords = [
    [261.63, 329.63, 392.0, 493.88],
    [220.0, 261.63, 329.63, 392.0],
    [174.61, 220.0, 261.63, 329.63],
    [196.0, 246.94, 293.66, 392.0]
  ]
  chords.forEach((ch, ci) => {
    ch.forEach((f, ni) => addPluck(play, ci * 1.2 + ni * 0.04, f, 1.15, 0.16))
  })

  // 3. sfx_x.wav: wooden bubble pop
  const sfxX = makeBuf(0.14)
  for (let i = 0; i < sfxX.length; i++) {
    const t = i / SR
    const freq = 420 + 280 * Math.exp(-t * 35)
    sfxX[i] = Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 28) * 0.55
  }

  // 4. sfx_deal.wav: rising marimba arpeggio
  const sfxDeal = makeBuf(0.42)
  ;[523.25, 587.33, 659.25, 783.99].forEach((f, i) => addPluck(sfxDeal, i * 0.07, f, 0.2, 0.38))

  // 5. Pet reveal chimes
  const sfxCat = makeBuf(0.32)
  addPluck(sfxCat, 0, 659.25, 0.16, 0.45)
  addPluck(sfxCat, 0.08, 987.77, 0.24, 0.45)

  const sfxPig = makeBuf(0.32)
  addPluck(sfxPig, 0, 587.33, 0.16, 0.45)
  addPluck(sfxPig, 0.08, 880.0, 0.24, 0.45)

  const sfxDog = makeBuf(0.32)
  addPluck(sfxDog, 0, 523.25, 0.16, 0.45)
  addPluck(sfxDog, 0.08, 783.99, 0.24, 0.45)

  const sfxDuck = makeBuf(0.32)
  addPluck(sfxDuck, 0, 698.46, 0.16, 0.45)
  addPluck(sfxDuck, 0.08, 1046.5, 0.24, 0.45)

  // 6. sfx_err.wav: gentle low boop
  const sfxErr = makeBuf(0.28)
  addPluck(sfxErr, 0, 220, 0.14, 0.45)
  addPluck(sfxErr, 0.1, 175, 0.18, 0.45)

  // 7. sfx_win.wav: bright victory chord
  const sfxWin = makeBuf(0.75)
  ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => addPluck(sfxWin, i * 0.08, f, 0.45, 0.38))

  // 8. sfx_coin.wav: crisp coin ding
  const sfxCoin = makeBuf(0.28)
  addPluck(sfxCoin, 0, 1174.66, 0.1, 0.4)
  addPluck(sfxCoin, 0.07, 1567.98, 0.2, 0.42)

  const files = [
    ['bgm_home.wav', home],
    ['bgm_play.wav', play],
    ['sfx_x.wav', sfxX],
    ['sfx_deal.wav', sfxDeal],
    ['sfx_pet_cat.wav', sfxCat],
    ['sfx_pet_pig.wav', sfxPig],
    ['sfx_pet_dog.wav', sfxDog],
    ['sfx_pet_duck.wav', sfxDuck],
    ['sfx_err.wav', sfxErr],
    ['sfx_win.wav', sfxWin],
    ['sfx_coin.wav', sfxCoin]
  ]

  let total = 0
  for (const [name, data] of files) {
    const wav = encodeWav(data)
    fs.writeFileSync(path.join(AUDIO_DIR, name), wav)
    total += wav.length
  }
  console.log(`Generated ${files.length} real WAV audio files (${(total / 1024).toFixed(1)} KB total)`)
}

main()
