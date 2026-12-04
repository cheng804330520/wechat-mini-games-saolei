import pack001 from '@/data/pack_001.json'
import type { LevelData } from './types'

const mainLevels = pack001 as unknown as LevelData[]
const subPackCache: Record<number, LevelData[]> = {}

export function getMainLevelSync(id: number): LevelData | null {
  const clamped = Math.max(1, Math.min(500, id))
  if (clamped <= 100) return mainLevels[clamped - 1]
  return null
}

export async function getLevelById(id: number): Promise<LevelData> {
  const clamped = Math.max(1, Math.min(500, id))
  if (clamped <= 100) {
    return mainLevels[clamped - 1]
  }
  const packIndex = Math.ceil(clamped / 100) // 2..5
  if (!subPackCache[packIndex]) {
    if (packIndex === 2) {
      subPackCache[2] = (await import('@/subpackages/levels/pack_002.json')).default as unknown as LevelData[]
    } else if (packIndex === 3) {
      subPackCache[3] = (await import('@/subpackages/levels/pack_003.json')).default as unknown as LevelData[]
    } else if (packIndex === 4) {
      subPackCache[4] = (await import('@/subpackages/levels/pack_004.json')).default as unknown as LevelData[]
    } else {
      subPackCache[5] = (await import('@/subpackages/levels/pack_005.json')).default as unknown as LevelData[]
    }
  }
  return subPackCache[packIndex][(clamped - 1) % 100]
}

export function getTodayKey(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}${m}${day}`
}

// Deterministic 7x7 level from YYYYMMDD seed
export function getDailyLevel(): LevelData {
  const key = Number(getTodayKey())
  const sevenLevels = mainLevels.filter((lv) => lv.size === 7)
  const idx = key % sevenLevels.length
  return sevenLevels[idx]
}
