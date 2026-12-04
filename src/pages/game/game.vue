<template>
  <view
    class="game-page"
    :class="`bg-pat-${store.bgPattern}`"
    :style="{ backgroundColor: currentBgColor }"
  >
    <!-- Top HUD aligned with WeChat capsule -->
    <view
      class="game-hud"
      :style="{
        paddingTop: capsule.top + 'px',
        paddingRight: capsule.rightGap + 'px'
      }"
    >
      <view class="hud-left" :style="{ height: capsule.height + 'px' }">
        <view class="hud-btn" @tap="goBack">◀</view>
        <view class="hud-pill">
          <text class="lv-txt">{{ isDaily ? '📅 每日挑战' : `第 ${level?.id || 1} 关` }}</text>
          <text v-if="level?.relax && !isDaily" class="relax-tag">🍃 轻松关</text>
        </view>
        <view class="hud-pill hearts-pill">
          <text v-for="i in 2" :key="i" class="heart-ico">{{ i <= hearts ? '❤️' : '🤍' }}</text>
        </view>
      </view>
    </view>

    <!-- Sub-status: found count + timer -->
    <view class="sub-bar">
      <text class="sub-chip">🐾 已找到 {{ foundCount }} / {{ level?.size || 4 }}</text>
      <text class="sub-chip">⏱ {{ formatTime(elapsedSec) }}</text>
    </view>

    <!-- 3-Slot Mini Rules Bar -->
    <view class="mini-rules-bar">
      <view class="rule-pill"><text>🎨 一种颜色一只宠</text></view>
      <view class="rule-pill"><text>📏 每行每列仅一只</text></view>
      <view class="rule-pill"><text>🚫 周围8格不碰触</text></view>
    </view>

    <!-- Top Dark Toast -->
    <view v-if="toastText" class="top-toast">
      <view v-if="toastDotColor" class="toast-dot" :style="{ backgroundColor: toastDotColor }" />
      <text>{{ toastText }}</text>
    </view>

    <!-- Companion Pet Tutorial Bubble -->
    <view v-if="tutorialStep" class="tut-bubble">
      <PetAvatar :pet-id="store.equippedPet" :size-rpx="84" :breathing="true" />
      <view class="tut-body">
        <view class="tut-head">
          <text class="tut-step">引导 {{ tutorialStep.stepIndex }}/{{ tutorialStep.totalSteps }}</text>
          <text class="tut-skip" @tap="skipTutorial">跳过</text>
        </view>
        <text class="tut-text">{{ tutorialStep.text }}</text>
      </view>
    </view>

    <!-- Main Game Board -->
    <view class="board-stage">
      <GameBoard
        v-if="level"
        :level="level"
        :board="boardState"
        :pet-id="store.equippedPet"
        :colorblind="store.colorblind"
        :tutorial-step="tutorialStep"
        :shake-cell="shakeCell"
        :shake-type="shakeType"
        :hint-cell="hintCell"
        :just-revealed-key="justRevealedKey"
        :win-glow-keys="winGlowKeys"
        @single-tap="onSingleTap"
        @double-tap="onDoubleTap"
        @drag-start="onDragStart"
        @drag-enter="onDragEnter"
        @drag-end="onDragEnd"
      />
    </view>

    <!-- Bottom Action Bar -->
    <view class="bottom-bar">
      <view class="tool-btn" @tap="onUndo">
        <text class="tb-ico">↩️</text>
        <text class="tb-txt">撤回</text>
      </view>
      <view class="tool-btn hint-btn" @tap="onHint">
        <text class="tb-ico">💡</text>
        <text class="tb-txt">提示 ({{ store.hints > 0 ? store.hints : '🎬' }})</text>
      </view>
      <view class="tool-btn" @tap="showGuideModal = true">
        <text class="tb-ico">📖</text>
        <text class="tb-txt">思路</text>
      </view>
    </view>

    <!-- Flying coins pure CSS particles -->
    <view v-if="flyingCoins" class="fly-coins">
      <text v-for="i in 8" :key="i" class="fly-coin" :style="{ animationDelay: `${i * 55}ms` }">🪙</text>
    </view>

    <!-- Win Settlement Modal (Laurel + Stage Chest + 10x + Share Card) -->
    <view v-if="showWinModal" class="modal-mask">
      <view class="modal-card win-card">
        <view class="sunburst" />
        <view class="laurel-wrap">
          <text class="laurel-side">🌿</text>
          <PetAvatar :pet-id="store.equippedPet" :size-rpx="180" :force-act="true" />
          <text class="laurel-side flip">🌿</text>
        </view>
        <text class="win-title">{{ isDaily ? '每日挑战通关！' : `第 ${level?.id} 关 通关！` }}</text>
        <text class="win-sub">用时 {{ formatTime(elapsedSec) }} · 基础奖励 🪙+5</text>

        <!-- 5-Level Stage Chest Progress -->
        <view v-if="!isDaily" class="chest-box">
          <view class="chest-head">
            <text>🎁 5关阶段宝箱 ({{ store.chestProgress }}/5)</text>
            <text v-if="store.chestProgress >= 5" class="chest-claim" @tap="claimChest">立即开启</text>
          </view>
          <view class="chest-bar">
            <view class="chest-fill" :style="{ width: `${(store.chestProgress / 5) * 100}%` }" />
          </view>
        </view>

        <view class="win-actions">
          <view v-if="!claimed10x" class="btn-orange-lg" @tap="claim10xReward">🎬 10倍奖励 (+50🪙)</view>
          <view class="btn-blue-lg" @tap="showShareCard = true">📤 生成棋盘战绩分享卡</view>
          <view class="btn-green-lg" @tap="goNextLevel">
            {{ isDaily ? '返回主页' : `下一关 (⚡-2)` }}
          </view>
        </view>
      </view>
    </view>

    <!-- Mini Board Share Card Modal -->
    <view v-if="showShareCard && level" class="modal-mask" @tap="showShareCard = false">
      <view class="modal-card share-card" @tap.stop>
        <text class="share-title">🐾 《猫猫藏哪啦》战绩卡</text>
        <text class="share-sub">
          {{ isDaily ? '每日挑战 7×7' : `第 ${level.id} 关 (${level.size}×${level.size})` }} · 用时 {{ formatTime(elapsedSec) }}
        </text>
        <view
          class="mini-board"
          :style="{ gridTemplateColumns: `repeat(${level.size}, 1fr)` }"
        >
          <view
            v-for="cell in miniBoardCells"
            :key="cell.key"
            class="mini-cell"
            :style="{ backgroundColor: cell.color }"
          >
            <text v-if="cell.hasPet" class="mini-pet">🐾</text>
          </view>
        </view>
        <view class="btn-green-lg" @tap="doShare">转发给微信好友</view>
      </view>
    </view>

    <!-- Revive Modal (Hearts == 0) -->
    <view v-if="showReviveModal" class="modal-mask">
      <view class="modal-card">
        <text class="win-title">💔 红心用完啦</text>
        <text class="win-sub">看视频满血复活保留当前进度，不会断连胜哦！</text>
        <view class="win-actions">
          <view class="btn-orange-lg" @tap="onReviveAd">🎬 看视频满血复活</view>
          <view class="btn-gray-lg" @tap="onRestartBreakStreak">断连胜重玩本关 (⚡-2)</view>
        </view>
      </view>
    </view>

    <!-- Strategy Guide Modal -->
    <view v-if="showGuideModal" class="modal-mask" @tap="showGuideModal = false">
      <view class="modal-card" @tap.stop>
        <text class="win-title">📖 萌宠推理思路手册</text>
        <view class="guide-list">
          <text class="guide-item">1. 每行、每列、每个颜色块恰好藏有 1 只萌宠。</text>
          <text class="guide-item">2. 任意两只萌宠周围 8 格（含斜对角）不可相邻。</text>
          <text class="guide-item">3. 单击或滑动划 × 做笔记，快速双击（≤0.28秒）翻开萌宠。</text>
          <text class="guide-item">4. 破局口诀：先找格数最少的颜色，看它是否全在同一行或同一列！</text>
        </view>
        <view class="btn-green-lg" @tap="showGuideModal = false">我明白啦</view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { usePlayerStore } from '@/stores/playerStore'
