/**
 * 《猫猫藏哪啦》统一棋盘手势控制器（保留原双击翻宠 + 新增丝滑滑动批量划/擦 ×）
 * -------------------------------------------------------------------------
 * 操作规则（兼顾“不误触取消 ×”与“大盘丝滑划 ×”）：
 *   1. 单击空格      -> 标记 ×（再次单击该 × 格 -> 取消 ×，完全保留原逻辑！）
 *   2. 快速双击(≤320ms) -> 翻出萌宠
 *   3. 按住并滑过多个格子 ->
 *        - 若起点为空格：连续给经过的空格标上 ×（每格播轻柔 pop + 轻微震动）
 *        - 若起点为 × 格：连续擦除经过格子的 ×
 *        - 不会误触发翻宠，也不会影响已翻出的萌宠格
 */

export type CellState = 'empty' | 'cross' | 'pet';

export interface SwipeCrossCallbacks {
  getCellState: (r: number, c: number) => CellState;
  onSetCross: (r: number, c: number, mark: boolean, isDrag: boolean) => void;
  onDoubleTapPet: (r: number, c: number) => void;
  /** 可选：引导期间用来拦截非目标格操作 */
  canInteractCell?: (r: number, c: number, action: 'mark_x' | 'double_tap') => boolean;
}

export class BoardGestureController {
  private readonly doubleTapWindowMs = 320;
  private isPointerDown = false;
  private isDragging = false;
  private dragAction: 'mark' | 'erase' | null = null;
  private startCell: { r: number; c: number } | null = null;
  private visitedInDrag = new Set<string>();
  private lastTap: { r: number; c: number; time: number } | null = null;

  constructor(private readonly cb: SwipeCrossCallbacks) {}

  private key(r: number, c: number) {
    return `${r},${c}`;
  }

  onCellPointerDown(r: number, c: number) {
    const state = this.cb.getCellState(r, c);
    if (state === 'pet') return;

    this.isPointerDown = true;
    this.isDragging = false;
    this.startCell = { r, c };
    this.visitedInDrag.clear();
    // 决定如果发生拖动，是“连划 ×”还是“连擦 ×”
    this.dragAction = state === 'cross' ? 'erase' : 'mark';
  }

  onCellPointerEnter(r: number, c: number) {
    if (!this.isPointerDown || !this.startCell || !this.dragAction) return;
    const state = this.cb.getCellState(r, c);
    if (state === 'pet') return;

    const k = this.key(r, c);
    // 一旦进入与起点不同的格子，正式进入“滑动批量划/擦 ×”模式
    if (!this.isDragging && (r !== this.startCell.r || c !== this.startCell.c)) {
      this.isDragging = true;
      // 先处理起点格
      const sk = this.key(this.startCell.r, this.startCell.c);
      if (!this.visitedInDrag.has(sk)) {
        this.applyDragOnCell(this.startCell.r, this.startCell.c);
      }
    }

    if (this.isDragging && !this.visitedInDrag.has(k)) {
      this.applyDragOnCell(r, c);
    }
  }

  private applyDragOnCell(r: number, c: number) {
    if (!this.dragAction) return;
    if (this.cb.canInteractCell && !this.cb.canInteractCell(r, c, 'mark_x')) return;
    const state = this.cb.getCellState(r, c);
    if (state === 'pet') return;

    const wantCross = this.dragAction === 'mark';
    this.visitedInDrag.add(this.key(r, c));
    if ((wantCross && state === 'empty') || (!wantCross && state === 'cross')) {
      this.cb.onSetCross(r, c, wantCross, true);
    }
  }

  onPointerUp() {
    if (!this.isPointerDown) return;
    const wasDragging = this.isDragging;
    const cell = this.startCell;

    this.isPointerDown = false;
    this.isDragging = false;
    this.dragAction = null;
    this.startCell = null;
    this.visitedInDrag.clear();

    if (wasDragging || !cell) {
      // 滑动结束，重置双击计时避免误触
      this.lastTap = null;
      return;
    }

    const now = Date.now();
    const isDouble =
      this.lastTap &&
      this.lastTap.r === cell.r &&
      this.lastTap.c === cell.c &&
      now - this.lastTap.time <= this.doubleTapWindowMs;

    if (isDouble) {
      this.lastTap = null;
      if (this.cb.canInteractCell && !this.cb.canInteractCell(cell.r, cell.c, 'double_tap')) {
        return;
      }
      this.cb.onDoubleTapPet(cell.r, cell.c);
      return;
    }

    // 单击：切换 ×（空 -> ×，× -> 空），同时记录双击候选时间
    this.lastTap = { r: cell.r, c: cell.c, time: now };
    if (this.cb.canInteractCell && !this.cb.canInteractCell(cell.r, cell.c, 'mark_x')) {
      return;
    }
    const curState = this.cb.getCellState(cell.r, cell.c);
    if (curState === 'empty') {
      this.cb.onSetCross(cell.r, cell.c, true, false);
    } else if (curState === 'cross') {
      this.cb.onSetCross(cell.r, cell.c, false, false);
    }
  }
}
