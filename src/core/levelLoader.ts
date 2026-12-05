import rawLevels300 from '@/data/levels_300.json'
import type { LevelData } from './types'

interface RawLevelItem {
  level: number
  size: number
  difficulty: string
  isBoss: boolean
  regions: number[][]
  solution: [number, number][]
}

const rawList = (rawLevels300 as unknown as { levels: RawLevelItem[] }).levels

export const TOTAL_LEVELS = rawList.length // 300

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
  const sevenLevels = allLevels.filter((lv) => lv.size === 7)
  const idx = key % sevenLevels.length
  return sevenLevels[idx] || allLevels[0]
}