import { BG_THEMES, PET_SKINS, REGION_COLORS } from '@/core/config'
import { getDailyLevel, getLevelById, getMainLevelSync } from '@/core/levelLoader'
import { GameEngine } from '@/core/gameEngine'
import { TutorialEngine } from '@/core/tutorialEngine'
import { audioManager } from '@/core/audioManager'
import { getCapsuleLayout, shareGame, showRewardedAd, vibrate } from '@/platform/platformSdk'
import type { CellState, LevelData } from '@/core/types'
import GameBoard from '@/components/GameBoard.vue'
import PetAvatar from '@/components/PetAvatar.vue'

const store = usePlayerStore()
const capsule = ref(getCapsuleLayout())

const isDaily = ref(false)
const level = ref<LevelData | null>(null)
const engine = ref<GameEngine | null>(null)
const tutorial = ref<TutorialEngine | null>(null)
const boardState = ref<CellState[][]>([])
const hearts = ref(2)
const elapsedSec = ref(0)

const toastText = ref('')
const toastDotColor = ref('')
const shakeCell = ref('')
const shakeType = ref<'err' | 'warn' | ''>('')
const hintCell = ref('')
const justRevealedKey = ref('')
const winGlowKeys = ref<string[]>([])

const showWinModal = ref(false)
const showReviveModal = ref(false)
const showGuideModal = ref(false)
const showShareCard = ref(false)
const claimed10x = ref(false)
const flyingCoins = ref(false)

