import rawLevels1000 from '@/data/levels_1000.json'
import type { LevelData } from './types'

interface RawLevelItem {
  level: number
  size: number
  difficulty: string
  isBoss: boolean
  regions: number[][]
  solution: [number, number][]
}

const rawList = (rawLevels1000 as unknown as { levels: RawLevelItem[] }).levels

export const TOTAL_LEVELS = rawList.length // 1000

const allLevels: LevelData[] = rawList.map((item) => ({
  id: item.level,
  size: item.size,
  seed: item.level * 1009,
  relax: item.difficulty === '轻松' || item.difficulty === '放松',
  isBoss: !!item.isBoss,
  difficulty: item.difficulty,
  regions: item.regions,
  solution: item.solution
}))

export function getMainLevelSync(id: number): LevelData | null {
  if (id > TOTAL_LEVELS) {
    // Gracefully cycle master/legendary levels (801..1000) after clearing level 1000
    const poolStart = Math.max(0, TOTAL_LEVELS - 200)
    const idx = poolStart + ((id - 1) % (TOTAL_LEVELS - poolStart))
    return allLevels[idx] || allLevels[TOTAL_LEVELS - 1]
  }
  const clamped = Math.max(1, Math.min(TOTAL_LEVELS, id))
  return allLevels[clamped - 1] || allLevels[0]
}

export async function getLevelById(id: number): Promise<LevelData> {
  return getMainLevelSync(id)!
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
  const hardLevels = allLevels.filter((lv) => lv.size === 7 || lv.size === 8)
  const idx = key % hardLevels.length
  return hardLevels[idx] || allLevels[0]
}
