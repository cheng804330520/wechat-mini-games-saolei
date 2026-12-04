import type { CellActionResult, CellState, LevelData } from './types'

export class GameEngine {
  public level: LevelData
  public board: CellState[][]
  public hearts: number
  public maxHearts = 2
  public history: CellState[][][] = []
  private solutionSet: Set<string>

  constructor(level: LevelData) {
    this.level = level
    this.hearts = this.maxHearts
    this.board = Array.from({ length: level.size }, () => new Array<CellState>(level.size).fill(0))
    this.solutionSet = new Set(level.solution.map(([r, c]) => `${r},${c}`))
  }

  public cloneBoard(): CellState[][] {
    return this.board.map((row) => row.slice())
  }

  public pushSnapshot(): void {
    this.history.push(this.cloneBoard())
    if (this.history.length > 60) this.history.shift()
  }

  public undo(): boolean {
    const prev = this.history.pop()
    if (!prev) return false
    // Locked revealed pets (2) are preserved even on undo
    for (let r = 0; r < this.level.size; r++) {
      for (let c = 0; c < this.level.size; c++) {
        if (this.board[r][c] !== 2) {
          this.board[r][c] = prev[r][c] === 2 ? 0 : prev[r][c]
        }
      }
    }
    return true
  }

  public getFoundCount(): number {
    let count = 0
    for (let r = 0; r < this.level.size; r++) {
      for (let c = 0; c < this.level.size; c++) {
        if (this.board[r][c] === 2) count++
      }
    }
    return count
  }

  public isWon(): boolean {
    return this.getFoundCount() === this.level.size
  }

  // Fool-proof check: block marking X on the last remaining cell of a region that has no pet yet
  private isLastCellOfUnfoundRegion(r: number, c: number): boolean {
    const reg = this.level.regions[r][c]
    let uncrossed = 0
    for (let i = 0; i < this.level.size; i++) {
      for (let j = 0; j < this.level.size; j++) {
        if (this.level.regions[i][j] !== reg) continue
        if (this.board[i][j] === 2) return false // region already found pet
        if (this.board[i][j] === 0) uncrossed++
      }
    }
    return uncrossed <= 1
  }

  // Single tap or drag paint: ONLY toggles Empty <-> Manual X, never auto-marks other cells
  public setCellX(r: number, c: number, targetX: boolean, recordSnapshot = true): CellActionResult {
    const cur = this.board[r][c]
    if (cur === 2) return { type: 'noop' }

    if (targetX) {
      if (cur === 1) return { type: 'noop' }
      if (this.isLastCellOfUnfoundRegion(r, c)) {
        return {
          type: 'blocked_last_cell',
          regionId: this.level.regions[r][c],
          message: '还有1只宠物没找到，不应全部排除（双击可翻开）'
        }
      }
      if (recordSnapshot) this.pushSnapshot()
      this.board[r][c] = 1
      return { type: 'marked_x' }
    } else {
      if (cur === 0) return { type: 'noop' }
      if (recordSnapshot) this.pushSnapshot()
      this.board[r][c] = 0
      return { type: 'erased_x' }
    }
  }

  // Double tap (<= 280ms): reveal verification against level.solution
  public revealCell(r: number, c: number): CellActionResult {
    if (this.board[r][c] === 2) return { type: 'noop' }

    if (this.solutionSet.has(`${r},${c}`)) {
      this.board[r][c] = 2
      if (this.isWon()) {
        return { type: 'won' }
      }
      return { type: 'revealed_ok' }
    } else {
      this.hearts = Math.max(0, this.hearts - 1)
      return {
        type: 'revealed_err',
        message: '这里没有宠物哦！（红心 -1）'
      }
    }
  }

  // Hint: ONLY point out an unfound pet cell + reason, NEVER auto-reveal it
  public getHint(): { cell: [number, number]; reason: string } | null {
    for (const [r, c] of this.level.solution) {
      if (this.board[r][c] !== 2) {
        return {
          cell: [r, c],
          reason: `观察第 ${r + 1} 行第 ${c + 1} 列，这只萌宠就藏在脉冲高亮格里（快速双击翻开）！`
        }
      }
    }
    return null
  }

  public revive(): void {
    this.hearts = this.maxHearts
  }
}