let dragTargetX = true
let dragSnapshotTaken = false
let secTimer: ReturnType<typeof setInterval> | null = null
let idleTimer: ReturnType<typeof setTimeout> | null = null
let toastTimer: ReturnType<typeof setTimeout> | null = null

const currentBgColor = computed(() => {
  return BG_THEMES.find((t) => t.id === store.bgTheme)?.color || '#EEF9F2'
})

const foundCount = computed(() => {
  let c = 0
  for (const row of boardState.value) for (const v of row) if (v === 2) c++
  return c
})

const tutorialStep = computed(() => {
  if (!tutorial.value || !boardState.value.length) return null
  return tutorial.value.getCurrentStep(boardState.value)
})

const miniBoardCells = computed(() => {
  if (!level.value) return []
  const solSet = new Set(level.value.solution.map(([r, c]) => `${r},${c}`))
  const out = []
  for (let r = 0; r < level.value.size; r++) {
    for (let c = 0; c < level.value.size; c++) {
      const reg = level.value.regions[r][c] % REGION_COLORS.length
      out.push({
        key: `${r},${c}`,
        color: REGION_COLORS[reg].main,
        hasPet: solSet.has(`${r},${c}`)
      })
    }
  }
  return out
})

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function showTopToast(msg: string, dotColor = '', duration = 2600) {
  toastText.value = msg
  toastDotColor.value = dotColor
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastText.value = ''
    toastDotColor.value = ''
  }, duration)
}

function resetIdleHintTimer() {
  if (idleTimer) clearTimeout(idleTimer)
  if (showWinModal.value || showReviveModal.value) return
  idleTimer = setTimeout(() => {
    if (!showWinModal.value && !showReviveModal.value) {
      showTopToast('先找格数最少的颜色，看它是不是全在同一行或同一列~', '', 4200)
    }
  }, 25000)
}

function syncFromEngine() {
  if (!engine.value) return
  boardState.value = engine.value.cloneBoard()
  hearts.value = engine.value.hearts
}

function setupLevelInstance(lv: LevelData) {
  level.value = lv
  engine.value = new GameEngine(lv)
  tutorial.value = isDaily.value ? null : new TutorialEngine(lv)
  syncFromEngine()

  elapsedSec.value = 0
  hintCell.value = ''
  showWinModal.value = false
  showReviveModal.value = false
  showShareCard.value = false
  claimed10x.value = false
  winGlowKeys.value = []

  audioManager.playSfx('sfx_deal')
  if (secTimer) clearInterval(secTimer)
  secTimer = setInterval(() => {
    if (!showWinModal.value && !showReviveModal.value) elapsedSec.value++
  }, 1000)
  resetIdleHintTimer()
}

async function initLevel(lvId: number, daily: boolean) {
  isDaily.value = daily
  if (daily) {
    setupLevelInstance(getDailyLevel())
    return
  }
  const syncLv = getMainLevelSync(lvId)
  if (syncLv) {
    setupLevelInstance(syncLv)
    return
  }
  const lv = await getLevelById(lvId)
  setupLevelInstance(lv)
}

function triggerShake(r: number, c: number, type: 'err' | 'warn') {
  shakeCell.value = `${r},${c}`
  shakeType.value = type
  setTimeout(() => {
    shakeCell.value = ''
    shakeType.value = ''
  }, 340)
}

