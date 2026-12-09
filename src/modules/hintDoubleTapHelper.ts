/**
 * Hint Highlight Cell Double-Tap Helper (v1.5.0 Plan A)
 * Allows players to double-tap the highlighted target cell directly while the
 * logic hint overlay is active, triggering the exact same action as "快速应用".
 */

export interface GridCell {
  row: number;
  col: number;
}

export class HintDoubleTapHelper {
  private lastRow = -1;
  private lastCol = -1;
  private lastTapAt = 0;
  private readonly maxIntervalMs: number;

  constructor(maxIntervalMs = 380) {
    this.maxIntervalMs = maxIntervalMs;
  }

  public reset(): void {
    this.lastRow = -1;
    this.lastCol = -1;
    this.lastTapAt = 0;
  }

  /**
   * Call when the user taps a board cell while a hint overlay is visible.
   * Returns true if the user double-tapped one of the highlighted target cells.
   */
  public onCellTap(
    row: number,
    col: number,
    highlightedTargets: GridCell[],
    nowMs = Date.now()
  ): boolean {
    const isTarget = highlightedTargets.some((c) => c.row === row && c.col === col);
    if (!isTarget) {
      this.reset();
      return false;
    }

    const isDoubleTap =
      this.lastRow === row &&
      this.lastCol === col &&
      nowMs - this.lastTapAt > 0 &&
      nowMs - this.lastTapAt <= this.maxIntervalMs;

    if (isDoubleTap) {
      this.reset();
      return true;
    }

    this.lastRow = row;
    this.lastCol = col;
    this.lastTapAt = nowMs;
    return false;
  }
}
