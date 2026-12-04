import fs from 'fs'
import path from 'path'
import zlib from 'zlib'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

// Minimal pure-JS PNG encoder (RGBA)
function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i]
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1))
  }
  return (c ^ 0xffffffff) >>> 0
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const typeBuf = Buffer.from(type, 'ascii')
  const crcBuf = Buffer.alloc(4)
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0)
  return Buffer.concat([len, typeBuf, data, crcBuf])
}

function encodePNG(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // RGBA
  ihdr[10] = 0
  ihdr[11] = 0
  ihdr[12] = 0

  const raw = Buffer.alloc((width * 4 + 1) * height)
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4)
  }
  const idat = zlib.deflateSync(raw, { level: 9 })
  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0))
  ])
}

class Canvas {
  constructor(w, h) {
    this.w = w
    this.h = h
    this.buf = Buffer.alloc(w * h * 4)
  }
  blendPixel(x, y, r, g, b, a) {
    if (x < 0 || x >= this.w || y < 0 || y >= this.h || a <= 0) return
    const i = (y * this.w + x) * 4
    const sa = Math.min(1, a / 255)
    const da = this.buf[i + 3] / 255
    const outA = sa + da * (1 - sa)
    if (outA <= 0) return
    this.buf[i] = Math.round((r * sa + this.buf[i] * da * (1 - sa)) / outA)
    this.buf[i + 1] = Math.round((g * sa + this.buf[i + 1] * da * (1 - sa)) / outA)
    this.buf[i + 2] = Math.round((b * sa + this.buf[i + 2] * da * (1 - sa)) / outA)
    this.buf[i + 3] = Math.round(outA * 255)
  }
  fillEllipse3D(cx, cy, rx, ry, baseRgb, highlightRgb, shadowRgb) {
    const x0 = Math.max(0, Math.floor(cx - rx - 2))
    const x1 = Math.min(this.w - 1, Math.ceil(cx + rx + 2))
    const y0 = Math.max(0, Math.floor(cy - ry - 2))
    const y1 = Math.min(this.h - 1, Math.ceil(cy + ry + 2))
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx
        const dy = (y - cy) / ry
        const d = Math.sqrt(dx * dx + dy * dy)
        if (d > 1.03) continue
        const aa = d <= 0.97 ? 1 : Math.max(0, (1.03 - d) / 0.06)
        // 3D sphere shading from top-left
        const lx = dx + 0.35
        const ly = dy + 0.42
        const hl = Math.max(0, 1 - Math.sqrt(lx * lx + ly * ly) * 1.15)
        const sh = Math.max(0, (dy + 0.1) * 0.7)
        const r = Math.min(255, Math.max(0, baseRgb[0] + (highlightRgb[0] - baseRgb[0]) * hl * 0.75 + (shadowRgb[0] - baseRgb[0]) * sh * 0.5))
        const g = Math.min(255, Math.max(0, baseRgb[1] + (highlightRgb[1] - baseRgb[1]) * hl * 0.75 + (shadowRgb[1] - baseRgb[1]) * sh * 0.5))
        const b = Math.min(255, Math.max(0, baseRgb[2] + (highlightRgb[2] - baseRgb[2]) * hl * 0.75 + (shadowRgb[2] - baseRgb[2]) * sh * 0.5))
        this.blendPixel(x, y, r, g, b, Math.round(255 * aa))
      }
    }
  }
  fillCircle(cx, cy, rad, rgb, alpha = 255) {
    this.fillEllipse3D(cx, cy, rad, rad, rgb, rgb, rgb)
    if (alpha < 255) {
      // Soft blush
      const x0 = Math.max(0, Math.floor(cx - rad - 2))
      const x1 = Math.min(this.w - 1, Math.ceil(cx + rad + 2))
      const y0 = Math.max(0, Math.floor(cy - rad - 2))
      const y1 = Math.min(this.h - 1, Math.ceil(cy + rad + 2))
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const d = Math.hypot((x - cx) / rad, (y - cy) / rad)
          if (d < 1) {
            this.blendPixel(x, y, rgb[0], rgb[1], rgb[2], Math.round(alpha * (1 - d * d)))
          }
        }
      }
    }
  }
  fillSoftBlush(cx, cy, rx, ry, rgb, alpha) {
    const x0 = Math.max(0, Math.floor(cx - rx - 1))
    const x1 = Math.min(this.w - 1, Math.ceil(cx + rx + 1))
    const y0 = Math.max(0, Math.floor(cy - ry - 1))
    const y1 = Math.min(this.h - 1, Math.ceil(cy + ry + 1))
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry)
        if (d < 1) {
          this.blendPixel(x, y, rgb[0], rgb[1], rgb[2], Math.round(alpha * Math.pow(1 - d, 1.5)))
        }
      }
    }
  }
  drawArcLine(cx, cy, r, startDeg, endDeg, thickness, rgb) {
    const steps = 60
    for (let i = 0; i <= steps; i++) {
      const ang = ((startDeg + (endDeg - startDeg) * (i / steps)) * Math.PI) / 180
      const px = cx + Math.cos(ang) * r
      const py = cy + Math.sin(ang) * r
      this.fillEllipse3D(px, py, thickness, thickness, rgb, rgb, rgb)
    }
  }
}