function onSingleTap(r: number, c: number) {
  if (!engine.value || showWinModal.value || showReviveModal.value) return
  resetIdleHintTimer()
  const cur = engine.value.board[r][c]
  if (cur === 2) return
  const res = engine.value.setCellX(r, c, cur === 0, true)
  handleXResult(r, c, res)
}

function onDragStart(r: number, c: number) {
  if (!engine.value || showWinModal.value || showReviveModal.value) return
  resetIdleHintTimer()
  const cur = engine.value.board[r][c]
  if (cur === 2) return
  dragTargetX = cur === 0
  dragSnapshotTaken = false
  const res = engine.value.setCellX(r, c, dragTargetX, true)
  if (res.type === 'marked_x' || res.type === 'erased_x') dragSnapshotTaken = true
  handleXResult(r, c, res)
}

function onDragEnter(r: number, c: number) {
  if (!engine.value || showWinModal.value || showReviveModal.value) return
  const res = engine.value.setCellX(r, c, dragTargetX, !dragSnapshotTaken)
  if (res.type === 'marked_x' || res.type === 'erased_x') dragSnapshotTaken = true
  handleXResult(r, c, res)
}

function onDragEnd() {
  dragSnapshotTaken = false
}

function handleXResult(r: number, c: number, res: ReturnType<GameEngine['setCellX']>) {
  if (res.type === 'blocked_last_cell') {
    vibrate('medium')
    triggerShake(r, c, 'warn')
    const dot = REGION_COLORS[(res.regionId ?? 0) % REGION_COLORS.length].main
    showTopToast(res.message || '不应全部排除', dot)
    return
  }
  if (res.type === 'marked_x' || res.type === 'erased_x') {
    vibrate('light')
    audioManager.playSfx('sfx_x')
    syncFromEngine()
  }
}

function onDoubleTap(r: number, c: number) {
  if (!engine.value || showWinModal.value || showReviveModal.value) return
  resetIdleHintTimer()
  const res = engine.value.revealCell(r, c)
  if (res.type === 'revealed_ok' || res.type === 'won') {
    vibrate('medium')
    justRevealedKey.value = `${r},${c}`
    if (hintCell.value === `${r},${c}`) hintCell.value = ''
    const skin = PET_SKINS.find((p) => p.id === store.equippedPet)
    audioManager.playSfx(skin?.sfx || 'sfx_pet_cat')
    syncFromEngine()
    if (res.type === 'won') {
      handleWinSequence()
    }
  } else if (res.type === 'revealed_err') {
    vibrate('heavy')
    audioManager.playSfx('sfx_err')
    triggerShake(r, c, 'err')
    showTopToast(res.message || '这里没有宠物哦！（红心 -1）')
    syncFromEngine()
    if (engine.value.hearts <= 0) {
      showReviveModal.value = true
    }
  }
}

function handleWinSequence() {
  if (!level.value) return
  if (idleTimer) clearTimeout(idleTimer)
  audioManager.playSfx('sfx_win')
  // All pets light up in wave (~920ms)
  const keys = level.value.solution.map(([r, c]) => `${r},${c}`)
  keys.forEach((k, idx) => {
    setTimeout(() => {
      winGlowKeys.value = [...winGlowKeys.value, k]
    }, idx * 80)
  })
  setTimeout(() => {
    const res = store.onLevelWin(level.value!.id, isDaily.value, elapsedSec.value)
    if (res.streakBonus) {
      showTopToast('🔥 3连胜达成！体力 ⚡+2 已到账！')
    }
    showWinModal.value = true
  }, 920)
}

function onUndo() {
  if (!engine.value) return
  if (engine.value.undo()) {
    vibrate('light')
    syncFromEngine()
  }
}

async function onHint() {
  if (!engine.value || showWinModal.value) return
  if (store.hints <= 0) {
    const ok = await showRewardedAd('hint')
    if (ok) store.addHint(1)
    else return
  }
  if (!store.useHint()) return
  const hint = engine.value.getHint()
  if (hint) {
    hintCell.value = `${hint.cell[0]},${hint.cell[1]}`
    vibrate('light')
    showTopToast(hint.reason, '', 4200)
  }
}

function skipTutorial() {
  tutorial.value?.skip()
  boardState.value = [...boardState.value]
}

function triggerFlyCoins() {
  flyingCoins.value = true
  audioManager.playSfx('sfx_coin')
  setTimeout(() => {
    flyingCoins.value = false
  }, 900)
}

async function claim10xReward() {
  const ok = await showRewardedAd('win_10x')
  if (ok) {
    claimed10x.value = true
    store.addCoins(50)
    triggerFlyCoins()
  }
}

