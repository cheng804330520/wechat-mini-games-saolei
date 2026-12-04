<template>
  <view class="board-tray">
    <view
      id="game-board-grid"
      class="board-grid"
      :style="gridStyle"
      @touchstart.stop.prevent="onTouchStart"
      @touchmove.stop.prevent="onTouchMove"
      @touchend.stop.prevent="onTouchEnd"
      @touchcancel.stop.prevent="onTouchEnd"
      @mouseleave="onBoardMouseLeave"
    >
      <view
        v-for="cell in flatCells"
        :key="cell.key"
        class="board-cell"
        :class="[
          colorblind ? cell.patternClass : '',
          {
            'is-dealt': dealt,
            'is-cross-lit': activeRow === cell.r || activeCol === cell.c,
            'is-shake-err': shakeCell === cell.key && shakeType === 'err',
            'is-shake-warn': shakeCell === cell.key && shakeType === 'warn',
            'is-tut-hl': isTutHighlight(cell.r, cell.c),
            'is-tut-dash': isTutDashed(cell.r, cell.c),
            'is-hint-pulse': hintCell === cell.key,
            'is-win-glow': winGlowSet.has(cell.key)
          }
        ]"
        :style="{
          backgroundColor: cell.bg,
          borderBottomColor: cell.edge,
          transitionDelay: dealt ? '0ms' : `${(cell.r + cell.c) * 32}ms`
        }"
        @mousedown.stop.prevent="onCellMouseDown(cell.r, cell.c, $event)"
        @mouseenter="onCellMouseEnter(cell.r, cell.c)"
        @mouseup.stop.prevent="onCellMouseUp"
      >
        <!-- Top glossy jelly arc -->
        <view class="jelly-gloss" />

        <!-- Manual X mark -->
        <text v-if="cell.state === 1" class="cell-x">×</text>

        <!-- Revealed Pet (locked) -->
        <view v-if="cell.state === 2" class="cell-pet-wrap">
          <PetAvatar
            :pet-id="petId"
            :size-rpx="petSizeRpx"
            :breathing="false"
            :force-act="justRevealedKey === cell.key || winGlowSet.has(cell.key)"
          />
        </view>

        <!-- Tutorial bouncing finger -->
        <text v-if="isTutFinger(cell.r, cell.c)" class="tut-finger">👆</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { DOUBLE_TAP_MS, REGION_COLORS } from '@/core/config'
import type { CellState, LevelData, TutorialStep } from '@/core/types'
import PetAvatar from './PetAvatar.vue'

const props = defineProps<{
  level: LevelData
  board: CellState[][]
  petId: string
  colorblind: boolean
  tutorialStep: TutorialStep | null
  shakeCell: string
  shakeType: 'err' | 'warn' | ''
  hintCell: string
  justRevealedKey: string
  winGlowKeys: string[]
}>()

const emit = defineEmits<{
  (e: 'dragStart', r: number, c: number): void
  (e: 'dragEnter', r: number, c: number): void
  (e: 'dragEnd'): void
  (e: 'singleTap', r: number, c: number): void
  (e: 'doubleTap', r: number, c: number): void
}>()

const instance = getCurrentInstance()
const dealt = ref(false)
const activeRow = ref(-1)
const activeCol = ref(-1)

interface Rect {
  left: number
  top: number
  width: number
  height: number
}
let boardRect: Rect | null = null
let isDragging = false
let dragMoved = false
let startCell: [number, number] | null = null
let lastDragCellKey = ''
let lastTapCellKey = ''
let lastTapTs = 0
let lastTouchTs = 0 // Guard: ignore simulated mouse events within 500ms of touch

const winGlowSet = computed(() => new Set(props.winGlowKeys))

const gridStyle = computed(() => ({
  gridTemplateColumns: `repeat(${props.level.size}, 1fr)`,
  gridTemplateRows: `repeat(${props.level.size}, 1fr)`
}))

const petSizeRpx = computed(() => {
  const map: Record<number, number> = { 4: 112, 5: 92, 6: 76, 7: 66, 8: 58 }
  return map[props.level.size] || 66
})

const flatCells = computed(() => {
  const n = props.level.size
  const list = []
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const reg = props.level.regions[r][c] % REGION_COLORS.length
      const token = REGION_COLORS[reg]
      list.push({
        r,
        c,
        key: `${r},${c}`,
        state: props.board[r]?.[c] ?? 0,
        bg: token.main,
        edge: token.edge,
        patternClass: token.patternClass
      })
    }
  }
  return list
})

function isTutHighlight(r: number, c: number): boolean {
  if (!props.tutorialStep) return false
  return props.tutorialStep.highlightCells.some(([tr, tc]) => tr === r && tc === c)
}

function isTutDashed(r: number, c: number): boolean {
  if (!props.tutorialStep?.dashedCells) return false
  return props.tutorialStep.dashedCells.some(([tr, tc]) => tr === r && tc === c)
}

