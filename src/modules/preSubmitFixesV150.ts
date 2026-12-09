/**
 * Pre-Submit Fixes Standard Module (v1.5.0, baseline commit 8b1e164)
 * 1. Auto-Clear (自动清格): Immediately marks all X cells for all currently revealed cats
 *    whenever toggled ON mid-level; if 0 cats revealed, waits until the first cat is placed.
 * 2. Assist Share Image (对局助力分享图): Uses pre-made static share image pool (NO canvas screenshot).
 * 3. Pattern Unlock & Guide Sync (纹路解锁与引导对齐): Single source of truth at Level 12
 *    (avoids crowding Level 10 which unlocks 助力; Daily Challenge always allows Pattern).
 * Strictly compliant: NO ctx.roundRect(), NO Canvas Emoji, NO leading '/'.
 */

export interface GridPos {
  row: number;
  col: number;
}

/**
 * Compute all currently empty cells that should be marked 'X' based on all
 * currently revealed/placed cats on the board.
 *
 * @param size       Board dimension (4..8)
 * @param regions    size x size region ID matrix
 * @param placedCats List of currently revealed/placed cat coordinates
 * @param isCellEmpty Callback returning true if (row, col) is currently empty (neither cat nor X)
 */
export function computeAutoClearCells(
  size: number,
  regions: number[][],
  placedCats: GridPos[],
  isCellEmpty: (row: number, col: number) => boolean
): GridPos[] {
  // If no pet has been revealed yet, do nothing now; wait until a pet is revealed.
  if (!placedCats || placedCats.length === 0) {
    return [];
  }

  const marked = new Set<string>();
  const result: GridPos[] = [];

  const tryAdd = (r: number, c: number) => {
    if (r < 0 || r >= size || c < 0 || c >= size) return;
    const key = `${r},${c}`;
    if (marked.has(key)) return;
    if (!isCellEmpty(r, c)) return;
    marked.add(key);
    result.push({ row: r, col: c });
  };

  for (const cat of placedCats) {
    const { row: cr, col: cc } = cat;
    if (cr < 0 || cr >= size || cc < 0 || cc >= size) continue;
    const catRegion = regions[cr][cc];

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (r === cr && c === cc) continue;
        const sameRow = r === cr;
        const sameCol = c === cc;
        const sameRegion = regions[r][c] === catRegion;
        const isAdjacent = Math.abs(r - cr) <= 1 && Math.abs(c - cc) <= 1;

        if (sameRow || sameCol || sameRegion || isAdjacent) {
          tryAdd(r, c);
        }
      }
    }
  }

  return result;
}

/**
 * Call immediately when the user toggles "自动清格" ON at any stage of a level.
 * Returns the number of cells newly marked as 'X'.
 */
export function applyAutoClearOnEnable(opts: {
  enabled: boolean;
  isDailyChallenge: boolean;
  size: number;
  regions: number[][];
  placedCats: GridPos[];
  isCellEmpty: (row: number, col: number) => boolean;
  markCellAsX: (row: number, col: number) => void;
}): number {
  if (!opts.enabled || opts.isDailyChallenge) {
    return 0;
  }
  const cells = computeAutoClearCells(
    opts.size,
    opts.regions,
    opts.placedCats,
    opts.isCellEmpty
  );
  for (const cell of cells) {
    opts.markCellAsX(cell.row, cell.col);
  }
  return cells.length;
}

/**
 * Pick a pre-made static share image URL for Assist Share (对局助力).
 * Strictly forbids real-time canvas screenshots.
 */
export function pickStaticAssistShareImage(
  preMadeShareImages: string[],
  fallbackImage = 'assets/share_card.png'
): string {
  const valid = (preMadeShareImages || []).filter(
    (u) => typeof u === 'string' && u.trim().length > 0 && !u.startsWith('/')
  );
  if (valid.length === 0) {
    return fallbackImage.replace(/^\/+/, '');
  }
  const idx = Math.floor(Math.random() * valid.length);
  return valid[idx];
}

/**
 * Single source of truth for Pattern (纹路) unlock & tutorial guide alignment.
 * Unified at Level 12 so button appearance and guide spotlight NEVER misalign
 * (Level 10 is dedicated to unlocking 助力).
 */
export const PATTERN_UNLOCK_LEVEL = 12;

export function isPatternButtonVisible(
  level: number,
  isDailyChallenge: boolean
): boolean {
  if (isDailyChallenge) return true;
  return level >= PATTERN_UNLOCK_LEVEL;
}

export function shouldTriggerPatternGuide(
  level: number,
  isDailyChallenge: boolean,
  hasShownPatternGuide: boolean
): boolean {
  if (isDailyChallenge) return false;
  if (hasShownPatternGuide) return false;
  return level === PATTERN_UNLOCK_LEVEL;
}