function claimChest() {
  if (store.claimStageChest()) {
    triggerFlyCoins()
    uni.showToast({ title: '阶段宝箱：🪙+30 💡+1', icon: 'none' })
  }
}

async function onReviveAd() {
  const ok = await showRewardedAd('revive')
  if (ok && engine.value) {
    engine.value.revive()
    syncFromEngine()
    showReviveModal.value = false
    resetIdleHintTimer()
  }
}

function onRestartBreakStreak() {
  store.breakStreak()
  if (!isDaily.value && !store.consumeEnergyForLevel()) {
    uni.showToast({ title: '体力不足，返回主页补充体力吧', icon: 'none' })
    uni.navigateBack()
    return
  }
  if (level.value) initLevel(level.value.id, isDaily.value)
}

function goNextLevel() {
  triggerFlyCoins()
  if (isDaily.value) {
    uni.navigateBack()
    return
  }
  if (!store.consumeEnergyForLevel()) {
    uni.showToast({ title: '体力不足，返回主页补充体力吧', icon: 'none' })
    uni.navigateBack()
    return
  }
  initLevel(store.currentLevel, false)
}

function doShare() {
  shareGame(`我在《猫猫藏哪啦》第${level.value?.id}关仅用时 ${formatTime(elapsedSec.value)}，来挑战吧！`)
}

function goBack() {
  uni.navigateBack()
}

onLoad((opts: any) => {
  capsule.value = getCapsuleLayout()
  const daily = opts?.mode === 'daily'
  const lvId = Number(opts?.level) || store.currentLevel
  initLevel(lvId, daily)
})

onBeforeUnmount(() => {
  if (secTimer) clearInterval(secTimer)
  if (idleTimer) clearTimeout(idleTimer)
  if (toastTimer) clearTimeout(toastTimer)
})
</script>

<style lang="scss" scoped>
.game-page {
  position: relative;
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  padding-bottom: env(safe-area-inset-bottom);
  box-sizing: border-box;
}

.game-hud { padding-left: 24rpx; }
.hud-left { display: flex; align-items: center; gap: 14rpx; }

.hud-btn, .hud-pill {
  height: 60rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 6rpx 14rpx rgba(42, 92, 68, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 20rpx;
  font-size: 26rpx;
  font-weight: 800;
}

.hud-btn { width: 60rpx; padding: 0; }
.relax-tag {
  margin-left: 10rpx;
  padding: 2rpx 12rpx;
  border-radius: 999rpx;
  background: #e3f9dc;
  color: #2f9e10;
  font-size: 20rpx;
}
.hearts-pill { gap: 6rpx; }
.heart-ico { font-size: 28rpx; }

.sub-bar {
  display: flex;
  justify-content: center;
  gap: 24rpx;
  margin-top: 12rpx;
}
.sub-chip {
  padding: 6rpx 22rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.78);
  font-size: 24rpx;
  font-weight: 700;
  color: #466153;
}

.mini-rules-bar {
  display: flex;
  justify-content: center;
  gap: 10rpx;
  margin: 10rpx 20rpx 0;
}
.rule-pill {
  padding: 6rpx 14rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.86);
  box-shadow: 0 4rpx 10rpx rgba(42, 92, 68, 0.08);
  font-size: 20rpx;
  font-weight: 700;
  color: #3f5c4d;
  white-space: nowrap;
}

.top-toast {
  position: fixed;
  top: 168rpx;
  left: 50%;
  transform: translateX(-50%);
  max-width: 660rpx;
  padding: 14rpx 28rpx;
  border-radius: 999rpx;
  background: rgba(30, 40, 36, 0.9);
  color: #ffffff;
  font-size: 24rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 12rpx;
  z-index: 60;
}
.toast-dot { width: 22rpx; height: 22rpx; border-radius: 50%; flex-shrink: 0; }