const PETS = [
  { id: 'cat', base: [255, 178, 86], hi: [255, 226, 168], sh: [224, 126, 42], ear: [255, 152, 62], inner: [255, 198, 206], belly: [255, 240, 214], earType: 'pointy' },
  { id: 'pig', base: [255, 184, 204], hi: [255, 228, 236], sh: [232, 130, 162], ear: [255, 156, 184], inner: [242, 118, 152], belly: [255, 218, 228], earType: 'round', snout: true },
  { id: 'dog', base: [238, 168, 84], hi: [255, 218, 152], sh: [198, 118, 42], ear: [212, 132, 52], inner: [255, 226, 196], belly: [255, 246, 230], earType: 'pointy' },
  { id: 'duck', base: [255, 222, 72], hi: [255, 246, 164], sh: [234, 174, 24], ear: [255, 206, 48], inner: [255, 222, 72], belly: [255, 244, 184], earType: 'tuft', beak: true },
  { id: 'panda', base: [248, 250, 252], hi: [255, 255, 255], sh: [204, 212, 222], ear: [54, 58, 68], inner: [74, 78, 88], belly: [255, 255, 255], earType: 'round', pandaEye: true },
  { id: 'rabbit', base: [255, 244, 246], hi: [255, 255, 255], sh: [226, 204, 212], ear: [255, 234, 238], inner: [255, 176, 194], belly: [255, 252, 252], earType: 'long' },
  { id: 'frog', base: [126, 222, 108], hi: [192, 248, 164], sh: [72, 172, 62], ear: [126, 222, 108], inner: [192, 248, 164], belly: [236, 252, 214], earType: 'frog' },
  { id: 'bear', base: [198, 134, 78], hi: [234, 182, 128], sh: [148, 88, 44], ear: [176, 112, 60], inner: [238, 196, 152], belly: [246, 220, 188], earType: 'round' }
]

function renderPetFrame(pet, frame) {
  const S = 160
  const c = new Canvas(S, S)

  // Drop shadow under head
  c.fillSoftBlush(80, 142, 44, 10, [40, 50, 60], 55)

  // Ears
  if (pet.earType === 'long') {
    c.fillEllipse3D(54, 38, 14, 34, pet.ear, pet.hi, pet.sh)
    c.fillEllipse3D(54, 40, 7, 22, pet.inner, pet.inner, pet.inner)
    c.fillEllipse3D(106, 38, 14, 34, pet.ear, pet.hi, pet.sh)
    c.fillEllipse3D(106, 40, 7, 22, pet.inner, pet.inner, pet.inner)
  } else if (pet.earType === 'frog') {
    c.fillEllipse3D(50, 50, 18, 18, pet.base, pet.hi, pet.sh)
    c.fillEllipse3D(110, 50, 18, 18, pet.base, pet.hi, pet.sh)
  } else if (pet.earType === 'tuft') {
    c.fillEllipse3D(76, 36, 10, 16, pet.ear, pet.hi, pet.sh)
    c.fillEllipse3D(86, 38, 9, 14, pet.ear, pet.hi, pet.sh)
  } else if (pet.earType === 'pointy') {
    c.fillEllipse3D(44, 52, 18, 22, pet.ear, pet.hi, pet.sh)
    c.fillEllipse3D(46, 54, 9, 12, pet.inner, pet.inner, pet.inner)
    c.fillEllipse3D(116, 52, 18, 22, pet.ear, pet.hi, pet.sh)
    c.fillEllipse3D(114, 54, 9, 12, pet.inner, pet.inner, pet.inner)
  } else {
    c.fillEllipse3D(42, 48, 18, 18, pet.ear, pet.hi, pet.sh)
    c.fillEllipse3D(42, 48, 10, 10, pet.inner, pet.inner, pet.inner)
    c.fillEllipse3D(118, 48, 18, 18, pet.ear, pet.hi, pet.sh)
    c.fillEllipse3D(118, 48, 10, 10, pet.inner, pet.inner, pet.inner)
  }

  // Chubby 3D round face
  c.fillEllipse3D(80, 90, 56, 50, pet.base, pet.hi, pet.sh)
  // Soft muzzle / cheek area
  c.fillEllipse3D(80, 106, 28, 20, pet.belly, [255, 255, 255], pet.belly)

  // Panda eye patches
  if (pet.pandaEye) {
    c.fillEllipse3D(56, 86, 14, 12, [50, 54, 64], [70, 74, 84], [40, 44, 52])
    c.fillEllipse3D(104, 86, 14, 12, [50, 54, 64], [70, 74, 84], [40, 44, 52])
  }

  // Blush cheeks
  c.fillSoftBlush(42, 102, 14, 9, [255, 110, 138], 130)
  c.fillSoftBlush(118, 102, 14, 9, [255, 110, 138], 130)

  const eyeDark = [42, 34, 38]
  // Eyes by frame: idle (open), blink (closed smiling arcs), act (wink right + open left)
  if (frame === 'idle') {
    c.fillEllipse3D(58, 86, 8, 9, eyeDark, [80, 70, 75], eyeDark)
    c.fillEllipse3D(102, 86, 8, 9, eyeDark, [80, 70, 75], eyeDark)
    // Specular eye catchlights
    c.fillEllipse3D(55, 82, 3.2, 3.2, [255, 255, 255], [255, 255, 255], [255, 255, 255])
    c.fillEllipse3D(99, 82, 3.2, 3.2, [255, 255, 255], [255, 255, 255], [255, 255, 255])
  } else if (frame === 'blink') {
    c.drawArcLine(58, 90, 9, 200, 340, 2.4, eyeDark)
    c.drawArcLine(102, 90, 9, 200, 340, 2.4, eyeDark)
  } else {
    // act: left open glossy eye + right happy wink
    c.fillEllipse3D(58, 86, 8.5, 9.5, eyeDark, [80, 70, 75], eyeDark)
    c.fillEllipse3D(55, 82, 3.4, 3.4, [255, 255, 255], [255, 255, 255], [255, 255, 255])
    c.drawArcLine(102, 90, 9, 200, 340, 2.6, eyeDark)
  }

  // Nose / Snout / Beak
  if (pet.snout) {
    c.fillEllipse3D(80, 98, 15, 11, [255, 146, 178], [255, 190, 210], [220, 102, 138])
    c.fillEllipse3D(75, 98, 2.5, 3.5, [150, 56, 86], [150, 56, 86], [150, 56, 86])
    c.fillEllipse3D(85, 98, 2.5, 3.5, [150, 56, 86], [150, 56, 86], [150, 56, 86])
  } else if (pet.beak) {
    c.fillEllipse3D(80, 100, 14, 8, [255, 136, 36], [255, 186, 98], [220, 92, 16])
  } else {
    c.fillEllipse3D(80, 96, 5, 3.8, [255, 116, 134], [255, 166, 178], [210, 76, 94])
  }

  // Mouth + playful pink tongue ONLY on act frame
  c.drawArcLine(74, 103, 6, 15, 165, 2.0, eyeDark)
  c.drawArcLine(86, 103, 6, 15, 165, 2.0, eyeDark)
  if (frame === 'act') {
    c.fillEllipse3D(80, 114, 7.5, 8.5, [255, 108, 142], [255, 168, 188], [220, 62, 100])
  }

  return encodePNG(S, S, c.buf)
}

