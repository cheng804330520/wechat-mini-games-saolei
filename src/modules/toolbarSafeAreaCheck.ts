/**
 * Unified Bottom Toolbar Layout Calculator (v1.5.0)
 * Ensures both Canvas drawing and touch hit-testing use the EXACT same rect coordinates,
 * preventing any safeArea Y-offset mismatch across iOS notch / Android / H5.
 */

export interface ToolbarButtonRect {
  id: 'hint' | 'find' | 'pattern';
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ToolbarLayoutParams {
  screenW: number;
  screenH: number;
  safeAreaBottom: number; // px from bottom (e.g. screenH - safeArea.bottom; 0 on H5)
  barHeight?: number;
  horizontalPadding?: number;
  gap?: number;
}

export function computeBottomToolbarLayout(params: ToolbarLayoutParams): ToolbarButtonRect[] {
  const {
    screenW,
    screenH,
    safeAreaBottom,
    barHeight = 64,
    horizontalPadding = 16,
    gap = 12,
  } = params;

  const safeOffset = Math.max(0, Math.min(safeAreaBottom, 44));
  const bottomMargin = 14 + safeOffset;
  const y = Math.round(screenH - bottomMargin - barHeight);

  const ids: Array<'hint' | 'find' | 'pattern'> = ['hint', 'find', 'pattern'];
  const totalW = screenW - horizontalPadding * 2;
  const btnW = Math.floor((totalW - gap * (ids.length - 1)) / ids.length);

  return ids.map((id, idx) => ({
    id,
    x: Math.round(horizontalPadding + idx * (btnW + gap)),
    y,
    w: btnW,
    h: barHeight,
  }));
}

export function hitTestToolbarButton(
  touchX: number,
  touchY: number,
  rects: ToolbarButtonRect[]
): ToolbarButtonRect['id'] | null {
  for (const r of rects) {
    if (touchX >= r.x && touchX <= r.x + r.w && touchY >= r.y && touchY <= r.y + r.h) {
      return r.id;
    }
  }
  return null;
}
