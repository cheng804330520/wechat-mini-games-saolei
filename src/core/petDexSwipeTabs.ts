/**
 * 猫猫藏哪啦 v1.0.1 — 萌宠图鉴分类标签栏「手指横向自由滑动 + 惯性阻尼」控制器
 * 同时提供：
 *  1) CanvasSwipeTabController：供微信小游戏 Canvas 渲染端直接接管 touchstart / touchmove / touchend
 *  2) attachDomSwipeTabs：供 H5 DOM 端兼容手机触屏滑动 + PC 鼠标按住左右拖拽
 */

export interface TabRect {
  id: string;
  label: string;
  x: number;     // 未滚动时的内容相对 x
  width: number; // 标签胶囊宽度
}

/**
 * 微信小游戏 Canvas 端分类标签栏横向滑动控制器
 * - 拖拽阈值 8px：滑动超过 8px 时屏蔽点击事件，彻底解决「一滑就误触切换标签」
 * - 惯性阻尼减速 + 左右边界橡皮筋回弹
 * - 点击标签自动平滑滚动到可视区居中
 */
export class CanvasSwipeTabController {
  public scrollX = 0;
  private maxScrollX = 0;
  private viewportWidth = 0;
  private isTouching = false;
  private isDragging = false;
  private startX = 0;
  private lastX = 0;
  private velocity = 0;
  private targetScrollX: number | null = null;
  private readonly DRAG_THRESHOLD = 8;

  public setBounds(viewportWidth: number, contentWidth: number): void {
    this.viewportWidth = viewportWidth;
    this.maxScrollX = Math.max(0, contentWidth - viewportWidth);
    if (this.scrollX > this.maxScrollX) this.scrollX = this.maxScrollX;
    if (this.scrollX < 0) this.scrollX = 0;
  }

  public onTouchStart(clientX: number): void {
    this.isTouching = true;
    this.isDragging = false;
    this.startX = clientX;
    this.lastX = clientX;
    this.velocity = 0;
    this.targetScrollX = null;
  }

  public onTouchMove(clientX: number): void {
    if (!this.isTouching) return;
    const dx = clientX - this.lastX;
    if (!this.isDragging && Math.abs(clientX - this.startX) > this.DRAG_THRESHOLD) {
      this.isDragging = true;
    }
    if (this.isDragging) {
      // 超出左右边界时施加 0.35 橡皮筋阻尼
      const next = this.scrollX - dx;
      const damp = next < 0 || next > this.maxScrollX ? 0.35 : 1;
      this.scrollX -= dx * damp;
      this.velocity = -dx;
    }
    this.lastX = clientX;
  }

  /**
   * @returns true 表示本次松手属于「有效点击（未触发拖拽）」，调用方可执行标签命中检测；
   *          false 表示本次是横向滑动，调用方应忽略点击。
   */
  public onTouchEnd(): boolean {
    const wasClick = this.isTouching && !this.isDragging;
    this.isTouching = false;
    this.isDragging = false;
    return wasClick;
  }

  /** 点击某个标签后，平滑将其滚到可视区域居中位置 */
  public scrollTabToCenter(tab: TabRect): void {
    const desired = tab.x + tab.width / 2 - this.viewportWidth / 2;
    this.targetScrollX = Math.max(0, Math.min(this.maxScrollX, desired));
    this.velocity = 0;
  }

  /** 每帧在主渲染循环中调用一次 */
  public update(): void {
    if (this.isTouching) return;

    if (this.targetScrollX !== null) {
      const diff = this.targetScrollX - this.scrollX;
      if (Math.abs(diff) < 0.6) {
        this.scrollX = this.targetScrollX;
        this.targetScrollX = null;
      } else {
        this.scrollX += diff * 0.22;
      }
      return;
    }

    // 边界橡皮筋回弹
    if (this.scrollX < 0) {
      this.scrollX += (0 - this.scrollX) * 0.24;
      this.velocity *= 0.5;
      if (Math.abs(this.scrollX) < 0.5) this.scrollX = 0;
      return;
    }
    if (this.scrollX > this.maxScrollX) {
      this.scrollX += (this.maxScrollX - this.scrollX) * 0.24;
      this.velocity *= 0.5;
      if (Math.abs(this.scrollX - this.maxScrollX) < 0.5) this.scrollX = this.maxScrollX;
      return;
    }

    // 自由惯性滑行
    if (Math.abs(this.velocity) > 0.3) {
      this.scrollX += this.velocity;
      this.velocity *= 0.92;
    } else {
      this.velocity = 0;
    }
  }
}

/**
 * H5 DOM 端增强：在原生触屏 overflow-x:auto 基础上，补齐 PC 鼠标按住拖拽 + 滚轮横向滚动 + 拖拽防误触
 */
export function attachDomSwipeTabs(container: HTMLElement): () => void {
  let isDown = false;
  let hasDragged = false;
  let startX = 0;
  let startScrollLeft = 0;

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return; // 触屏直接走浏览器原生丝滑惯性滚动
    isDown = true;
    hasDragged = false;
    startX = e.clientX;
    startScrollLeft = container.scrollLeft;
    container.style.cursor = 'grabbing';
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!isDown) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 6) hasDragged = true;
    container.scrollLeft = startScrollLeft - dx;
  };

  const onPointerUp = () => {
    if (!isDown) return;
    isDown = false;
    container.style.cursor = 'grab';
  };

  const onClickCapture = (e: MouseEvent) => {
    if (hasDragged) {
      e.stopPropagation();
      e.preventDefault();
      hasDragged = false;
    }
  };

  const onWheel = (e: WheelEvent) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      container.scrollLeft += e.deltaY;
      e.preventDefault();
    }
  };

  container.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  container.addEventListener('click', onClickCapture, true);
  container.addEventListener('wheel', onWheel, { passive: false });

  return () => {
    container.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    container.removeEventListener('click', onClickCapture, true);
    container.removeEventListener('wheel', onWheel);
  };
}
