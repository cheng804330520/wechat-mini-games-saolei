import { getColorName } from './hintEngine'
import type { CellState, LevelData, TutorialStep } from './types'

export class TutorialEngine {
  private level: LevelData
  public skipped = false

  constructor(level: LevelData) {
    this.level = level
  }

  public skip(): void {
    this.skipped = true
  }

  public getCurrentStep(board: CellState[][]): TutorialStep | null {
    if (this.skipped) return null
    const id = this.level.id
    if (id === 1) return this.getLevel1Step(board)
    if (id === 2) return this.getLevel2Step(board)
    if (id === 3) return this.getLevel3Step(board)
    if (id === 4) return this.getLevel4Step(board)
    if (id === 6) return this.getMilestoneRowLockStep(board)
    if (id === 10) return this.getMilestoneSharedNeighborStep(board)
    return null
  }

  // Level 1 (4x4, 4-step interactive tutorial)
  private getLevel1Step(board: CellState[][]): TutorialStep | null {
    // Step 1: Single cell (2,0)
    if (board[2][0] !== 2) {
      const c1 = getColorName(this.level.regions[2][0])
      return {
        stepIndex: 1,
        totalSteps: 4,
        text: `单格颜色必有猫！快速双击${c1}方块翻开它`,
        action: 'reveal',
        highlightCells: [[2, 0]],
        fingerCell: [2, 0]
      }
    }
    // Step 2: Mark X on 5 surrounding/row/col cells around (2,0)
    const step2Targets: [number, number][] = [[1, 0], [1, 1], [2, 1], [3, 0], [3, 1]]
    const allMarked = step2Targets.every(([r, c]) => board[r][c] === 1 || board[r][c] === 2)
    if (!allMarked && board[3][2] !== 2) {
      return {
        stepIndex: 2,
        totalSteps: 4,
        text: '同行/同列/周围8格不能有猫，单击或按住滑动划 × 排除虚线格',
        action: 'markX',
        highlightCells: [],
        dashedCells: step2Targets
      }
    }
    // Step 3: Unique cell (3,2)
    if (board[3][2] !== 2) {
      const c3 = getColorName(this.level.regions[3][2])
      return {
        stepIndex: 3,
        totalSteps: 4,
        text: `${c3}只剩这 1 个空位了！快速双击翻开第 2 只猫猫`,
        action: 'reveal',
        highlightCells: [[3, 2]],
        fingerCell: [3, 2]
      }
    }
    // Step 4: Safe cell (0,1)
    if (board[0][1] !== 2) {
      const c4 = getColorName(this.level.regions[0][1])
      return {
        stepIndex: 4,
        totalSteps: 4,
        text: `顶行${c4}唯一安全格就是它！双击翻开，最后 1 只交给你啦~`,
        action: 'reveal',
        highlightCells: [[0, 1]],
        fingerCell: [0, 1]
      }
    }
    return null
  }

  // Level 2 (5x5): highlight single-cell breakthrough
  private getLevel2Step(board: CellState[][]): TutorialStep | null {
    const n = this.level.size
    const cellsByReg: [number, number][][] = Array.from({ length: n }, () => [])
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        cellsByReg[this.level.regions[r][c]].push([r, c])
      }
    }
    const singleReg = cellsByReg.find((cells) => cells.length === 1)
    if (!singleReg) return null
    const [sr, sc] = singleReg[0]
    if (board[sr][sc] === 2) return null
    return {
      stepIndex: 1,
      totalSteps: 1,
      text: '先找单格突破口！快速双击翻开后，剩下的交给你独立推理~',
      action: 'reveal',
      highlightCells: [[sr, sc]],
      fingerCell: [sr, sc]
    }
  }

  // Level 3 (5x5, no single cell): teach Column Lock
  private getLevel3Step(board: CellState[][]): TutorialStep | null {
    if (board[0][0] === 2) return null
    const colOthers: [number, number][] = [[2, 0], [3, 0], [4, 0]]
    const done = colOthers.every(([r, c]) => board[r][c] === 1)
    if (done) return null
    const cname = getColorName(this.level.regions[0][0])
    return {
      stepIndex: 1,
      totalSteps: 1,
      text: `新技巧「区块锁列」：左上${cname}全在第1列，先把第1列其余3格划 × 排除！`,
      action: 'markX',
      highlightCells: [[0, 0], [1, 0]],
      dashedCells: colOthers
    }
  }

  // Level 4 (6x6, no single cell): teach Row Lock
  private getLevel4Step(board: CellState[][]): TutorialStep | null {
    if (board[0][4] === 2) return null
    const rowOthers: [number, number][] = [[0, 0], [0, 1], [0, 2], [0, 3]]
    const done = rowOthers.every(([r, c]) => board[r][c] === 1)
    if (done) return null
    const cname = getColorName(this.level.regions[0][4])
    return {
      stepIndex: 1,
      totalSteps: 1,
      text: `新技巧「区块锁行」：右上${cname}全在第1行，先把第1行其余4格划 × 排除！`,
      action: 'markX',
      highlightCells: [[0, 4], [0, 5]],
      dashedCells: rowOthers
    }
  }

  // Level 6 (7x7): detect any region locked in one row/col or smallest region
  private getMilestoneRowLockStep(board: CellState[][]): TutorialStep | null {
    const n = this.level.size
    const cellsByReg: [number, number][][] = Array.from({ length: n }, () => [])
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        cellsByReg[this.level.regions[r][c]].push([r, c])
      }
    }
    const foundAny = board.some((row) => row.some((v) => v === 2))
    if (foundAny) return null
    const smallest = cellsByReg.slice().sort((a, b) => a.length - b.length)[0]
    return {
      stepIndex: 1,
      totalSteps: 1,
      text: '7×7大盘破局：优先观察格数最少的色块，划 × 排除同行/同列冲突格！',
      action: 'markX',
      highlightCells: smallest
    }
  }

  // Level 10 (8x8): shared neighbor exclusion tip
  private getMilestoneSharedNeighborStep(board: CellState[][]): TutorialStep | null {
    const foundAny = board.some((row) => row.some((v) => v === 2))
    if (foundAny) return null
    return {
      stepIndex: 1,
      totalSteps: 1,
      text: '8×8大师实战：找出格数最少的色块，利用「共享邻格排除」逐步缩圈！',
      action: 'markX',
      highlightCells: []
    }
  }
}