function isTutFinger(r: number, c: number): boolean {
  if (!props.tutorialStep?.fingerCell) return false
  return props.tutorialStep.fingerCell[0] === r && props.tutorialStep.fingerCell[1] === c
}

function measureBoard() {
  const query = uni.createSelectorQuery().in(instance?.proxy)
  query
    .select('#game-board-grid')
    .boundingClientRect((rect: any) => {
      if (rect && rect.width > 0) {
        boardRect = {
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height
        }
      }
    })
    .exec()
}

function pointToCell(clientX: number, clientY: number): [number, number] | null {
  if (!boardRect) return null
  const n = props.level.size
  const rx = clientX - boardRect.left
  const ry = clientY - boardRect.top
  if (rx < 0 || ry < 0 || rx >= boardRect.width || ry >= boardRect.height) return null
  const c = Math.min(n - 1, Math.max(0, Math.floor((rx / boardRect.width) * n)))
  const r = Math.min(n - 1, Math.max(0, Math.floor((ry / boardRect.height) * n)))
  return [r, c]
}

function startInteractionAt(r: number, c: number) {
  activeRow.value = r
  activeCol.value = c
  isDragging = true
  dragMoved = false
  startCell = [r, c]
  lastDragCellKey = `${r},${c}`
}

function moveInteractionTo(r: number, c: number) {
  if (!isDragging) return
  activeRow.value = r
  activeCol.value = c
  const key = `${r},${c}`
  if (key !== lastDragCellKey) {
    if (!dragMoved && startCell) {
      dragMoved = true
      emit('dragStart', startCell[0], startCell[1])
    }
    lastDragCellKey = key
    emit('dragEnter', r, c)
  }
}

function endInteraction() {
  activeRow.value = -1
  activeCol.value = -1
  if (!isDragging) return
  isDragging = false

  if (dragMoved) {
    emit('dragEnd')
    startCell = null
    return
  }

  if (startCell) {
    const [r, c] = startCell
    const key = `${r},${c}`
    const now = Date.now()
    if (key === lastTapCellKey && now - lastTapTs <= DOUBLE_TAP_MS) {
      lastTapCellKey = ''
      lastTapTs = 0
      emit('doubleTap', r, c)
    } else {
      lastTapCellKey = key
      lastTapTs = now
      emit('singleTap', r, c)
    }
  }
  startCell = null
}

function onTouchStart(e: any) {
  lastTouchTs = Date.now()
  const touch = e.touches?.[0]
  if (!touch) return
  if (!boardRect || boardRect.width <= 0) {
    measureBoard()
    const query = uni.createSelectorQuery().in(instance?.proxy)
    query
      .select('#game-board-grid')
      .boundingClientRect((rect: any) => {
        if (rect && rect.width > 0) {
          boardRect = { left: rect.left, top: rect.top, width: rect.width, height: rect.height }
          const cell = pointToCell(touch.clientX, touch.clientY)
          if (cell) startInteractionAt(cell[0], cell[1])
        }
      })
      .exec()
    return
  }
  const cell = pointToCell(touch.clientX, touch.clientY)
  if (cell) startInteractionAt(cell[0], cell[1])
}

function onTouchMove(e: any) {
  lastTouchTs = Date.now()
  if (!isDragging) return
  const touch = e.touches?.[0]
  if (!touch) return
  const cell = pointToCell(touch.clientX, touch.clientY)
  if (cell) moveInteractionTo(cell[0], cell[1])
}

function onTouchEnd() {
  lastTouchTs = Date.now()
  endInteraction()
}

// Direct per-cell mouse handlers (zero dependency on boardRect on desktop H5)
function onCellMouseDown(r: number, c: number, e?: MouseEvent) {
  if (Date.now() - lastTouchTs < 500) return
  if (e && e.button !== 0) return
  startInteractionAt(r, c)
}

function onCellMouseEnter(r: number, c: number) {
  if (Date.now() - lastTouchTs < 500) return
  if (isDragging) {
    moveInteractionTo(r, c)
  } else {
    activeRow.value = r
    activeCol.value = c
  }
}

function onCellMouseUp() {
  if (Date.now() - lastTouchTs < 500) return
  endInteraction()
}

function onBoardMouseLeave() {
  if (Date.now() - lastTouchTs < 500) return
  if (!isDragging) {
    activeRow.value = -1
    activeCol.value = -1
  }
}

function onGlobalMouseUp() {
  if (Date.now() - lastTouchTs < 500) return
  if (isDragging) endInteraction()
}

function playDealAnimation() {
  dealt.value = false
  nextTick(() => {
    setTimeout(() => {
      dealt.value = true
      measureBoard()
    }, 40)
  })
}

watch(() => props.level.id, () => {
  playDealAnimation()
})

onMounted(() => {
  playDealAnimation()
  // #ifdef H5
  globalThis.addEventListener?.('mouseup', onGlobalMouseUp)
  // #endif
})

onBeforeUnmount(() => {
  // #ifdef H5
  globalThis.removeEventListener?.('mouseup', onGlobalMouseUp)
  // #endif
})
</script>

