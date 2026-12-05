export type CellState = 0 | 1 | 2 // 0 = empty, 1 = manual X, 2 = revealed pet (locked)

export interface LevelData {
  id: number
  size: number
  seed: number
  relax: boolean
  isBoss?: boolean
  difficulty?: string
  regions: number[][]
  solution: [number, number][]
}

export interface PetSkin {
  id: string
  name: string
  price: number
  sfx: string
  hasBlink?: boolean
}

export interface BgTheme {
  id: string
  name: string
  color: string
}

export interface RegionColorToken {
  id: number
  name: string
  main: string
  edge: string
  patternClass: string
}

export interface TutorialStep {
  stepIndex: number
  totalSteps: number
  text: string
  action: 'reveal' | 'markX'
  highlightCells: [number, number][]
  dashedCells?: [number, number][]
  fingerCell?: [number, number]
}

export interface CellActionResult {
  type: 'noop' | 'marked_x' | 'erased_x' | 'blocked_last_cell' | 'revealed_ok' | 'revealed_err' | 'won'
  regionId?: number
  message?: string
}