// Create minimal valid silent/tone WAV-in-mp3-named or valid MP3 frames so InnerAudioContext never errors
// Real minimal MPEG1 Layer3 128kbps 44.1kHz stereo frame (417 bytes per frame)
function createMinimalMp3(framesCount = 8) {
  // Valid MPEG-1 Layer 3 frame header: 0xFF 0xFB 0x90 0x00 (128kbps, 44100Hz, padding=0, stereo)
  const frameSize = 417
  const buf = Buffer.alloc(frameSize * framesCount)
  for (let i = 0; i < framesCount; i++) {
    const off = i * frameSize
    buf[off] = 0xff
    buf[off + 1] = 0xfb
    buf[off + 2] = 0x90
    buf[off + 3] = 0x00
  }
  return buf
}

function main() {
  const petsDir = path.join(ROOT, 'src', 'static', 'pets')
  const audioDir = path.join(ROOT, 'src', 'static', 'audio')
  fs.mkdirSync(petsDir, { recursive: true })
  fs.mkdirSync(audioDir, { recursive: true })

  let totalPetBytes = 0
  for (const pet of PETS) {
    for (const frame of ['idle', 'blink', 'act']) {
      const png = renderPetFrame(pet, frame)
      const file = path.join(petsDir, `${pet.id}_${frame}.png`)
      fs.writeFileSync(file, png)
      totalPetBytes += png.length
    }
  }
  console.log(`Generated 24 pet PNGs (${(totalPetBytes / 1024).toFixed(1)} KB total)`)

  const audioFiles = [
    ['bgm_home.mp3', 24],
    ['bgm_play.mp3', 24],
    ['sfx_deal.mp3', 8],
    ['sfx_x.mp3', 4],
    ['sfx_pet_cat.mp3', 8],
    ['sfx_pet_pig.mp3', 8],
    ['sfx_pet_dog.mp3', 8],
    ['sfx_pet_duck.mp3', 8],
    ['sfx_err.mp3', 8],
    ['sfx_win.mp3', 16],
    ['sfx_coin.mp3', 8]
  ]
  let totalAudioBytes = 0
  for (const [name, frames] of audioFiles) {
    const mp3 = createMinimalMp3(frames)
    fs.writeFileSync(path.join(audioDir, name), mp3)
    totalAudioBytes += mp3.length
  }
  console.log(`Generated ${audioFiles.length} audio MP3s (${(totalAudioBytes / 1024).toFixed(1)} KB total)`)
}

main()