<style lang="scss" scoped>
.board-tray {
  width: 686rpx;
  height: 686rpx;
  padding: 16rpx;
  border-radius: 36rpx;
  background: rgba(255, 255, 255, 0.88);
  box-shadow:
    0 14rpx 32rpx rgba(42, 92, 68, 0.14),
    inset 0 4rpx 0 rgba(255, 255, 255, 0.9);
  box-sizing: border-box;
}

.board-grid {
  width: 100%;
  height: 100%;
  display: grid;
  gap: 8rpx;
  touch-action: none;
}

.board-cell {
  position: relative;
  border-radius: 16rpx;
  border-bottom: 8rpx solid transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  box-sizing: border-box;
  transform: scale(0.35);
  opacity: 0;
  transition: transform 280ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 220ms ease, filter 120ms ease;

  &.is-dealt {
    transform: scale(1);
    opacity: 1;
  }

  &.is-cross-lit {
    filter: brightness(1.13);
    box-shadow: inset 0 0 0 4rpx rgba(255, 255, 255, 0.72);
  }

  &.is-tut-hl {
    box-shadow: 0 0 0 6rpx #ffffff, 0 0 20rpx rgba(255, 212, 38, 0.95);
    z-index: 3;
  }

  &.is-tut-dash {
    box-shadow: inset 0 0 0 5rpx rgba(255, 255, 255, 0.95);
    border: 4rpx dashed #2c3e50;
    z-index: 2;
  }

  &.is-hint-pulse {
    border: 5rpx dashed #ffffff;
    box-shadow: 0 0 0 6rpx rgba(255, 212, 38, 0.95), 0 0 24rpx rgba(255, 138, 43, 0.85);
    animation: hint-pulse 0.9s ease-in-out infinite;
    z-index: 4;
  }

  &.is-win-glow {
    box-shadow: 0 0 24rpx #ffd426, inset 0 0 0 6rpx #fff7c2;
    filter: brightness(1.18);
    z-index: 4;
  }

  &.is-shake-err {
    box-shadow: inset 0 0 0 6rpx #ff3b30;
    animation: cell-shake 320ms ease-in-out;
  }

  &.is-shake-warn {
    box-shadow: inset 0 0 0 6rpx #ffd426;
    animation: cell-shake 320ms ease-in-out;
  }
}

.jelly-gloss {
  position: absolute;
  top: 4rpx;
  left: 8%;
  width: 84%;
  height: 28%;
  border-radius: 999rpx;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.52), rgba(255, 255, 255, 0));
  pointer-events: none;
}

.cell-x {
  font-size: 46rpx;
  font-weight: 800;
  color: rgba(34, 48, 60, 0.52);
  line-height: 1;
  pointer-events: none;
}

.cell-pet-wrap {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.tut-finger {
  position: absolute;
  bottom: 2rpx;
  right: 4rpx;
  font-size: 38rpx;
  z-index: 5;
  animation: finger-bob 0.8s ease-in-out infinite;
  pointer-events: none;
}

@keyframes finger-bob {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10rpx); }
}

@keyframes hint-pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(0.93); }
}

@keyframes cell-shake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-8rpx); }
  40% { transform: translateX(8rpx); }
  60% { transform: translateX(-6rpx); }
  80% { transform: translateX(6rpx); }
}

/* Colorblind geometric patterns (pure CSS) */
.pat-diag-45 { background-image: repeating-linear-gradient(45deg, rgba(255,255,255,0.22) 0 6rpx, transparent 6rpx 16rpx); }
.pat-dots { background-image: radial-gradient(rgba(255,255,255,0.34) 3rpx, transparent 3rpx); background-size: 16rpx 16rpx; }
.pat-hlines { background-image: repeating-linear-gradient(0deg, rgba(255,255,255,0.24) 0 4rpx, transparent 4rpx 14rpx); }
.pat-grid { background-image: linear-gradient(rgba(255,255,255,0.2) 2rpx, transparent 2rpx), linear-gradient(90deg, rgba(255,255,255,0.2) 2rpx, transparent 2rpx); background-size: 16rpx 16rpx; }
.pat-diag-n45 { background-image: repeating-linear-gradient(-45deg, rgba(255,255,255,0.24) 0 6rpx, transparent 6rpx 16rpx); }
.pat-vlines { background-image: repeating-linear-gradient(90deg, rgba(255,255,255,0.24) 0 4rpx, transparent 4rpx 14rpx); }
.pat-wave { background-image: radial-gradient(circle at 0 50%, transparent 6rpx, rgba(255,255,255,0.24) 7rpx, transparent 9rpx); background-size: 18rpx 18rpx; }
.pat-ring { background-image: radial-gradient(circle, transparent 4rpx, rgba(255,255,255,0.28) 5rpx, rgba(255,255,255,0.28) 7rpx, transparent 8rpx); background-size: 20rpx 20rpx; }
</style>