.tut-bubble {
  margin: 14rpx 32rpx 0;
  padding: 14rpx 20rpx;
  border-radius: 26rpx;
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 8rpx 20rpx rgba(42, 92, 68, 0.12);
  display: flex;
  align-items: center;
  gap: 16rpx;
}
.tut-body { flex: 1; }
.tut-head { display: flex; justify-content: space-between; margin-bottom: 4rpx; }
.tut-step { font-size: 22rpx; font-weight: 800; color: #3eb218; }
.tut-skip { font-size: 22rpx; color: #8c9ba5; padding: 0 8rpx; }
.tut-text { font-size: 24rpx; font-weight: 600; color: #2c3e50; line-height: 1.4; }

.board-stage {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bottom-bar {
  display: flex;
  justify-content: center;
  gap: 28rpx;
  padding: 16rpx 32rpx 32rpx;
}
.tool-btn {
  width: 186rpx;
  height: 86rpx;
  border-radius: 28rpx;
  background: rgba(255, 255, 255, 0.95);
  border-bottom: 6rpx solid #d4e4dc;
  box-shadow: 0 8rpx 16rpx rgba(42, 92, 68, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  font-size: 26rpx;
  font-weight: 800;
}
.hint-btn {
  background: #fff7db;
  border-bottom-color: #e6bc45;
  color: #b56e00;
}

/* Flying coins */
.fly-coins { position: fixed; inset: 0; pointer-events: none; z-index: 120; }
.fly-coin {
  position: absolute;
  left: 50%;
  top: 55%;
  font-size: 40rpx;
  animation: coin-fly 0.75s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
}
@keyframes coin-fly {
  0% { transform: translate(-50%, -50%) scale(0.8); opacity: 1; }
  100% { transform: translate(-260rpx, -520rpx) scale(0.5); opacity: 0; }
}

/* Modals */
.modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(20, 32, 26, 0.58);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 99;
}
.modal-card {
  position: relative;
  width: 620rpx;
  background: #ffffff;
  border-radius: 36rpx;
  padding: 36rpx 32rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  overflow: hidden;
  box-sizing: border-box;
}
.sunburst {
  position: absolute;
  top: -120rpx;
  width: 420rpx;
  height: 420rpx;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 212, 38, 0.45), rgba(255, 212, 38, 0));
  pointer-events: none;
}
.laurel-wrap { display: flex; align-items: center; gap: 12rpx; z-index: 2; }
.laurel-side { font-size: 64rpx; }
.laurel-side.flip { transform: scaleX(-1); }

.win-title { font-size: 40rpx; font-weight: 900; margin-top: 12rpx; z-index: 2; }
.win-sub { font-size: 26rpx; color: #5c7066; margin: 10rpx 0 24rpx; text-align: center; }

.chest-box {
  width: 100%;
  padding: 18rpx 22rpx;
  border-radius: 22rpx;
  background: #f5faf7;
  margin-bottom: 24rpx;
  box-sizing: border-box;
}
.chest-head { display: flex; justify-content: space-between; font-size: 24rpx; font-weight: 700; margin-bottom: 10rpx; }
.chest-claim { color: #ff7a14; font-weight: 900; }
.chest-bar { height: 16rpx; border-radius: 999rpx; background: #dfeae4; overflow: hidden; }
.chest-fill { height: 100%; background: linear-gradient(90deg, #62df35, #ffd426); transition: width 400ms ease; }

.win-actions { width: 100%; display: flex; flex-direction: column; gap: 16rpx; }
.btn-green-lg, .btn-orange-lg, .btn-blue-lg, .btn-gray-lg {
  width: 100%;
  height: 88rpx;
  border-radius: 999rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  font-weight: 800;
  color: #ffffff;
}
.btn-green-lg { background: linear-gradient(180deg, #74eb48, #4ec924); border-bottom: 6rpx solid #349812; }
.btn-orange-lg { background: linear-gradient(180deg, #ff9d3b, #ff7a14); border-bottom: 6rpx solid #c95200; }
.btn-blue-lg { background: linear-gradient(180deg, #56ccff, #1ca3ec); border-bottom: 6rpx solid #0284c7; }
.btn-gray-lg { background: #e2ece7; color: #5c7066; }

.share-title { font-size: 34rpx; font-weight: 900; }
.share-sub { font-size: 24rpx; color: #5c7066; margin: 8rpx 0 20rpx; }
.mini-board {
  width: 420rpx;
  height: 420rpx;
  display: grid;
  gap: 6rpx;
  padding: 12rpx;
  border-radius: 24rpx;
  background: #f0f6f3;
  margin-bottom: 24rpx;
}
.mini-cell {
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.mini-pet { font-size: 24rpx; }

.guide-list { display: flex; flex-direction: column; gap: 14rpx; margin: 20rpx 0 28rpx; }
.guide-item { font-size: 26rpx; color: #3c4f46; line-height: 1.5; }
</style>
