import { ADD_TO_DESKTOP_STEPS } from '@/core/addToDesktopReward'
import {
  AGE_RATING_CLAUSES,
  AGE_RATING_TITLE,
  HEALTH_GAME_ADVICE_LINES
} from '@/core/ageRatingCompliance'
import { CHECKIN_7DAY_REWARDS as CHECKIN_LOOP_REWARDS, getCheckInLoopStatus } from '@/core/checkinLoopManager'
import { BG_THEMES } from '@/core/config'
import { SecretTapDetector } from '@/core/devSecretMenu'
import {
  AD_REFILL_AMOUNT,
  addStamina as addStaminaOverhaul,
  claimDailyFreeStamina,
  COIN_REFILL_AMOUNT,
  COIN_REFILL_COST,
  DAILY_FREE_REFILL_AMOUNT,
  DAILY_FREE_REFILL_LIMIT,
  MAX_STAMINA,
  syncAndGetStamina
} from '@/core/staminaOverhaul'
import { mountTransparentGameClubOver, setGameClubOverlayVisible } from '@/core/gameClubCloudOverlay'
import { GameEngine } from '@/core/gameEngine'
import { isRewardedAdAvailable } from '@/core/wxAdComplianceWrapper'
import { wechatAd } from '@/core/wechatAdManager'
import { branchAnalytics, type AdSceneKey } from '@/core/branchAnalytics'
import { dualBgm } from '@/core/dualBgmPlayer'
import { initWeChatShareMenu, shareVictoryToFriend } from '@/core/wxShareSetup'
import {
  checkShortcutEligibility,
  claimShortcutReward,
  getShortcutRewardState,
  initShortcutRewardListener,
  SHORTCUT_REWARD_COINS,
  SHORTCUT_REWARD_HINTS
} from '@/core/wxShortcutReward'
import {
  initVibrationSetting,
  setVibrationEnabled,
  shouldShowStreakExitGuard,
  vibrateLight,
  vibrateMedium
} from '@/core/hapticsAndRetention'
import { HINT_STOCK_CAP, pickDirectRevealHint } from '@/core/hintAndCapSystem'
import { JELLY_PALETTE } from '@/core/hintEngine'
import {
  areAllTargetsCrossed,
  isCellInList,
  TUTORIAL_4X4_REGIONS,
  TUTORIAL_4X4_SOLUTION,
  TUTORIAL_STEPS,
  type TutorialStepId
} from '@/core/interactiveOnboarding'
import {
  activateDailyFreeTrial,
  AUTO_X_COIN_COST,
  AUTO_X_ROUNDS_PER_UNLOCK,
  consumeAutoXRoundOnWin,
  getAutoXStatus,
  grantAutoXRounds
} from '@/core/autoMarkPrivilege'
import { CinematicJuiceFxEngine, interpolateSwipeCells } from '@/core/cinematicJuiceFxEngine'
import { evalJellyScale, JELLY_TILES_10 } from '@/core/jellyTilesAndBounce'
import { drawColorblindPatternOverlay } from '@/core/colorblindPatternOverlay'
import {
  collectAutoEliminateTargets,
  getJuiceFxMode,
  getTopPetStageEnabled,
  JUICE_FX_LABELS,
  setJuiceFxMode,
  setTopPetStageEnabled,
  type JuiceFxMode
} from '@/core/juiceFxEngine'
import { getDailyLevel, getLevelById, getMainLevelSync, TOTAL_LEVELS } from '@/core/levelLoader'
import { computeBoardTilePetTransform } from '@/core/petAliveAnimator'
import { drawVectorSpark, PetRarity60FpsAnimator, type PetRarity } from '@/core/petRarity60fpsAnimator'
import { drawUiIcon, preloadUiIcons } from '@/core/uiIconRegistry'
import { drawPolishedRuleBar } from '@/core/ruleBarRenderer'
import { drawComboBadge, floatingText } from '@/core/floatingTextSystem'
import { pickComboPraisePhrase, pickPetRevealPhrase, pickVictoryBannerText } from '@/core/petRevealQuotes'
import { drawHomeCtaButton } from '@/core/homeCtaButtonRenderer'
import { drawVictoryPetSpeechBubble, pickNextVictoryQuote, pickVictoryPetQuote } from '@/core/petVictoryQuotes'
import { victoryBoardWave } from '@/core/victoryBoardWaveAnimator'
import { computeBottomToolbarLayout } from '@/modules/toolbarSafeAreaCheck'
import {
  DAILY_CHALLENGE_CONFIG,
  isDailyChallengeClearedToday,
  getDailyChallengeState,
  recordDailyChallengeClear,
  claimDailyMilestoneIfEligible,
  buildDailyLeaderboardView,
  drawDailyLeaderboardCard,
  getTodayDateKey
} from '@/modules/dailyChallengeV150'
import {
  drawDailyChallengeEntryModal,
  DAILY_SETTLEMENT_DOUBLE_BTN_TEXT
} from '@/modules/dailyChallengeUiPolish'
import { HintDoubleTapHelper } from '@/modules/hintDoubleTapHelper'
import {
  computeDynamicToolbarLayout,
  triggerAssistShare,
  drawShareBadgeIcon,
  ASSIST_CONFIG
} from '@/modules/toolbarDynamicV150'
import {
  getUnifiedTimerDisplay,
  getDailyToolAccess
} from '@/modules/dailyChallengeFixesV150'
import {
  applyAutoClearOnEnable,
  pickStaticAssistShareImage,
  shouldTriggerPatternGuide
} from '@/modules/preSubmitFixesV150'
import { drawPolishedHomeTopHud, drawSettingsButton, preloadSettingsIcon } from '@/core/topHudRenderer'
import { drawPolishedInGameStatusBar } from '@/core/inGameStatusBarRenderer'
import { drawPolishedSettingsModal } from '@/core/settingsModalRenderer'
import { drawPolishedAutoClearModal } from '@/core/autoClearModalRenderer'
import {
  drawThemedBackground,
  drawThemePreviewModal,
  drawThemeSwatchRow,
  HOME_THEMES
} from '@/core/homeThemeSystem'
import {
  checkTriggeredMilestone,
  drawCategoryCollectionBar,
  drawNewPetArrivalModal,
  drawVictoryMilestoneBar,
  getNextPetMilestone,
  sortPetsByRarity
} from '@/core/petMilestoneAndCollection'
import { drawPolishedTutorialSwipePath } from '@/core/tutorialPathRenderer'
import {
  checkNewUnlockForLevel,
  isFeatureUnlocked,
  type FeatureUnlockDef
} from '@/core/progressiveUnlock'
import {
  CHECKIN_7DAY_REWARDS_V2,
  consumeFindCat,
  consumeLogicHint,
  FIND_CAT_COIN_COST,
  getChestRewardForLevel,
  getPropInventory,
  grantPropsWithCap,
  LOGIC_HINT_COIN_COST,
  markGuidedTrialDone,
  MAX_PROP_SLOT_CAP,
  prepareGuidedUnlockTrial,
  SHORTCUT_REWARD_V2
} from '@/core/propEconomyManager'
import { analyzeSmartLogicHint, type SmartLogicHintResult } from '@/core/smartLogicHint'
import { getRarityRevealFX } from '@/core/rarityFeedback'
import { CanvasSwipeTabController, type TabRect } from '@/core/petDexSwipeTabs'
import { CHECKIN_7DAY_REWARDS, DAILY_FIRST_WIN_COINS, getNextCheckinDay } from '@/core/retentionRewards'
import {
  computeUPathAroundPet,
  evaluateTutorialCellTouch,
  shouldAutoAdvanceMarkStep
} from '@/core/tutorialStepAdvanceFix'
import { VictorySettlementGuard, type VictoryGuardHooks } from '@/core/victorySettlementGuard'
import type { LevelData } from '@/core/types'
import {
  getSeriesProgress,
  RARITY_STYLE,
  SKIN_SERIES_8,
  SKINS_48,
  SKINS_BY_ID,
  type SkinItem,
  type SkinSeriesId
} from '@/data/skinsCatalog48'
import { CanvasSprite20Instance, ensureSkinsSubpackageLoaded } from '@/data/Sprite20Player'
import { AssetStore } from './assets'
import { healingAudio } from './audioManager'
import { getNextSwipePitch, triggerCrispHaptic } from './crispAudioAndHaptics'
import {
  drawBackArrow,
  drawBoltIcon,
  drawBookIcon,
  drawBulbIcon,
  drawCalendarIcon,
  drawCloseIcon,
  drawCoinIcon,
  drawGearIcon,
  drawGiftIcon,
  drawHeartIcon,
  drawPaletteIcon,
  drawPauseIcon,
  drawUndoIcon,
  drawVolumeIcon
} from './icons'
import type { PlatformAdapter, PointerEventData } from './platform'
import { CURRENT_LEVELS_VERSION, PlayerState } from './playerState'

interface HitRect {
  id: string
  x: number
  y: number
  w: number
  h: number
  onTap: () => void
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  color: string
  size: number
  kind: 'star' | 'confetti' | 'coin'
  tx?: number
  ty?: number
}

interface Shockwave {
  x: number
  y: number
  start: number
  dur: number
  color?: string
}

export class MaomaoCanvasApp {
  private p: PlatformAdapter
  private assets = new AssetStore()
  private player: PlayerState

  private scene: 'home' | 'game' = 'home'
  private modal:
    | ''
    | 'skins'
    | 'buyConfirm'
    | 'settings'
    | 'checkin'
    | 'dailyIntro'
    | 'dailyTimeout'
    | 'dailyDone'
    | 'guide'
    | 'pause'
    | 'exitConfirm'
    | 'win'
    | 'revive'
    | 'energy'
    | 'desktopReward'
    | 'ageRating'
    | 'autoXModal'
    | 'devMenu'
    | 'featureUnlock' = ''
  private pendingBuySkin: SkinItem | null = null
  private pendingNextLevel: number | null = null
  private activeSkinTab: 'all' | SkinSeriesId = 'all'
  private selectedShopPetId = 'cat'
  private skinPage = 0
  private lastChestDisplay = '0/5'
  private lastFirstWinToday = false
  private claimedFirstWinAd = false
  private didReviveInRun = false
  private lastWinSummary: {
    elapsedSec: number
    mistakes: number
    stars: 1 | 2 | 3
    score: number
    baseCoins: number
    firstWinCoins: number
    chestCoins: number
    streakCoins: number
    totalCoins: number
    extraAdCoins: number
  } | null = null
  private isReplayOnboarding = false
  private adOverlayText = ''
  private cellBounce = new Map<string, { kind: 'tap' | 'reveal'; start: number }>()

  // Game state
  private isDaily = false
  private level: LevelData | null = null
  private engine: GameEngine | null = null
  private onboardingStep: TutorialStepId = 'DONE'
  private levelStartTs = 0
  private bigBoardBannerUntil = 0
  private elapsedMs = 0
  private lastFrameTs = 0
  private shakeCell = ''
  private shakeUntil = 0
  private winGlowStart = 0
  private claimed10x = false

  // Toast
  private toastText = ''
  private toastColor = ''
  private toastUntil = 0

  // 20-frame 12 FPS sprite players
  private heroSprite = new CanvasSprite20Instance(12)
  private buddySprite = new CanvasSprite20Instance(12)
  private shopPreviewSprite = new CanvasSprite20Instance(12)
  private cellSprites = new Map<string, CanvasSprite20Instance>()
  private heroActUntil = 0
  private justRevealedKey = ''
  private justRevealedStart = 0
  private nextGlanceTs = 0
  private glanceKey = ''
  private glanceDir = 1
  private glanceStart = 0
  private bgmStarted = false

  // Board layout (ABSOLUTELY LOCKED coordinates) & pointer gesture
  private boardRect = { x: 0, y: 0, size: 0, cellSize: 0, gap: 4 }
  private isDragging = false
  private dragMoved = false
  private dragStartCell: [number, number] | null = null
  private dragLastKey = ''
  private dragTargetX = true
  private dragSnapTaken = false
  private lastTapKey = ''
  private lastTapTs = 0
  private spotlightNudgeUntil = 0
  private tapAgainCell: { r: number; c: number; until: number } | null = null
  private step7Targets: { r: number; c: number }[] = []
  private step7SwipedCount = 0
  private gentleTipText = ''
  private gentleTipUntil = 0
  private skinTabCtrl = new CanvasSwipeTabController()
  private skinTabArea = { x: 0, y: 0, w: 0, h: 0 }
  private skinTabRects: TabRect[] = []
  private isDraggingSkinTabs = false
  private splashStartTs = Date.now()
  private victoryGuard = new VictorySettlementGuard()
  private activeVictoryHooks: VictoryGuardHooks | null = null
  private juiceFx = new CinematicJuiceFxEngine()
  private comboBadgeCount = 0
  private comboBadgeUntil = 0
  private devUnlimitedProps = false
  private victoryQuote = ''
  private victoryOpenTs = 0
  private autoNextAfterArrival = false
  private dailyTimeLimitSec = DAILY_CHALLENGE_CONFIG.TIME_LIMIT_SEC
  private previewThemeIndex: number | null = null
  private pendingArrival: {
    petId: string
    petName: string
    rarity: 'R' | 'SR' | 'SSR' | 'SP'
    quote: string
    refundedCoins: number
    suggestMixMode: boolean
  } | null = null
  private homePetAnim = new PetRarity60FpsAnimator()
  private victoryPetAnim = new PetRarity60FpsAnimator()
  private waveFlashCells = new Map<string, number>()
  private cellRevealedAt = new Map<string, number>()
  private devTapDetector = new SecretTapDetector(7, 2500)
  private activeLogicHint: SmartLogicHintResult | null = null
  private hintDoubleTap = new HintDoubleTapHelper()
  private activeUnlockCard: FeatureUnlockDef | null = null
  private guidedTrialTool: 'logic_hint' | 'find_cat' | null = null

  private hitRects: HitRect[] = []
  private particles: Particle[] = []
  private shockwaves: Shockwave[] = []
  private now = 0

  constructor(platform: PlatformAdapter) {
    this.p = platform
    this.player = new PlayerState(platform)
    this.player.data.vibrateOn = initVibrationSetting()
    this.selectedShopPetId = this.player.data.equippedPet
    this.shopPreviewSprite.playLoop()
    preloadUiIcons()
    preloadSettingsIcon()
    wechatAd.preload()
    healingAudio.init(this.player.data.bgmOn, this.player.data.sfxOn, platform.isWechat)
    healingAudio.playBgm('home')
    if (this.player.data.currentLevel >= 2) {
      branchAnalytics.reportFeatureExpose('open_dex')
    }
    this.now = Date.now()
    this.lastFrameTs = this.now
    this.nextGlanceTs = this.now + 2800
    const savedMode = getJuiceFxMode()
    this.juiceFx.setMode(savedMode === 'candy' ? 'candy' : 'rainbow')
    initWeChatShareMenu(() => ({
      level: this.player.data.currentLevel,
      streak: this.player.data.winStreak
    }))
    initShortcutRewardListener(() => {
      this.showToast(`已检测到添加桌面/我的小程序，快去领取 ${SHORTCUT_REWARD_COINS} 金币 + ${SHORTCUT_REWARD_HINTS} 提示！`, '', 3400)
    })
    this.bindInput()
    this.assets.preloadAll(platform, this.player.data.equippedPet).then(() => {
      const eq = SKINS_BY_ID[this.player.data.equippedPet]
      if (eq && !eq.inMainPackage) {
        this.assets.ensureSheet20(eq.id)
      }
    })
    // First-time user: directly enter 4x4 interactive 7-step onboarding board
    if (!this.player.isOnboardingDone()) {
      this.startOnboardingBoard()
    }
    this.loop()
  }

  private startOnboardingBoard(isReplay = false) {
    this.isDaily = false
    this.isReplayOnboarding = isReplay
    this.level = {
      id: 0,
      size: 4,
      seed: 1,
      relax: true,
      regions: TUTORIAL_4X4_REGIONS,
      solution: TUTORIAL_4X4_SOLUTION.map((p) => [p.r, p.c])
    }
    this.engine = new GameEngine(this.level)
    this.onboardingStep = 'STEP1_DOUBLE_TAP_SINGLE'
    this.levelStartTs = Date.now()
    this.elapsedMs = 0
    this.winGlowStart = 0
    this.cellSprites.clear()
    this.cellBounce.clear()
    this.modal = ''
    this.scene = 'game'
  }

  private toggleQuickMute() {
    const muted = !this.player.data.bgmOn && !this.player.data.sfxOn
    const next = muted
    this.player.data.bgmOn = next
    this.player.data.sfxOn = next
    this.player.save()
    healingAudio.setBgmEnabled(next)
    healingAudio.setSfxEnabled(next)
    this.showToast(next ? '已开启音乐与音效' : '已一键静音')
  }

  private vibrate(type: 'light' | 'medium' | 'heavy' = 'light') {
    triggerCrispHaptic(type, this.player.data.vibrateOn)
  }

  private showToast(text: string, color = '', ms = 2600) {
    this.toastText = text
    this.toastColor = color
    this.toastUntil = this.now + ms
  }

  private spawnStarBurst(x: number, y: number, count = 10, colors?: string[], ringColor?: string | null) {
    const palette = colors && colors.length > 0 ? colors : ['#FFE02E', '#F43F8E', '#52D938', '#2EB8FF', '#FF7A1A']
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35
      const spd = 2.0 + Math.random() * 3.4
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.2,
        life: 0,
        maxLife: 42 + Math.random() * 18,
        color: palette[i % palette.length],
        size: 5 + Math.random() * 4,
        kind: 'star'
      })
    }
    const swCol = ringColor || 'rgba(255, 224, 46, 0.85)'
    this.shockwaves.push({ x, y, start: this.now, dur: 460, color: swCol })
    if (ringColor) {
      this.shockwaves.push({ x, y, start: this.now + 110, dur: 460, color: swCol })
    }
  }

  private spawnConfetti(W: number, H: number) {
    const colors = ['#FFE02E', '#F43F8E', '#52D938', '#2EB8FF', '#A855F7', '#FF7A1A']
    for (let i = 0; i < 42; i++) {
      this.particles.push({
        x: W * (0.1 + Math.random() * 0.8),
        y: H * (0.2 + Math.random() * 0.25),
        vx: (Math.random() - 0.5) * 6,
        vy: -3 - Math.random() * 5,
        life: 0,
        maxLife: 65 + Math.random() * 30,
        color: colors[i % colors.length],
        size: 6 + Math.random() * 4,
        kind: 'confetti'
      })
    }
  }

  private spawnFlyCoins(fromX: number, fromY: number, count = 10) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: fromX + (Math.random() - 0.5) * 50,
        y: fromY + (Math.random() - 0.5) * 30,
        vx: (Math.random() - 0.5) * 2.5,
        vy: -2 - Math.random() * 2,
        life: -i * 3,
        maxLife: 38,
        color: '#FFE02E',
        size: 10,
        kind: 'coin',
        tx: 56,
        ty: this.p.safeTop + 16
      })
    }
    healingAudio.playSfx('coin')
  }

  private runRewardedAd(scene: string, onSuccess: () => void) {
    if (!isRewardedAdAvailable()) {
      this.showToast('当前暂未开放视频奖励')
      return
    }
    const sceneMap: Record<string, AdSceneKey> = {
      auto_x: 'auto_clear',
      auto_clear: 'auto_clear',
      '10x': 'victory_10x',
      win_10x: 'victory_10x',
      first_win_double: 'victory_10x',
      victory_10x: 'victory_10x',
      logic_hint: 'hint',
      hint: 'hint',
      find_cat: 'find',
      find: 'find',
      energy: 'stamina',
      stamina: 'stamina',
      revive: 'revive'
    }
    const adScene: AdSceneKey = sceneMap[scene] || 'stamina'
    wechatAd.showRewarded({
      scene: adScene,
      onReward: () => {
        this.adOverlayText = ''
        onSuccess()
      },
      onCancel: () => {
        this.adOverlayText = ''
        this.showToast('完整观看视频才能领取奖励哦')
      },
      onFail: (msg) => {
        this.adOverlayText = ''
        this.showToast(msg || '广告正在赶来的路上，请稍后再试')
      },
      onPauseAudio: () => dualBgm.pauseAll(),
      onResumeAudio: () => dualBgm.setEnabled(this.player.data.bgmOn)
    })
  }

  private bindInput() {
    this.p.onPointerDown((pt) => this.handleDown(pt))
    this.p.onPointerMove((pt) => this.handleMove(pt))
    this.p.onPointerUp((pt) => this.handleUp(pt))
  }

  private pointToCell(pt: PointerEventData): [number, number] | null {
    if (!this.level || this.scene !== 'game' || this.modal || this.adOverlayText) return null
    const { x, y, size } = this.boardRect
    if (pt.x < x || pt.y < y || pt.x >= x + size || pt.y >= y + size) return null
    const n = this.level.size
    const c = Math.min(n - 1, Math.max(0, Math.floor(((pt.x - x) / size) * n)))
    const r = Math.min(n - 1, Math.max(0, Math.floor(((pt.y - y) / size) * n)))
    return [r, c]
  }

  private handleDown(pt: PointerEventData) {
    if (this.adOverlayText) return
    healingAudio.unlockOnFirstGesture()
    if (!this.bgmStarted) {
      this.bgmStarted = true
      healingAudio.playBgm(this.scene === 'home' ? 'home' : 'play')
    }

    // Tap anywhere during "太棒啦！" banner (>= 600ms) to immediately open Victory Modal
    if (this.scene === 'game' && this.winGlowStart > 0 && !this.modal && this.activeVictoryHooks) {
      this.victoryGuard.onTapDuringGreatBanner(this.activeVictoryHooks)
      return
    }

    // Intercept horizontal swipe on Skin Shop category tab bar
    if (
      this.modal === 'skins' &&
      pt.x >= this.skinTabArea.x &&
      pt.x <= this.skinTabArea.x + this.skinTabArea.w &&
      pt.y >= this.skinTabArea.y &&
      pt.y <= this.skinTabArea.y + this.skinTabArea.h
    ) {
      this.isDraggingSkinTabs = true
      this.skinTabCtrl.onTouchStart(pt.x)
      return
    }

    // Check top-most UI hit rects first
    for (let i = this.hitRects.length - 1; i >= 0; i--) {
      const h = this.hitRects[i]
      if (pt.x >= h.x && pt.x <= h.x + h.w && pt.y >= h.y && pt.y <= h.y + h.h) {
        // Mandatory FTUE spotlight guard: block all clicks except the guided button
        if (this.guidedTrialTool === 'logic_hint') {
          if (!this.activeLogicHint && h.id !== 'tool_logic_hint') return
          if (this.activeLogicHint && h.id !== 'smart_hint_apply') return
        } else if (this.guidedTrialTool === 'find_cat') {
          if (h.id !== 'tool_hint') return
        }
        this.vibrate('light')
        h.onTap()
        return
      }
    }

    // Block all click-through to underlying scene or game board while any modal/overlay is open
    if (this.modal || this.pendingArrival || this.adOverlayText) return

    // Smart Logic Hint active: allow double-tapping highlighted target cells (same action as "快速应用")
    if (this.activeLogicHint) {
      const hintCell = this.pointToCell(pt)
      const targetList = (
        this.activeLogicHint.actionCells.length > 0
          ? this.activeLogicHint.actionCells
          : this.activeLogicHint.highlightCells
      ).map((c) => ({ row: c.r, col: c.c }))
      if (hintCell && targetList.some((t) => t.row === hintCell[0] && t.col === hintCell[1])) {
        if (this.hintDoubleTap.onCellTap(hintCell[0], hintCell[1], targetList, this.now)) {
          this.vibrate('light')
          this.applyActiveLogicHint()
        }
        return
      }
      if (this.guidedTrialTool) return
      this.activeLogicHint = null
      this.hintDoubleTap.reset()
      return
    }

    // Block background taps during mandatory FTUE spotlight
    if (this.guidedTrialTool) return

    const cell = this.pointToCell(pt)
    if (cell) {
      // Onboarding step restriction guard + wrong-tap nudge feedback
      if (this.onboardingStep !== 'DONE' && this.onboardingStep !== 'STEP6_FREE_FINISH_TWO') {
        const cfg = TUTORIAL_STEPS[this.onboardingStep]
        if (cfg.expectedAction === 'ack') {
          this.showToast('请先点击下方「明白了」按钮哦~', '', 1800)
          this.spotlightNudgeUntil = this.now + 350
          return
        }
        const activeTargets =
          this.onboardingStep === 'STEP7_SWIPE_CROSS_DEMO' ? this.step7Targets : cfg.allowedCells
        if (activeTargets.length > 0 && !isCellInList(cell[0], cell[1], activeTargets)) {
          this.vibrate('light')
          this.spotlightNudgeUntil = this.now + 350
          this.showToast('请点击亮起的聚光灯格子哦~', '', 1800)
          return
        }
      }
      this.juiceFx.clearSwipeTrail()
      this.isDragging = true
      this.dragMoved = false
      this.dragStartCell = cell
      this.dragLastKey = `${cell[0]},${cell[1]}`
    }
  }

  private handleMove(pt: PointerEventData) {
    if (this.isDraggingSkinTabs) {
      this.skinTabCtrl.onTouchMove(pt.x)
      return
    }
    if (!this.isDragging || !this.engine) return
    this.juiceFx.pushSwipePoint(pt.x, pt.y)
    const cell = this.pointToCell(pt)
    if (!cell) return
    const key = `${cell[0]},${cell[1]}`
    if (key !== this.dragLastKey) {
      const [prevR, prevC] = this.dragLastKey ? this.dragLastKey.split(',').map(Number) : [cell[0], cell[1]]
      const pathCells = interpolateSwipeCells(prevR, prevC, cell[0], cell[1])
      for (const pc of pathCells) {
        // During onboarding mark steps (3/4/7), silently ignore dimmed non-target cells without breaking drag!
        if (this.onboardingStep !== 'DONE' && this.onboardingStep !== 'STEP6_FREE_FINISH_TWO') {
          const cfg = TUTORIAL_STEPS[this.onboardingStep]
          const allowed = this.onboardingStep === 'STEP7_SWIPE_CROSS_DEMO' ? this.step7Targets : cfg.allowedCells
          const decision = evaluateTutorialCellTouch({
            r: pc.r,
            c: pc.c,
            isDragMove: true,
            allowedCells: allowed
          })
          if (decision === 'ignore_silent') continue
        }
        if (!this.dragMoved && this.dragStartCell) {
          this.dragMoved = true
          const [sr, sc] = this.dragStartCell
          this.dragTargetX = this.engine.board[sr][sc] === 0
          this.dragSnapTaken = false
          this.applyCellX(sr, sc, this.dragTargetX, true, true)
          this.dragSnapTaken = true
        }
        this.applyCellX(pc.r, pc.c, this.dragTargetX, !this.dragSnapTaken, true)
        this.dragSnapTaken = true
        this.checkOnboardingMarkProgress()
      }
      this.dragLastKey = key
    }
  }

  private handleUp(pt: PointerEventData) {
    if (this.isDraggingSkinTabs) {
      this.isDraggingSkinTabs = false
      const wasClick = this.skinTabCtrl.onTouchEnd()
      if (wasClick) {
        const contentX = pt.x - this.skinTabArea.x + this.skinTabCtrl.scrollX
        const hit = this.skinTabRects.find((t) => contentX >= t.x && contentX <= t.x + t.width)
        if (hit) {
          this.activeSkinTab = hit.id as 'all' | SkinSeriesId
          this.skinPage = 0
          this.skinTabCtrl.scrollTabToCenter(hit)
          const firstList = hit.id === 'all' ? SKINS_48 : SKINS_48.filter((s) => s.series === hit.id)
          if (firstList.length > 0 && !firstList.some((s) => s.id === this.selectedShopPetId)) {
            this.selectedShopPetId = firstList[0].id
          }
          this.vibrate('light')
          healingAudio.playSfx('click')
        }
      }
      return
    }
    if (!this.isDragging) return
    this.isDragging = false
    this.juiceFx.clearSwipeTrail()
    if (this.dragMoved) {
      if (this.onboardingStep === 'STEP7_SWIPE_CROSS_DEMO' && this.engine) {
        const crossed = this.step7Targets.filter((t) => this.engine!.board[t.r][t.c] === 1).length
        if (crossed >= 2 || crossed >= this.step7Targets.length) {
          this.onboardingStep = 'DONE'
          this.step7Targets = []
          this.player.markOnboardingDone()
          this.showToast('太棒了！教学完成，自由畅玩第 1 关吧~', '', 2600)
        }
      }
      this.dragStartCell = null
      return
    }
    if (this.dragStartCell) {
      const [r, c] = this.dragStartCell
      const key = `${r},${c}`
      const now = Date.now()
      const isDoubleTapStep =
        this.onboardingStep === 'STEP1_DOUBLE_TAP_SINGLE' || this.onboardingStep === 'STEP5_DOUBLE_TAP_LAST_RED'
      const doubleTapWindow = isDoubleTapStep ? 650 : 500
      if (key === this.lastTapKey && now - this.lastTapTs <= doubleTapWindow) {
        this.lastTapKey = ''
        this.lastTapTs = 0
        this.tapAgainCell = null
        if (this.onboardingStep === 'STEP3_TAP_NEIGHBORS' || this.onboardingStep === 'STEP4_TAP_ROW_COL') return
        this.applyReveal(r, c)
      } else {
        this.lastTapKey = key
        this.lastTapTs = now
        if (isDoubleTapStep) {
          this.tapAgainCell = { r, c, until: this.now + 650 }
          this.vibrate('light')
          healingAudio.playSfx('click')
          this.dragStartCell = null
          return
        }
        if (this.engine) {
          this.applyCellX(r, c, this.engine.board[r][c] === 0, true)
          this.checkOnboardingMarkProgress()
        }
      }
    }
    this.dragStartCell = null
  }

  private checkOnboardingMarkProgress() {
    if (!this.engine) return
    if (this.onboardingStep === 'STEP3_TAP_NEIGHBORS') {
      const targets = TUTORIAL_STEPS.STEP3_TAP_NEIGHBORS.allowedCells
      const markedCount = targets.filter((pt) => this.engine!.board[pt.r][pt.c] === 1).length
      if (markedCount >= 2) {
        this.isDragging = false
        const autoFill = [...targets, ...TUTORIAL_STEPS.STEP4_TAP_ROW_COL.allowedCells]
        for (const pt of autoFill) {
          if (this.engine.board[pt.r][pt.c] === 0) {
            this.engine.board[pt.r][pt.c] = 1
            this.cellBounce.set(`${pt.r},${pt.c}`, { kind: 'tap', start: this.now })
          }
        }
        this.showToast('剩下的四周和同行同列我帮你划掉啦~', '', 2200)
        this.onboardingStep = 'STEP5_DOUBLE_TAP_LAST_RED'
      }
    } else if (this.onboardingStep === 'STEP4_TAP_ROW_COL') {
      const targets = TUTORIAL_STEPS.STEP4_TAP_ROW_COL.allowedCells
      if (shouldAutoAdvanceMarkStep(targets, (r, c) => this.engine!.board[r][c] === 1)) {
        this.isDragging = false
        this.onboardingStep = 'STEP5_DOUBLE_TAP_LAST_RED'
      }
    } else if (this.onboardingStep === 'STEP7_SWIPE_CROSS_DEMO') {
      if (shouldAutoAdvanceMarkStep(this.step7Targets, (r, c) => this.engine!.board[r][c] === 1)) {
        this.isDragging = false
        this.onboardingStep = 'DONE'
        this.step7Targets = []
        this.player.markOnboardingDone()
        this.showToast('太棒了！教学完成，自由畅玩第 1 关吧~', '', 2600)
      }
    }
  }

  private applyCellX(r: number, c: number, targetX: boolean, recordSnap: boolean, isDrag = false) {
    if (!this.engine) return
    const res = this.engine.setCellX(r, c, targetX, recordSnap)
    if (res.type === 'marked_x') {
      this.vibrate('light')
      this.cellBounce.set(`${r},${c}`, { kind: 'tap', start: this.now })
      const cx = this.boardRect.x + (c + 0.5) * (this.boardRect.cellSize + this.boardRect.gap)
      const cy = this.boardRect.y + (r + 0.5) * (this.boardRect.cellSize + this.boardRect.gap)
      this.juiceFx.emitMarkX(cx, cy)
      const pitch = getNextSwipePitch(isDrag)
      healingAudio.playSfx('x', false, pitch, true)
      this.persistRunIfMain()
    } else if (res.type === 'erased_x') {
      this.vibrate('light')
      this.cellBounce.set(`${r},${c}`, { kind: 'tap', start: this.now })
      const pitch = getNextSwipePitch(isDrag)
      healingAudio.playSfx('clear', false, pitch, true)
      this.persistRunIfMain()
    }
  }

  private persistRunIfMain() {
    if (!this.isDaily && this.level && this.engine && !this.engine.isWon()) {
      if (this.engine.hearts <= 0) {
        this.player.saveRunProgress(null)
        return
      }
      this.player.saveRunProgress({
        levelId: this.level.id,
        board: this.engine.cloneBoard(),
        hearts: this.engine.hearts,
        elapsedSec: Math.floor(this.elapsedMs / 1000),
        levelsVersion: CURRENT_LEVELS_VERSION
      })
    }
  }

  private applyReveal(r: number, c: number) {
    if (!this.engine || !this.level) return
    const res = this.engine.revealCell(r, c)
    if (res.type === 'revealed_ok' || res.type === 'won') {
      this.vibrate('medium')
      healingAudio.playPetSfx(this.player.data.equippedPet)
      const key = `${r},${c}`
      this.justRevealedKey = key
      this.justRevealedStart = this.now
      this.cellRevealedAt.set(key, this.now)
      this.cellBounce.set(key, { kind: 'reveal', start: this.now })
      const sp = new CanvasSprite20Instance(12)
      sp.playOnce()
      this.cellSprites.set(key, sp)
      const cx = this.boardRect.x + (c + 0.5) * (this.boardRect.size / this.level.size)
      const cy = this.boardRect.y + (r + 0.5) * (this.boardRect.size / this.level.size)
      const curSkin = SKINS_BY_ID[this.player.data.equippedPet] || SKINS_BY_ID.cat
      const fx = getRarityRevealFX(curSkin.rarity)
      this.spawnStarBurst(cx, cy, fx.particleCount, fx.particleColors, fx.ringColor)

      // v1.0.4 Cinematic Juice FX + Commercial Auto-Mark Privilege (default OFF; only marks X when autoX active!)
      const allowDomino = this.level.id !== 0 || this.onboardingStep === 'STEP6_FREE_FINISH_TWO' || this.onboardingStep === 'DONE'
      if (allowDomino) {
        const autoXActive = getAutoXStatus().isActive
        const targets = collectAutoEliminateTargets(this.level.size, this.level.regions, this.engine.board, r, c)
        if (autoXActive && targets.length > 0) {
          this.engine.history.push(this.engine.cloneBoard())
        }
        const bRect = {
          left: this.boardRect.x,
          top: this.boardRect.y,
          right: this.boardRect.x + this.boardRect.size,
          bottom: this.boardRect.y + this.boardRect.size
        }
        const getCenter = (rr: number, cc: number) => ({
          x: this.boardRect.x + (cc + 0.5) * (this.boardRect.cellSize + this.boardRect.gap),
          y: this.boardRect.y + (rr + 0.5) * (this.boardRect.cellSize + this.boardRect.gap)
        })
        const combo = this.juiceFx.triggerCatRevealBlast({
          center: { x: cx, y: cy },
          boardRect: bRect,
          waveTargets: targets,
          enableAutoMarkX: autoXActive,
          getCellCenter: getCenter,
          onCellWaveHit: (rr, cc, idx, shouldMarkX) => {
            const k = `${rr},${cc}`
            this.waveFlashCells.set(k, this.now + 240)
            this.cellBounce.set(k, { kind: 'tap', start: this.now })
            if (shouldMarkX && this.engine && this.engine.board[rr][cc] === 0) {
              this.engine.board[rr][cc] = 1
              const pitch = Math.min(1.45, 1.0 + idx * 0.03)
              healingAudio.playSfx('x', false, pitch, true)
            }
          },
          onComboUpdate: (cb) => {
            if (cb >= 2) {
              this.comboBadgeCount = cb
              this.comboBadgeUntil = this.now + 1800
            }
          },
          onHaptic: (strength) => this.vibrate(strength)
        })
        const cellCx = this.boardRect.x + (c + 0.5) * (this.boardRect.cellSize + this.boardRect.gap)
        const cellCy = this.boardRect.y + (r + 0.5) * (this.boardRect.cellSize + this.boardRect.gap)
        const ownedPets = this.player.data.ownedPets
        const cellReg = this.level.regions[r][c]
        const cellPetId =
          this.player.data.mixPets && ownedPets.length >= 2
            ? ownedPets[(cellReg + this.level.seed) % ownedPets.length]
            : this.player.data.equippedPet
        const revealText = combo >= 3 ? pickComboPraisePhrase(combo) : pickPetRevealPhrase(cellPetId)
        floatingText.spawnChip(cellCx, cellCy - 8, revealText, combo >= 3 ? 'combo' : 'praise')
        if (autoXActive && targets.length > 0) {
          floatingText.spawnChip(cellCx, cellCy - 38, `清格 +${targets.length}`, 'clear')
        }
      }
      this.persistRunIfMain()

      // Advance streamlined 4-step onboarding on reveal
      if (this.onboardingStep === 'STEP1_DOUBLE_TAP_SINGLE') {
        this.onboardingStep = 'STEP3_TAP_NEIGHBORS'
      } else if (this.onboardingStep === 'STEP5_DOUBLE_TAP_LAST_RED') {
        if (this.engine && this.engine.board[2][0] !== 2) {
          this.engine.board[2][0] = 2
          const spAuto = new CanvasSprite20Instance(12)
          spAuto.playOnce()
          this.cellSprites.set('2,0', spAuto)
          this.cellBounce.set('2,0', { kind: 'reveal', start: this.now })
        }
        this.onboardingStep = 'STEP6_FREE_FINISH_TWO'
      }

      if (res.type === 'won') {
        if (this.onboardingStep === 'STEP6_FREE_FINISH_TWO') {
          healingAudio.playSfx('win', true)
          this.winGlowStart = this.now
          this.cellSprites.forEach((s) => s.playLoop())
          this.spawnConfetti(this.p.width, this.p.height)
          this.player.markOnboardingDone()
          setTimeout(() => {
            const wasReplay = this.isReplayOnboarding
            this.isReplayOnboarding = false
            this.onboardingStep = 'DONE'
            this.scene = 'home'
            healingAudio.playBgm('home')
            branchAnalytics.reportFeatureComplete('tutorial')
            this.showToast(wasReplay ? '教学重温完成！' : '学会啦！点击「开始挑战」进入第 1 关吧~', '', 2800)
          }, 1000)
          return
        }

        const wonLevelId = this.level.id
        const wonIsDaily = this.isDaily
        const wonElapsedSec = Math.floor(this.elapsedMs / 1000)
        const hooks: VictoryGuardHooks = {
          onCommitProgress: () => {
            consumeAutoXRoundOnWin()
            if (wonIsDaily) {
              const firstDailyToday = !isDailyChallengeClearedToday()
              recordDailyChallengeClear(wonElapsedSec)
              if (firstDailyToday) {
                this.player.addCoins(DAILY_CHALLENGE_CONFIG.BASE_REWARD_COINS)
                const ms = claimDailyMilestoneIfEligible()
                if (ms) {
                  if (ms.rewardType === 'coins') {
                    this.player.addCoins(ms.coins)
                    this.showToast(`每日挑战${ms.label}已到账！`, '', 3400)
                  } else {
                    const targetRarity = ms.rewardType === 'pet_ssr' ? 'SSR' : 'SR'
                    const unowned = SKINS_48.find(
                      (s) => s.rarity === targetRarity && !this.player.data.ownedPets.includes(s.id)
                    )
                    if (unowned) {
                      this.player.data.ownedPets.push(unowned.id)
                      this.player.save()
                      this.pendingArrival = {
                        petId: unowned.id,
                        petName: unowned.name,
                        rarity: unowned.rarity,
                        quote: pickVictoryPetQuote(unowned.id),
                        refundedCoins: 0,
                        suggestMixMode: true
                      }
                      this.showToast(`每日挑战${ms.label}：解锁「${unowned.name}」！`, '', 3600)
                    } else {
                      this.player.addCoins(ms.coinsFallback)
                      this.showToast(`每日挑战${ms.label}（已拥有，返还 +${ms.coinsFallback} 币）`, '', 3600)
                    }
                  }
                }
              }
              branchAnalytics.reportFeatureComplete('daily_challenge')
            } else {
              branchAnalytics.reportLevelWin(wonLevelId)
              const claimedMs = this.player.data.claimedMilestones || []
              const hitMs = checkTriggeredMilestone(wonLevelId, claimedMs)
              if (hitMs) {
                if (!this.player.data.claimedMilestones) this.player.data.claimedMilestones = []
                this.player.data.claimedMilestones.push(hitMs.level)
                const alreadyOwned = this.player.data.ownedPets.includes(hitMs.petId)
                let refundedCoins = 0
                if (alreadyOwned) {
                  refundedCoins = hitMs.fallbackCoins
                  this.player.addCoins(refundedCoins)
                } else {
                  this.player.data.ownedPets.push(hitMs.petId)
                  this.player.save()
                }
                const sk = SKINS_BY_ID[hitMs.petId]
                this.pendingArrival = {
                  petId: hitMs.petId,
                  petName: sk?.name || hitMs.petId,
                  rarity: hitMs.rarity,
                  quote: pickVictoryPetQuote(hitMs.petId),
                  refundedCoins,
                  suggestMixMode: refundedCoins === 0
                }
              }
            }
            const settle = this.player.onWin(wonLevelId, wonIsDaily, wonElapsedSec)
            this.lastChestDisplay = settle.chestDisplay
            this.lastFirstWinToday = settle.firstWinToday
            this.claimedFirstWinAd = false
            const maxH = this.engine?.maxHearts ?? 2
            const curH = this.engine?.hearts ?? maxH
            const mistakes = Math.max(0, maxH - curH)
            const stars: 1 | 2 | 3 = this.didReviveInRun ? 1 : mistakes === 0 ? 3 : mistakes === 1 ? 2 : 1
            const boardSize = this.level?.size || 5
            const score = Math.max(100, boardSize * 200 + stars * 100 - Math.min(300, wonElapsedSec * 2))
            this.lastWinSummary = {
              elapsedSec: wonElapsedSec,
              mistakes,
              stars,
              score,
              baseCoins: settle.baseCoins,
              firstWinCoins: settle.firstWinCoins,
              chestCoins: settle.chestCoins,
              streakCoins: settle.streakCoins,
              totalCoins: settle.totalCoins,
              extraAdCoins: 0
            }
            if (settle.overflowToast) {
              this.showToast(settle.overflowToast, '', 3600)
            } else if (settle.firstWinToday) {
              this.spawnFlyCoins(this.p.width / 2, this.p.height * 0.45, 10)
              this.showToast(`今日首胜 +${DAILY_FIRST_WIN_COINS} 金币已到账！`, '', 3400)
            } else if (settle.chestOpened) {
              this.spawnFlyCoins(this.p.width / 2, this.p.height * 0.45, 12)
              this.showToast('5关宝箱已开启！+30金币 +1提示 已到账！', '', 3500)
            } else if (settle.isStreakBonus) {
              this.showToast(`3连胜达成！+${settle.streakCoins} 金币 +1 思路已到账！`, '', 3200)
            }
          },
          onShowGreatBanner: () => {
            healingAudio.playSfx('win', true)
            healingAudio.playOrganicSfx('board_expand')
            this.winGlowStart = this.now
            this.toastText = ''
            this.toastUntil = 0
            const gridSize = this.level?.size || 6
            victoryBoardWave.start(
              () => {
                if (this.modal !== 'win' && this.scene === 'game') {
                  hooks.onHideGreatBanner()
                  hooks.onOpenVictoryModal()
                }
              },
              gridSize,
              () => {
                healingAudio.playOrganicSfx('board_collide')
                floatingText.triggerVictoryBanner(pickVictoryBannerText())
                this.vibrate('medium')
              },
              this.now
            )
            this.cellSprites.forEach((s) => s.playLoop())
            this.spawnConfetti(this.p.width, this.p.height)
            if (this.level) {
              const catPts = this.level.solution.map(([sr, sc]) => ({
                x: this.boardRect.x + (sc + 0.5) * (this.boardRect.cellSize + this.boardRect.gap),
                y: this.boardRect.y + (sr + 0.5) * (this.boardRect.cellSize + this.boardRect.gap)
              }))
              this.juiceFx.triggerWinFireworks(
                catPts,
                { x: this.boardRect.x + this.boardRect.size / 2, y: this.boardRect.y + this.boardRect.size / 2 },
                () => healingAudio.playSfx('x', false, 1.15 + Math.random() * 0.25, true)
              )
            }
          },
          onHideGreatBanner: () => {
            this.winGlowStart = 0
          },
          onOpenVictoryModal: () => {
            this.modal = 'win'
            this.victoryQuote = pickVictoryPetQuote(this.player.data.equippedPet)
            this.victoryOpenTs = this.now
            if (wonIsDaily) {
              branchAnalytics.reportShareExpose(wonLevelId)
            }
            branchAnalytics.reportAdExpose('victory_10x')
          },
          isVictoryModalVisible: () => this.modal === 'win'
        }
        this.activeVictoryHooks = hooks
        const gSz = this.level?.size || 6
        const waveSafetyMs = gSz <= 5 ? 1450 : gSz <= 7 ? 1650 : 1820
        this.victoryGuard.triggerVictory(wonLevelId, hooks, waveSafetyMs)
      }
    } else if (res.type === 'revealed_err') {
      this.vibrate('heavy')
      healingAudio.playSfx('err')
      this.shakeCell = `${r},${c}`
      this.shakeUntil = this.now + (this.engine.hearts <= 0 ? 1200 : 480)
      this.showToast('这里没有宠物哦！（红心 -1）')
      this.persistRunIfMain()
      if (this.engine.hearts <= 0) {
        if (!this.isDaily && this.level) {
          branchAnalytics.reportLevelFail(this.level.id)
        }
        branchAnalytics.reportAdExpose('revive')
        this.modal = 'revive'
      }
    }
  }

  private async startLevel(lvId: number, daily = false, forceReset = false, freeRestart = false) {
    this.victoryGuard.reset()
    victoryBoardWave.reset()
    this.autoNextAfterArrival = false
    this.dailyTimeLimitSec = DAILY_CHALLENGE_CONFIG.TIME_LIMIT_SEC
    this.activeVictoryHooks = null
    this.juiceFx.reset()
    this.cellRevealedAt.clear()
    this.activeLogicHint = null
    this.comboBadgeCount = 0
    this.comboBadgeUntil = 0
    floatingText.clearAll()
    const rawSaved = !daily && !forceReset ? this.player.data.savedRun : null
    if (rawSaved && rawSaved.hearts <= 0) {
      this.player.saveRunProgress(null)
    }
    const saved = rawSaved && rawSaved.hearts > 0 ? rawSaved : null
    const resuming = !!(saved && saved.levelId === lvId && saved.levelsVersion === CURRENT_LEVELS_VERSION && saved.hearts > 0)

    if (forceReset && !daily) {
      this.player.data.chargedLevelId = null
      this.player.saveRunProgress(null)
    }
    this.didReviveInRun = false
    this.lastWinSummary = null

    if (!daily && !resuming && !freeRestart && !this.player.chargeForLevel(lvId)) {
      this.pendingNextLevel = lvId
      this.modal = 'energy'
      return
    }
    this.pendingNextLevel = null

    this.isDaily = daily
    const lv = daily ? getDailyLevel() : getMainLevelSync(lvId) || (await getLevelById(lvId))
    this.level = lv
    const maxHearts = !daily && lv.id >= 1 && lv.id <= 5 ? 3 : 2
    this.engine = new GameEngine(lv, maxHearts)
    if (resuming && saved) {
      this.engine.board = saved.board.map((row) => row.slice())
      this.engine.hearts = saved.hearts
      this.elapsedMs = saved.elapsedSec * 1000
    } else {
      this.elapsedMs = 0
    }
    this.onboardingStep = 'DONE'
    this.tapAgainCell = null
    this.step7Targets = []
    this.levelStartTs = this.now
    this.bigBoardBannerUntil = !daily && lv.isBoss ? this.now + 1200 : 0
    const hasShownPatternGuide = !!this.p.storageGet('maomao_bigboard_cb_tip_shown', '')
    if (shouldTriggerPatternGuide(lvId, daily, hasShownPatternGuide) && !this.player.data.colorblind) {
      this.p.storageSet('maomao_bigboard_cb_tip_shown', '1')
      this.gentleTipText = '新解锁「纹路」功能，可点左下角开启更好区分色块哦~'
      this.gentleTipUntil = this.now + 3500
    } else if (!daily && lvId === 2) {
      this.gentleTipText = '小技巧：先找格子最少的色块下手~'
      this.gentleTipUntil = this.now + 3000
    } else if (!daily && lvId === 3) {
      this.gentleTipText = '小技巧：每行每列只藏 1 只萌宠，先划 × 排除更稳哦~'
      this.gentleTipUntil = this.now + 3000
    } else {
      this.gentleTipText = ''
      this.gentleTipUntil = 0
    }
    this.winGlowStart = 0
    this.claimed10x = false
    this.justRevealedKey = ''
    this.justRevealedStart = 0
    this.cellSprites.clear()
    this.cellBounce.clear()
    this.modal = ''
    this.scene = 'game'
    if (!daily && lvId >= 1) {
      branchAnalytics.reportLevelStart(lvId)
      const inv = getPropInventory()
      if (inv.logicHints <= 0) branchAnalytics.reportAdExpose('hint')
      if (inv.findCats <= 0) branchAnalytics.reportAdExpose('find')
    }
    this.guidedTrialTool = null
    if (!daily && lvId >= 1) {
      if (lvId === 3 && this.player.data.clearedCount < 3 && prepareGuidedUnlockTrial('logic_hint')) {
        this.guidedTrialTool = 'logic_hint'
      } else if (lvId === 5 && this.player.data.clearedCount < 5 && prepareGuidedUnlockTrial('find_cat')) {
        this.guidedTrialTool = 'find_cat'
      }
      const unlocked = checkNewUnlockForLevel(lvId)
      if (unlocked) {
        if (unlocked.key === 'auto_clear_x') {
          grantAutoXRounds(1)
        }
        // For logic_hint (Lv3) & find_cat (Lv5), go straight into mandatory spotlight FTUE instead of a dismissible card
        if (!this.guidedTrialTool) {
          this.activeUnlockCard =
            unlocked.key === 'mix_and_bg' && this.player.data.ownedPets.length < 2
              ? {
                  ...unlocked,
                  title: '解锁：治愈底色！',
                  desc: '去图鉴底部切换马卡龙治愈底色吧！（图鉴再解锁 1 只萌宠即可开启百变混搭）'
                }
              : unlocked
          this.modal = 'featureUnlock'
        }
      }
    }
    healingAudio.playBgm('play')
    healingAudio.playSfx('deal')
  }

  private loop() {
    const ts = Date.now()
    const dt = Math.min(100, Math.max(0, ts - this.lastFrameTs))
    this.lastFrameTs = ts
    this.now = ts
    try {
      if (this.scene === 'game' && !this.modal && !this.adOverlayText && this.winGlowStart === 0 && this.onboardingStep === 'DONE') {
        this.elapsedMs += dt
      }
      this.heroSprite.update(dt)
      this.buddySprite.update(dt)
      if (this.modal === 'skins' || this.modal === 'buyConfirm' || this.modal === 'win') {
        this.shopPreviewSprite.update(dt)
      }
      if (this.modal === 'skins') {
        this.skinTabCtrl.update()
      }
      this.cellSprites.forEach((sp) => sp.update(dt))
      // Subtle idle glance for already-found pets every 2.5s ~ 4.5s
      if (this.scene === 'game' && this.engine && ts >= this.nextGlanceTs) {
        const found: string[] = []
        for (let r = 0; r < this.engine.level.size; r++) {
          for (let c = 0; c < this.engine.level.size; c++) {
            if (this.engine.board[r][c] === 2) found.push(`${r},${c}`)
          }
        }
        if (found.length > 0) {
          this.glanceKey = found[Math.floor(Math.random() * found.length)]
          this.glanceDir = Math.random() < 0.5 ? -1 : 1
          this.glanceStart = ts
        }
        this.nextGlanceTs = ts + 2500 + Math.random() * 2000
      }
      this.render()
    } catch (err) {
      const ctx = this.p.ctx
      ctx.fillStyle = '#B91C1C'
      ctx.fillRect(0, 0, this.p.width, this.p.height)
      ctx.fillStyle = '#FFFFFF'
      ctx.font = '13px sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText('RENDER ERROR: ' + String((err as any)?.message || err), 14, this.p.safeTop + 40)
      return
    }
    this.p.requestFrame(() => this.loop())
  }

  private addHit(id: string, x: number, y: number, w: number, h: number, onTap: () => void) {
    this.hitRects.push({ id, x, y, w, h, onTap })
  }

  private roundRect(x: number, y: number, w: number, h: number, r: number) {
    const ctx = this.p.ctx
    const rad = Math.min(r, w / 2, h / 2)
    ctx.beginPath()
    ctx.moveTo(x + rad, y)
    ctx.arcTo(x + w, y, x + w, y + h, rad)
    ctx.arcTo(x + w, y + h, x, y + h, rad)
    ctx.arcTo(x, y + h, x, y, rad)
    ctx.arcTo(x, y, x + w, y, rad)
    ctx.closePath()
  }

  private drawPet(
    petId: string,
    cx: number,
    cy: number,
    size: number,
    acting: boolean,
    breathing: boolean,
    extraDx = 0,
    extraRot = 0,
    spriteInst?: CanvasSprite20Instance
  ) {
    const ctx = this.p.ctx
    const sheet20 = spriteInst ? this.assets.getSheet20(petId) : undefined
    const thumb = this.assets.getThumb(petId)

    ctx.save()
    let dy = 0
    let sx = 1
    let sy = 1
    let rot = extraRot
    if (acting && !spriteInst) {
      rot = -0.05
      sx = 1.03
      sy = 0.98
      dy = -2
    } else if (breathing) {
      const wave = Math.sin(this.now / 420)
      dy = wave * -3
      sx = 1 + wave * 0.018
      sy = 1 - wave * 0.018
    }
    ctx.translate(cx + extraDx, cy + dy)
    ctx.rotate(rot)
    ctx.scale(sx, sy)

    if (spriteInst && sheet20 && sheet20.width >= 2800) {
      spriteInst.draw(ctx, sheet20, -size / 2, -size / 2, size, size)
    } else if (thumb) {
      ctx.drawImage(thumb, -size / 2, -size / 2, size, size)
    } else {
      // Pure-vector cute cat-head placeholder on slow/offline networks (NO Emoji)
      const r = size * 0.34
      ctx.fillStyle = '#FFF7ED'
      ctx.strokeStyle = '#D97706'
      ctx.lineWidth = Math.max(1.5, size * 0.045)
      // Left & right ears
      ctx.beginPath()
      ctx.moveTo(-r * 0.72, -r * 0.35)
      ctx.lineTo(-r * 0.85, -r * 1.05)
      ctx.lineTo(-r * 0.18, -r * 0.75)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(r * 0.72, -r * 0.35)
      ctx.lineTo(r * 0.85, -r * 1.05)
      ctx.lineTo(r * 0.18, -r * 0.75)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
      // Face circle
      ctx.beginPath()
      ctx.arc(0, r * 0.05, r, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      // Eyes & nose
      ctx.fillStyle = '#5D4037'
      ctx.beginPath()
      ctx.arc(-r * 0.34, -r * 0.02, Math.max(1.5, r * 0.13), 0, Math.PI * 2)
      ctx.arc(r * 0.34, -r * 0.02, Math.max(1.5, r * 0.13), 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#FB7185'
      ctx.beginPath()
      ctx.arc(0, r * 0.22, Math.max(1.3, r * 0.11), 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  private drawPillBg(x: number, y: number, w: number, h: number, bg = 'rgba(255,255,255,0.95)') {
    const ctx = this.p.ctx
    ctx.save()
    ctx.shadowColor = 'rgba(42, 92, 68, 0.13)'
    ctx.shadowBlur = 8
    ctx.shadowOffsetY = 3
    this.roundRect(x, y, w, h, h / 2)
    ctx.fillStyle = bg
    ctx.fill()
    ctx.restore()
  }

  private fDisp(px: number, weight = 800): string {
    const fam = px >= 18 ? this.p.displayFont : this.p.bodyFont
    return `${weight} ${px}px ${fam}`
  }

  private fBody(px: number, weight = 600): string {
    return `${weight} ${px}px ${this.p.bodyFont}`
  }

  private getShortPetName(skin: SkinItem): string {
    const map: Record<string, string> = {
      samoyed: '萨摩耶',
      malamute: '阿拉斯加',
      husky: '哈士奇',
      corgi: '柯基',
      raccoon: '小浣熊',
      capybara: '卡皮巴拉'
    }
    return map[skin.id] || skin.name
  }

  private drawPillText(x: number, y: number, w: number, h: number, text: string, bg = 'rgba(255,255,255,0.95)', color = '#4E342E', fontSize = 14) {
    const ctx = this.p.ctx
    this.drawPillBg(x, y, w, h, bg)
    ctx.fillStyle = color
    ctx.font = this.fDisp(fontSize, 800)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, x + w / 2, y + h / 2, Math.max(20, w - 12))
  }

  private drawJellySideBtn(
    x: number,
    y: number,
    drawIcon: (ctx: CanvasRenderingContext2D, cx: number, cy: number) => void,
    label: string,
    bg: string,
    edge: string,
    onTap: () => void,
    badge?: string
  ) {
    const ctx = this.p.ctx
    const s = 54
    this.roundRect(x, y + 4, s, s, 15)
    ctx.fillStyle = edge
    ctx.fill()
    this.roundRect(x, y, s, s, 15)
    ctx.fillStyle = bg
    ctx.fill()
    // Soft top-left radial oval jelly gloss
    const gloss = ctx.createRadialGradient(x + 15, y + 12, 1, x + 15, y + 12, 20)
    gloss.addColorStop(0, 'rgba(255,255,255,0.62)')
    gloss.addColorStop(0.6, 'rgba(255,255,255,0.16)')
    gloss.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = gloss
    ctx.beginPath()
    ctx.ellipse(x + 15, y + 12, 13, 7.5, -0.35, 0, Math.PI * 2)
    ctx.fill()

    drawIcon(ctx, x + s / 2, y + 21)

    ctx.fillStyle = '#FFFFFF'
    ctx.font = '700 10px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(label, x + s / 2, y + 43)

    if (badge) {
      ctx.fillStyle = '#FF3B30'
      ctx.beginPath()
      ctx.arc(x + s - 2, y + 2, 9, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#FFFFFF'
      ctx.font = '700 10px sans-serif'
      ctx.fillText(badge, x + s - 2, y + 2.5)
    }
    this.addHit(`side_${label}`, x, y, s, s + 4, onTap)
  }

  private render() {
    const ctx = this.p.ctx
    const W = this.p.width
    const H = this.p.height
    this.hitRects = []

    const splashElapsed = this.now - this.splashStartTs
    const showSplash = !((this.assets.coreReady && splashElapsed >= 550) || splashElapsed >= 3000)

    // Strictly sync transparent WeChat GameClub overlay: ONLY visible on Home (Lv >= 3) with no modal & no splash!
    setGameClubOverlayVisible(
      !showSplash &&
        this.scene === 'home' &&
        this.player.data.currentLevel >= 2 &&
        !this.modal &&
        !this.adOverlayText
    )

    const curThemeIdx = Math.max(
      0,
      BG_THEMES.findIndex((t) => t.id === this.player.data.bgTheme)
    )
    drawThemedBackground(ctx, 0, 0, W, H, curThemeIdx, 1.0)

    // Real Tier-1 Asset Splash Screen (waits for core assets, min 550ms, max 3000ms timeout)
    if (showSplash) {
      const timeProg = Math.min(1, splashElapsed / 1200)
      const prog = Math.min(1, Math.max(0.12, this.assets.coreReady ? 1 : Math.max(this.assets.coreProgress * 0.92, timeProg * 0.55)))
      const logoImg = this.assets.getUiImage('logo_maomao')
      if (logoImg && logoImg.naturalWidth > 0) {
        const lw = Math.min(W * 0.68, 250)
        const lh = lw * (logoImg.naturalHeight / logoImg.naturalWidth)
        ctx.drawImage(logoImg, (W - lw) / 2, H * 0.21, lw, lh)
      }

      // Progress bar at ~73% height (bottom ~27%) with "加载中……" label above
      const pw = Math.min(W - 84, 248)
      const ph = 16
      const px = (W - pw) / 2
      const py = H * 0.73
      ctx.fillStyle = '#795548'
      ctx.font = this.fBody(14, 700)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('加载中……', W / 2, py - 18)

      // Track
      this.roundRect(px, py, pw, ph, 8)
      ctx.fillStyle = '#FFF3E0'
      ctx.fill()
      // Warm orange-gold 3D fill
      const fillW = Math.max(16, pw * prog)
      this.roundRect(px, py, fillW, ph, 8)
      const gBar = ctx.createLinearGradient(0, py, 0, py + ph)
      gBar.addColorStop(0, '#FFB74D')
      gBar.addColorStop(0.55, '#FF8A2B')
      gBar.addColorStop(1, '#F56B1D')
      ctx.fillStyle = gBar
      ctx.fill()
      // Top glossy highlight inside fill
      this.roundRect(px + 4, py + 2.5, Math.max(8, fillW - 8), 4.5, 2.5)
      ctx.fillStyle = 'rgba(255,255,255,0.45)'
      ctx.fill()
      // Soft dark-brown outline
      this.roundRect(px, py, pw, ph, 8)
      ctx.strokeStyle = '#8D5524'
      ctx.lineWidth = 2
      ctx.stroke()

      // Bottom "健康游戏忠告" bold title (14px) + 2 lines of 32-char advice (12.5px, bottom 28px safe margin)
      ctx.fillStyle = '#6B7280'
      ctx.font = this.fBody(14, 800)
      ctx.fillText('健康游戏忠告', W / 2, H - 76)
      ctx.font = this.fBody(12.5, 600)
      ctx.fillText(HEALTH_GAME_ADVICE_LINES[0], W / 2, H - 50)
      ctx.fillText(HEALTH_GAME_ADVICE_LINES[1], W / 2, H - 29)
      return
    }

    ctx.fillStyle = 'rgba(62, 178, 24, 0.10)'
    for (let y = 16; y < H; y += 26) {
      for (let x = 16; x < W; x += 26) {
        ctx.beginPath()
        ctx.arc(x, y, 2, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    if (this.scene === 'home') {
      this.renderHome(W, H)
    } else {
      this.renderGame(W, H)
    }

    // Shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i]
      const t = (this.now - sw.start) / sw.dur
      if (t < 0) continue
      if (t >= 1) {
        this.shockwaves.splice(i, 1)
        continue
      }
      ctx.save()
      ctx.beginPath()
      ctx.arc(sw.x, sw.y, 12 + t * 56, 0, Math.PI * 2)
      ctx.strokeStyle = sw.color || `rgba(255, 224, 46, ${(1 - t) * 0.9})`
      ctx.lineWidth = 4 * (1 - t) + 1
      ctx.stroke()
      ctx.restore()
    }

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i]
      pt.life++
      if (pt.life < 0) continue
      if (pt.kind === 'coin' && pt.tx !== undefined && pt.ty !== undefined) {
        const t = Math.min(1, pt.life / pt.maxLife)
        const ease = t * t
        pt.x = pt.x + (pt.tx - pt.x) * ease * 0.28
        pt.y = pt.y + (pt.ty - pt.y) * ease * 0.28
        drawCoinIcon(ctx, pt.x, pt.y, pt.size)
      } else {
        pt.x += pt.vx
        pt.y += pt.vy
        pt.vy += 0.1
        const alpha = Math.max(0, 1 - pt.life / pt.maxLife)
        ctx.save()
        ctx.globalAlpha = alpha
        ctx.fillStyle = pt.color
        if (pt.kind === 'confetti') {
          ctx.translate(pt.x, pt.y)
          ctx.rotate(pt.life * 0.18)
          ctx.fillRect(-pt.size / 2, -pt.size / 3, pt.size, pt.size * 0.65)
        } else {
          // 4-point star
          ctx.translate(pt.x, pt.y)
          ctx.beginPath()
          for (let k = 0; k < 8; k++) {
            const r = k % 2 === 0 ? pt.size : pt.size * 0.35
            const a = (Math.PI * k) / 4
            if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r)
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r)
          }
          ctx.closePath()
          ctx.fill()
        }
        ctx.restore()
      }
      if (pt.life >= pt.maxLife) this.particles.splice(i, 1)
    }

    // Floating chips & polished victory banner (above confetti, below modals)
    if (this.scene === 'game' && !this.modal) {
      floatingText.render(ctx, W, H, this.now)
    }

    // 6x6+ milestone 1.2s banner OR Level 2-3 gentle 3s tip
    if (this.scene === 'game' && this.now < this.bigBoardBannerUntil && !this.modal) {
      const bW = Math.min(W - 36, 300)
      const bX = (W - bW) / 2
      const bY = H * 0.34
      this.drawPillText(bX, bY, bW, 46, '难度升级！来挑战大棋盘吧~', 'rgba(255, 122, 26, 0.95)', '#FFFFFF', 16)
    } else if (this.scene === 'game' && this.gentleTipText && this.now < this.gentleTipUntil && !this.modal) {
      const remain = this.gentleTipUntil - this.now
      const alpha = remain < 500 ? Math.max(0, remain / 500) : 1
      ctx.save()
      ctx.globalAlpha = alpha
      const bW = Math.min(W - 28, 340)
      const bX = (W - bW) / 2
      const bY = Math.max(108, this.p.safeTop + 80)
      this.drawPillText(bX, bY, bW, 38, this.gentleTipText, 'rgba(255, 251, 235, 0.96)', '#B45309', 14)
      ctx.restore()
    }

    // 7-step Interactive Onboarding overlay (banner + hand anim + ack button)
    if (this.scene === 'game' && this.onboardingStep !== 'DONE' && !this.modal && this.winGlowStart === 0) {
      this.renderOnboardingOverlay(W, H)
    }

    // Active modal (or standalone new-pet arrival popup)
    if (this.modal || this.pendingArrival) {
      this.renderModal(W, H)
    }

    // Simulated H5 Rewarded Ad overlay
    if (this.adOverlayText) {
      this.hitRects = []
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)'
      ctx.fillRect(0, 0, W, H)
      this.drawPillText(W / 2 - 125, H / 2 - 26, 250, 52, this.adOverlayText, '#FFFFFF', '#0F172A')
    }

    // Topmost dark toast (always above modals & rules bar)
    if (this.toastText && this.now < this.toastUntil) {
      ctx.save()
      ctx.font = '600 12px sans-serif'
      const maxW = Math.floor(W * 0.86)
      const padX = 16
      const textMaxW = maxW - padX * 2
      const lines: string[] = []
      let curLine = ''
      for (const ch of this.toastText) {
        if (ctx.measureText(curLine + ch).width > textMaxW && curLine.length > 0) {
          lines.push(curLine)
          curLine = ch
        } else {
          curLine += ch
        }
      }
      if (curLine) lines.push(curLine)
      const showLines = lines.slice(0, 2)
      const longest = Math.max(...showLines.map((l) => ctx.measureText(l).width))
      const tw = Math.min(maxW, Math.max(120, longest + padX * 2))
      const th = showLines.length > 1 ? 46 : 32
      const tx = (W - tw) / 2
      const ty = this.scene === 'game' ? H - 112 - th : Math.max(74, this.p.safeTop + 56)
      this.roundRect(tx, ty, tw, th, 16)
      ctx.fillStyle = 'rgba(15, 23, 42, 0.94)'
      ctx.fill()
      ctx.fillStyle = '#FFFFFF'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      if (showLines.length === 1) {
        ctx.fillText(showLines[0], W / 2, ty + th / 2)
      } else {
        ctx.fillText(showLines[0], W / 2, ty + 15)
        ctx.fillText(showLines[1], W / 2, ty + 32)
      }
      ctx.restore()
    }
  }

  private renderHome(W: number, H: number) {
    const ctx = this.p.ctx
    const top = this.p.safeTop

    // Top bar: Settings Gear + Coins + Stamina (zero Emoji!)
    // Polished Home Top HUD (v1.3.1: 38x38 3D settings gear + compact 3D coin/stamina pills)
    const homeHud = drawPolishedHomeTopHud(ctx, {
      leftX: 12,
      centerY: top + 18,
      maxRightX: W - 154,
      coins: this.player.data.coins,
      stamina: this.player.data.stamina,
      maxStamina: MAX_STAMINA,
      drawCoinIcon: (c, ix, iy, sz) => drawUiIcon(c, 'coin', ix, iy, sz),
      drawEnergyIcon: (c, ix, iy, sz) => drawUiIcon(c, 'energy', ix, iy, sz)
    })
    this.addHit('home_settings', homeHud.settings.x, homeHud.settings.y, homeHud.settings.w, homeHud.settings.h, () => {
      this.modal = 'settings'
    })
    this.addHit(
      'energy_top',
      homeHud.staminaPlus.x,
      homeHud.staminaPlus.y,
      homeHud.staminaPlus.w,
      homeHud.staminaPlus.h,
      () => {
        if (syncAndGetStamina().current >= MAX_STAMINA) {
          this.showToast(`体力已满（${MAX_STAMINA}/${MAX_STAMINA}），无需补充哦~`)
          return
        }
        this.pendingNextLevel = null
        branchAnalytics.reportAdExpose('stamina')
        this.modal = 'energy'
      }
    )

    // Quick mute/volume toggle removed from Home topbar (>= 154px right safe-zone for WeChat capsule + recommended badge; audio toggles are in Settings)

    // 5 Pure-White 3D Cloud Capsule Side Buttons with Custom 3D PNG Icons
    const drawCloudCapsule = (
      x: number,
      y: number,
      iconKey: string,
      label: string,
      onTap: () => void,
      badge?: string
    ) => {
      const w = 70
      const h = 70
      // 3D bottom shadow lip
      this.roundRect(x, y + 4, w, h, 20)
      ctx.fillStyle = '#CFDDE9'
      ctx.fill()
      // Pure-white cloud gradient card
      this.roundRect(x, y, w, h, 20)
      const gCap = ctx.createLinearGradient(x, y, x, y + h)
      gCap.addColorStop(0, '#FFFFFF')
      gCap.addColorStop(1, '#F7FBFF')
      ctx.fillStyle = gCap
      ctx.fill()
      ctx.strokeStyle = '#E3EEF8'
      ctx.lineWidth = 2.5
      ctx.stroke()

      const img = this.assets.getUiImage(iconKey)
      if (img) {
        ctx.drawImage(img, x + (w - 40) / 2, y + 6, 40, 40)
      }
      ctx.fillStyle = '#2B4C7E'
      ctx.font = this.fBody(13, 800)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(label, x + w / 2, y + 57)

      if (badge) {
        ctx.fillStyle = '#EF4444'
        ctx.beginPath()
        ctx.arc(x + w - 4, y + 4, 9, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#FFFFFF'
        ctx.font = this.fBody(11, 800)
        ctx.fillText(badge, x + w - 4, y + 4.5)
      }
      this.addHit(`side_${iconKey}`, x, y, w, h + 4, onTap)
    }

    const isMinimalHome = this.player.data.currentLevel <= 1
    const sideY = Math.max(80, top + 66)
    if (!isMinimalHome) {
      const unlockable = this.player.getUnlockableSkinCount()
      const todayKey = new Date().toISOString().slice(0, 10)
      const dexSeenDate = this.p.storageGet<string>('maomao_dex_badge_seen_date_v1', '')
      const dexSeenCount = this.p.storageGet<number>('maomao_dex_badge_seen_count_v1', 0)
      const showDexBadge = unlockable > 0 && (dexSeenDate !== todayKey || unlockable > dexSeenCount)
      const shortcutState = getShortcutRewardState()
      drawCloudCapsule(
        12,
        sideY,
        'icon_skin',
        '皮肤',
        () => {
          this.p.storageSet('maomao_dex_badge_seen_date_v1', todayKey)
          this.p.storageSet('maomao_dex_badge_seen_count_v1', unlockable)
          ensureSkinsSubpackageLoaded('skins')
          ensureSkinsSubpackageLoaded('skins2')
          this.selectedShopPetId = this.player.data.equippedPet
          this.shopPreviewSprite.playLoop()
          branchAnalytics.reportFeatureComplete('open_dex')
          branchAnalytics.reportFeatureExpose('buy_pet')
          this.modal = 'skins'
        },
        showDexBadge ? String(unlockable) : undefined
      )
      drawCloudCapsule(
        12,
        sideY + 80,
        'icon_gift',
        '添加桌面',
        () => {
          checkShortcutEligibility(undefined, () => {})
          branchAnalytics.reportFeatureExpose('add_desktop')
          this.modal = 'desktopReward'
        },
        shortcutState.eligible && !shortcutState.claimed ? '!' : undefined
      )
      drawCloudCapsule(12, sideY + 160, 'icon_gameclub', '游戏圈', () => {
        this.showToast('请在微信小游戏内进入游戏圈交流~')
      })
      mountTransparentGameClubOver({ left: 12, top: sideY + 160, width: 70, height: 74 })
      const canCheckinToday = this.player.canCheckin()
      drawCloudCapsule(
        W - 82,
        sideY,
        'icon_checkin',
        canCheckinToday ? '签到' : '已签到',
        () => {
          branchAnalytics.reportFeatureExpose('checkin')
          this.modal = 'checkin'
        },
        canCheckinToday ? '!' : undefined
      )
      const dailyClearedToday = isDailyChallengeClearedToday()
      drawCloudCapsule(
        W - 82,
        sideY + 80,
        'icon_daily',
        dailyClearedToday ? '已挑战' : '每日挑战',
        () => {
          branchAnalytics.reportFeatureExpose('daily_challenge')
          this.modal = dailyClearedToday ? 'dailyDone' : 'dailyIntro'
        }
      )
      if (dailyClearedToday) {
        // Soft green "已挑战" status dot on top-right of daily capsule (no red dot)
        ctx.save()
        ctx.fillStyle = '#22C55E'
        ctx.beginPath()
        ctx.arc(W - 82 + 60, sideY + 80 + 10, 5.5, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = '#FFFFFF'
        ctx.lineWidth = 1.6
        ctx.stroke()
        ctx.restore()
      }
      drawCloudCapsule(W - 82, sideY + 160, 'icon_tutorial', '玩法教学', () => {
        branchAnalytics.reportFeatureExpose('tutorial')
        this.startOnboardingBoard(true)
      })
    } else {
      setGameClubOverlayVisible(false)
    }

    const bundleTop = Math.min(Math.max(228, top + 204), Math.max(180, Math.floor((H - 360) * 0.52)))
    const logoImg = this.assets.getUiImage('logo_maomao')
    let logoBottomY = bundleTop + 82
    if (logoImg && logoImg.naturalWidth > 0) {
      const floatT = (Math.sin(this.now / 510) + 1) / 2
      const floatY = -4 * floatT
      const floatScale = 1 + 0.015 * floatT
      const logoW = Math.min(W * 0.56, 208)
      const logoH = logoW * (logoImg.naturalHeight / logoImg.naturalWidth)
      const logoCenterY = bundleTop + logoH / 2
      logoBottomY = bundleTop + logoH
      ctx.save()
      ctx.translate(W / 2, logoCenterY + floatY)
      ctx.scale(floatScale, floatScale)
      ctx.shadowColor = 'rgba(95, 58, 25, 0.18)'
      ctx.shadowBlur = 12
      ctx.shadowOffsetY = 5
      ctx.drawImage(logoImg, -logoW / 2, -logoH / 2, logoW, logoH)
      ctx.restore()
    } else {
      ctx.save()
      ctx.font = this.fDisp(36, 900)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.lineWidth = 7
      ctx.strokeStyle = '#FFFFFF'
      ctx.strokeText('猫猫藏哪啦', W / 2, bundleTop + 36)
      ctx.fillStyle = '#FF7A1A'
      ctx.fillText('猫猫藏哪啦', W / 2, bundleTop + 36)
      ctx.restore()
    }

    // Center 168px hero pet + candy CTA tightly below logo
    const cy = logoBottomY + 94
    const grad = ctx.createRadialGradient(W / 2, cy, 10, W / 2, cy, 102)
    grad.addColorStop(0, 'rgba(255,255,255,0.92)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(W / 2, cy, 102, 0, Math.PI * 2)
    ctx.fill()

    const homePetId = this.player.data.equippedPet
    const homePetRarity = (SKINS_BY_ID[homePetId]?.rarity || 'R') as PetRarity
    this.homePetAnim.renderPortrait(
      ctx,
      this.assets.getPet3Frames(homePetId),
      homePetRarity,
      W / 2,
      cy,
      168,
      this.now,
      'home'
    )
    this.addHit('hero_pet', W / 2 - 80, cy - 80, 160, 160, () => {
      this.homePetAnim.triggerPoke(W / 2, cy, homePetRarity)
      this.vibrate('light')
      if (!healingAudio.playOrganicSfx('poke_pet')) {
        healingAudio.playPetSfx(homePetId)
      }
    })

    // Main 3D jelly CTA button (v1.3.0 standard renderer)
    const btnW = 240
    const btnH = 58
    const bx = (W - btnW) / 2
    const by = cy + 106
    const sr = this.player.data.savedRun
    const hasSaved = !!(
      sr &&
      sr.levelId === this.player.data.currentLevel &&
      sr.levelsVersion === CURRENT_LEVELS_VERSION &&
      sr.hearts > 0
    )
    drawHomeCtaButton(ctx, {
      cx: W / 2,
      cy: by + btnH / 2,
      width: btnW,
      height: btnH,
      label: hasSaved ? `继续第 ${this.player.data.currentLevel} 关` : `第 ${this.player.data.currentLevel} 关`,
      staminaCost: hasSaved ? 0 : 2,
      nowMs: this.now,
      drawEnergyIcon: (c, ix, iy, sz) => drawUiIcon(c, 'energy', ix, iy, sz)
    })
    this.addHit('start_play', bx, by, btnW, btnH + 6, () => {
      if (!this.player.isOnboardingDone() && this.player.data.clearedCount === 0) {
        this.startOnboardingBoard(false)
        return
      }
      this.startLevel(this.player.data.currentLevel, false)
    })
  }

  private renderGame(W: number, H: number) {
    if (!this.level || !this.engine) return
    const ctx = this.p.ctx
    const top = this.p.safeTop

    const isLv0Tut = this.level.id === 0 && this.onboardingStep !== 'DONE'
    if (isLv0Tut) {
      // Clean tutorial top bar: ONLY "教学 X/4" + "跳过" (no timer, hearts, or rules bar)
      const stepIdxMap: Record<string, number> = {
        STEP1_DOUBLE_TAP_SINGLE: 1,
        STEP3_TAP_NEIGHBORS: 2,
        STEP5_DOUBLE_TAP_LAST_RED: 3,
        STEP6_FREE_FINISH_TWO: 4
      }
      const stepNum = stepIdxMap[this.onboardingStep] || 1
      // Left-aligned [ 教学 X/4 ] + [ 跳过 ] with 204px right safe-zone for WeChat expanded "更多游戏"
      this.drawPillText(12, top, 98, 34, `教学 ${stepNum}/4`, 'rgba(255,255,255,0.96)', '#4E342E', 14.5)
      this.drawPillText(118, top, 52, 34, '跳过', 'rgba(255,255,255,0.88)', '#64748B', 14)
      this.addHit('tut_skip', 118, top, 52, 34, () => {
        this.onboardingStep = 'DONE'
        this.tapAgainCell = null
        this.isReplayOnboarding = false
        this.player.markOnboardingDone()
        this.scene = 'home'
        healingAudio.playBgm('home')
      })
    } else {
      // Row 1: strictly left-half [ < 返回 ] [ ⚙️ 设置 ] [ 第 X 关 ] (right >= 204px clear for WeChat "🎮+ 更多游戏")
      this.drawPillBg(12, top, 34, 34)
      drawBackArrow(ctx, 29, top + 17, 7)
      this.addHit('back_home', 12, top, 34, 34, () => {
        healingAudio.playSfx('click')
        this.modal = 'exitConfirm'
      })

      const pauseHit = drawSettingsButton(ctx, 69, top + 17, 36)
      this.addHit('game_pause', pauseHit.x, pauseHit.y, pauseHit.w, pauseHit.h, () => {
        healingAudio.playSfx('click')
        this.modal = 'pause'
      })

      const title = this.isDaily ? `每日 ${this.level.size}×${this.level.size}` : `第 ${this.level.id} 关`
      const lvW = Math.min(92, Math.max(72, W - 204 - 92))
      this.drawPillText(92, top, lvW, 34, title, 'rgba(255,255,255,0.96)', '#4E342E', 15)

      // Row 2: Polished In-Game Status Bar (v1.5.0 unified single timer, zero overlap)
      const subY = top + 42
      const elapsedSec = Math.floor(this.elapsedMs / 1000)
      const dailyRemainingSec = this.isDaily
        ? Math.max(0, this.dailyTimeLimitSec - this.elapsedMs / 1000)
        : 0
      if (this.isDaily && dailyRemainingSec <= 0 && !this.modal && this.engine && !this.engine.isWon()) {
        this.modal = 'dailyTimeout'
      }
      const timerDisplay = getUnifiedTimerDisplay({
        isDailyChallenge: this.isDaily,
        elapsedSec,
        dailyRemainingSec,
        nowMs: this.now
      })
      const remaining = Math.max(0, this.level.size - this.engine.getFoundCount())
      const statusBar = drawPolishedInGameStatusBar(ctx, {
        x: 12,
        centerY: subY + 17,
        width: W - 24,
        lives: this.engine.hearts,
        maxLives: this.engine.maxHearts,
        remainingPets: remaining,
        timeText: timerDisplay.text,
        timeColor: timerDisplay.textColor,
        timePulseScale: timerDisplay.pulseScale,
        petAvatar: this.assets.getThumb(this.player.data.equippedPet) || null
      })
      this.addHit(
        'top_help',
        statusBar.rulesBtn.x,
        statusBar.rulesBtn.y,
        statusBar.rulesBtn.w,
        statusBar.rulesBtn.h,
        () => {
          healingAudio.playSfx('click')
          this.modal = 'guide'
        }
      )
    }

    const subY = top + 42

    // Vertically center [ruleBar + board + autoXBar] cleanly between Row 2 status bar and bottom 3-tool dock
    const maxLv = Math.max(this.player.data.currentLevel, this.player.data.clearedCount + 1)
    const showAutoX =
      !this.isDaily && this.level.id !== 0 && this.onboardingStep === 'DONE' && isFeatureUnlocked('auto_clear_x', maxLv)
    const showRuleBanner = this.level.id !== 0 && this.onboardingStep === 'DONE'
    const showOpLegend = this.level.id !== 0 && this.onboardingStep === 'DONE'
    const dockTop = H - 104
    const cardH = showRuleBanner ? 44 : 0
    const legendBlockH = showOpLegend ? 22 : 0
    const autoXBlockH = showAutoX ? 46 : 0
    const topStart = subY + 40
    const availH = Math.max(200, dockTop - topStart)
    const maxBoard = Math.min(W - 24, availH - (showRuleBanner ? cardH + 12 : 0) - legendBlockH - autoXBlockH - 8)
    const trayPad = 11
    const trayX = (W - maxBoard) / 2
    const groupH = (showRuleBanner ? cardH + 12 : 0) + maxBoard + legendBlockH + autoXBlockH
    const ruleY = topStart + Math.max(0, Math.floor((availH - groupH) / 2))
    const trayY = ruleY + (showRuleBanner ? cardH + 12 : 0)

    // Permanent subtle operation legend right below the board
    if (showOpLegend) {
      ctx.save()
      ctx.fillStyle = 'rgba(78, 52, 46, 0.78)'
      ctx.font = this.fBody(13, 700)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('单击标 × 排除   ·   双击放萌宠', W / 2, trayY + maxBoard + 12)
      ctx.restore()
    }

    // In-game "自动清格" golden thumb-zone shimmer banner bar (below legend, Lv 10+)
    if (showAutoX) {
      const axSt = getAutoXStatus()
      const barW = Math.min(Math.round(W * 0.82), 312)
      const barH = 38
      const barX = Math.round((W - barW) / 2)
      const barY = Math.min(trayY + maxBoard + legendBlockH + 6, dockTop - barH - 6)
      ctx.save()
      this.roundRect(barX, barY, barW, barH, 19)
      if (axSt.isActive) {
        const gAct = ctx.createLinearGradient(barX, barY, barX + barW, barY)
        gAct.addColorStop(0, '#22C55E')
        gAct.addColorStop(1, '#10B981')
        ctx.fillStyle = gAct
        ctx.fill()
      } else {
        const gIdle = ctx.createLinearGradient(barX, barY, barX + barW, barY)
        gIdle.addColorStop(0, '#FFF5D6')
        gIdle.addColorStop(1, '#FFE4A3')
        ctx.fillStyle = gIdle
        ctx.fill()
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)'
        ctx.lineWidth = 1.5
        ctx.stroke()
        // Diagonal white shimmer sweep every 2.8s
        const p = (this.now % 2800) / 2800
        if (p < 0.45) {
          const sx = barX - barW * 0.45 + (p / 0.45) * (barW * 1.9)
          ctx.save()
          this.roundRect(barX, barY, barW, barH, 19)
          ctx.clip()
          const gShim = ctx.createLinearGradient(sx, barY, sx + barW * 0.42, barY + barH)
          gShim.addColorStop(0, 'rgba(255,255,255,0)')
          gShim.addColorStop(0.5, 'rgba(255,255,255,0.65)')
          gShim.addColorStop(1, 'rgba(255,255,255,0)')
          ctx.fillStyle = gShim
          ctx.fillRect(sx, barY, barW * 0.42, barH)
          ctx.restore()
        }
      }
      // Left 3D energy icon + text
      drawUiIcon(ctx, 'energy', barX + 20, barY + barH / 2, 18)
      ctx.font = this.fBody(12.5, 800)
      ctx.fillStyle = axSt.isActive ? '#FFFFFF' : '#92400E'
      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      ctx.fillText(
        axSt.isActive ? `自动清格生效中 · 剩 ${axSt.remainingRounds} 局` : '自动清格 · 找猫连锁扫全行',
        barX + 32,
        barY + barH / 2
      )
      // Right CTA pill
      const ctaLbl = axSt.isActive
        ? '续杯 +'
        : axSt.canUseDailyFreeTrial
          ? '免费试'
          : isRewardedAdAvailable()
            ? '领3局'
            : `${AUTO_X_COIN_COST}币领3局`
      ctx.font = this.fBody(11.5, 900)
      const ctaW = Math.max(54, Math.ceil(ctx.measureText(ctaLbl).width) + 20)
      const ctaH = 26
      const ctaX = barX + barW - ctaW - 6
      const ctaY = barY + (barH - ctaH) / 2
      this.roundRect(ctaX, ctaY, ctaW, ctaH, 13)
      if (axSt.isActive) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.24)'
      } else {
        const gCta = ctx.createLinearGradient(ctaX, ctaY, ctaX + ctaW, ctaY + ctaH)
        gCta.addColorStop(0, '#F97316')
        gCta.addColorStop(1, '#EF4444')
        ctx.fillStyle = gCta
      }
      ctx.fill()
      ctx.fillStyle = '#FFFFFF'
      ctx.textAlign = 'center'
      ctx.fillText(ctaLbl, ctaX + ctaW / 2, ctaY + ctaH / 2)
      ctx.restore()
      this.addHit('btn_auto_x', barX, barY, barW, barH, () => {
        healingAudio.playSfx('click')
        branchAnalytics.reportAdExpose('auto_clear')
        this.modal = 'autoXModal'
      })
    }

    // Polished Frosted Rule Bar (v1.2.1 standard renderer, shown on all main levels + daily)
    if (showRuleBanner) {
      const bw = Math.min(W - 24, 356)
      const bx = (W - bw) / 2
      drawPolishedRuleBar(ctx, {
        x: bx,
        y: ruleY,
        width: bw,
        height: cardH,
        petAvatar: this.assets.getThumb(this.player.data.equippedPet) || null
      })
    }

    // Apply JuiceFx screen shake + v1.4.3 victory board frame transform (expand + collide shake)
    victoryBoardWave.update(this.now)
    const frameTf = victoryBoardWave.getBoardFrameTransform(this.now)
    const { ox: shakeOx, oy: shakeOy } = this.juiceFx.consumeScreenShakeOffset()
    ctx.save()
    ctx.translate(shakeOx + frameTf.shakeX, shakeOy + frameTf.shakeY)

    // 3D Candy Gift-Box Board Tray (.ingame-board-tray)
    const boardTrayX = trayX - frameTf.extraBoardSize / 2
    const boardTrayY = trayY - frameTf.extraBoardSize / 2
    const boardTraySize = maxBoard + frameTf.extraBoardSize
    this.roundRect(boardTrayX, boardTrayY + 8, boardTraySize, boardTraySize, 26)
    ctx.fillStyle = '#C6E2D0'
    ctx.fill()
    this.roundRect(boardTrayX, boardTrayY, boardTraySize, boardTraySize, 26)
    const gTray = ctx.createLinearGradient(boardTrayX, boardTrayY, boardTrayX, boardTrayY + boardTraySize)
    gTray.addColorStop(0, '#FFFFFF')
    gTray.addColorStop(1, '#F1F8F3')
    ctx.fillStyle = gTray
    ctx.fill()
    ctx.strokeStyle = '#D9EDE0'
    ctx.lineWidth = 3
    ctx.stroke()

    const gridSize = maxBoard - trayPad * 2
    const n = this.level.size
    const gap = 4
    const cellSize = (gridSize - gap * (n - 1)) / n
    this.boardRect = { x: trayX + trayPad, y: trayY + trayPad, size: gridSize, cellSize, gap }

    const elapsedDeal = this.now - this.levelStartTs
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const delay = (r + c) * 30
        const prog = Math.min(1, Math.max(0, (elapsedDeal - delay) / 230))
        const scale = 0.35 + 0.65 * prog
        const reg = this.level.regions[r][c] % JELLY_PALETTE.length
        const token = JELLY_PALETTE[reg]
        let cx = this.boardRect.x + c * (cellSize + gap)
        const cy = this.boardRect.y + r * (cellSize + gap)
        const key = `${r},${c}`

        if (this.shakeCell === key && this.now < this.shakeUntil) {
          cx += Math.sin(this.now / 25) * 4
        }

        const waveTf = victoryBoardWave.getTileTransform(r, c, n, n, this.now)
        ctx.save()
        ctx.translate(cx + cellSize / 2 + waveTf.offsetX, cy + cellSize / 2 + waveTf.offsetY)
        if (waveTf.rot) ctx.rotate(waveTf.rot)
        // Apply 3D Jelly Q-bounce (tap 190ms / reveal 340ms)
        let bsx = 1
        let bsy = 1
        const bRec = this.cellBounce.get(key)
        if (bRec) {
          const ev = evalJellyScale(bRec.kind, this.now - bRec.start)
          bsx = ev.sx
          bsy = ev.sy
          if (ev.done) this.cellBounce.delete(key)
        }
        ctx.scale(scale * bsx * waveTf.scale, scale * bsy * waveTf.scale)
        ctx.globalAlpha = prog

        // 3D Thick Jelly Tile PNG (use clean normal tile as base in pattern mode so vector overlay stays crisp)
        const cbOn = this.player.data.colorblind
        const tileImg = this.assets.getJellyTile(reg, false)
        if (tileImg) {
          ctx.drawImage(tileImg, -cellSize / 2, -cellSize / 2, cellSize, cellSize)
        } else {
          this.roundRect(-cellSize / 2, -cellSize / 2 + 4, cellSize, cellSize - 4, 12)
          ctx.fillStyle = token.border
          ctx.fill()
          this.roundRect(-cellSize / 2, -cellSize / 2, cellSize, cellSize - 4, 12)
          ctx.fillStyle = token.bg
          ctx.fill()
        }

        // v1.5.3: Balanced 40% dual-tone geometric pattern overlay when texture mode is ON
        if (cbOn) {
          drawColorblindPatternOverlay(ctx, reg, cellSize)
        }

        // Region separator lines (strengthened in texture mode so adjacent similar colors pop apart)
        const diffTop = r > 0 && this.level.regions[r - 1][c] !== this.level.regions[r][c]
        const diffLeft = c > 0 && this.level.regions[r][c - 1] !== this.level.regions[r][c]
        if (cbOn && (diffTop || diffLeft)) {
          ctx.strokeStyle = 'rgba(42, 26, 16, 0.40)'
          ctx.lineWidth = 2.5
          if (diffTop) {
            ctx.beginPath()
            ctx.moveTo(-cellSize / 2 + 2, -cellSize / 2)
            ctx.lineTo(cellSize / 2 - 2, -cellSize / 2)
            ctx.stroke()
          }
          if (diffLeft) {
            ctx.beginPath()
            ctx.moveTo(-cellSize / 2, -cellSize / 2 + 2)
            ctx.lineTo(-cellSize / 2, cellSize / 2 - 2)
            ctx.stroke()
          }
        }
        ctx.strokeStyle = cbOn ? 'rgba(255,255,255,0.94)' : 'rgba(255,255,255,0.85)'
        ctx.lineWidth = cbOn ? 1.4 : 1.5
        if (diffTop) {
          ctx.beginPath()
          ctx.moveTo(-cellSize / 2 + 3, -cellSize / 2)
          ctx.lineTo(cellSize / 2 - 3, -cellSize / 2)
          ctx.stroke()
        }
        if (diffLeft) {
          ctx.beginPath()
          ctx.moveTo(-cellSize / 2, -cellSize / 2 + 3)
          ctx.lineTo(-cellSize / 2, cellSize / 2 - 3)
          ctx.stroke()
        }

        const st = this.engine.board[r][c]
        if (st === 1) {
          // Dimmed ~0.76 brightness so bright candidates pop
          this.roundRect(-cellSize / 2, -cellSize / 2, cellSize, cellSize, 10)
          ctx.fillStyle = 'rgba(0, 0, 0, 0.24)'
          ctx.fill()
          ctx.font = `800 ${Math.round(cellSize * 0.46)}px sans-serif`
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.lineJoin = 'round'
          ctx.strokeStyle = 'rgba(58, 46, 90, 0.85)'
          ctx.lineWidth = 2.6
          ctx.strokeText('×', 0, -1)
          ctx.fillStyle = '#FFFFFF'
          ctx.fillText('×', 0, -1)
        } else if (st === 2) {
          const isWin = this.winGlowStart > 0
          const isJust = this.justRevealedKey === key && this.now - this.justRevealedStart < 950
          let petScale = 1
          let extraDx = 0
          let extraRot = 0

          if (isWin) {
            // 60ms staggered wave jump + floating mini heart
            const waveDelay = (r * n + c) * 60
            const wt = Math.max(0, this.now - this.winGlowStart - waveDelay)
            const jump = Math.sin(Math.min(1, wt / 320) * Math.PI)
            petScale = 1.0 + 0.28 * jump
            extraDx = 0
            extraRot = Math.sin(wt / 110 + r + c) * 0.12
            ctx.strokeStyle = '#FFF7C2'
            ctx.lineWidth = 3
            this.roundRect(-cellSize / 2 + 1, -cellSize / 2 + 1, cellSize - 2, cellSize - 6, 9)
            ctx.stroke()
            if (wt > 40) {
              ctx.save()
              ctx.fillStyle = '#F43F8E'
              ctx.font = '700 14px sans-serif'
              ctx.textAlign = 'center'
              ctx.globalAlpha = Math.max(0, 1 - wt / 650)
              ctx.fillText('', cellSize * 0.24, -cellSize * 0.36 - Math.min(14, wt * 0.03))
              ctx.restore()
            }
          } else if (isJust) {
            // Pop-out break-frame: scale(1.32) for 120ms then spring back to 1.0
            const el = this.now - this.justRevealedStart
            if (el < 120) petScale = 0.7 + (1.32 - 0.7) * (el / 120)
            else if (el < 260) petScale = 1.32 - (1.32 - 0.94) * ((el - 120) / 140)
            else if (el < 360) petScale = 0.94 + (1.0 - 0.94) * ((el - 260) / 100)
            else petScale = 1
          } else if (this.glanceKey === key && this.now - this.glanceStart < 700) {
            // Gentle idle look-around (±2px, ±3.5deg)
            const gt = Math.sin(((this.now - this.glanceStart) / 700) * Math.PI)
            extraDx = gt * 2 * this.glanceDir
            extraRot = gt * 0.06 * this.glanceDir
          }

          const owned = this.player.data.ownedPets
          const cellPetId =
            this.player.data.mixPets && owned.length >= 2
              ? owned[(reg + this.level.seed) % owned.length]
              : this.player.data.equippedPet
          const cellSkin = SKINS_BY_ID[cellPetId] || SKINS_BY_ID.cat
          const rFx = getRarityRevealFX(cellSkin.rarity)
          if (rFx.tileAuraBorder && !isWin) {
            ctx.strokeStyle = rFx.tileAuraBorder
            ctx.lineWidth = 2.5
            this.roundRect(-cellSize / 2 + 1.5, -cellSize / 2 + 1.5, cellSize - 3, cellSize - 3, 10)
            ctx.stroke()
          }
          let cellSp = this.cellSprites.get(key)
          if (!cellSp) {
            cellSp = new CanvasSprite20Instance(12)
            this.cellSprites.set(key, cellSp)
          }
          const revealAge = this.now - (this.cellRevealedAt.get(key) || 0)
          const aliveTr = computeBoardTilePetTransform(revealAge, this.now, r * 13 + c * 7)
          ctx.save()
          ctx.translate(0, aliveTr.offsetY)
          ctx.rotate(aliveTr.rotation)
          ctx.scale(aliveTr.scaleX, aliveTr.scaleY)
          const clampedScale = isWin ? Math.min(1.12, petScale) : Math.min(1.0, petScale)
          this.drawPet(cellPetId, 0, -2, cellSize * 0.88 * clampedScale, isJust || isWin, false, extraDx, extraRot, cellSp)
          ctx.restore()
          if (aliveTr.showMiniHeart) {
            ctx.save()
            ctx.font = `${Math.max(10, Math.round(cellSize * 0.24))}px sans-serif`
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.fillText('', cellSize * 0.28, -cellSize * 0.30)
            ctx.restore()
          }
        }

        if (this.shakeCell === key && this.now < this.shakeUntil) {
          ctx.strokeStyle = '#EF4444'
          ctx.lineWidth = 4
          this.roundRect(-cellSize / 2 + 2, -cellSize / 2 + 2, cellSize - 4, cellSize - 4, 10)
          ctx.stroke()
        } else {
          const wfUntil = this.waveFlashCells.get(key)
          if (wfUntil) {
            if (this.now < wfUntil) {
              const a = (wfUntil - this.now) / 240
              ctx.strokeStyle = `rgba(255, 255, 255, ${a})`
              ctx.lineWidth = 3.5
              this.roundRect(-cellSize / 2 + 1.5, -cellSize / 2 + 1.5, cellSize - 3, cellSize - 3, 10)
              ctx.stroke()
            } else {
              this.waveFlashCells.delete(key)
            }
          }
        }

        if (waveTf.glowAlpha > 0.02) {
          this.roundRect(-cellSize / 2, -cellSize / 2, cellSize, cellSize, 10)
          ctx.fillStyle = `rgba(255, 255, 255, ${(waveTf.glowAlpha * 0.55).toFixed(3)})`
          ctx.fill()
        }

        ctx.restore()
      }
    }
    ctx.restore() // end screen shake translate

    // v1.4.3 Victory collision golden shockwave & star confetti overlay
    victoryBoardWave.renderImpactOverlay(
      ctx,
      this.boardRect.x + this.boardRect.size / 2,
      this.boardRect.y + this.boardRect.size / 2,
      this.now
    )

    // Render v1.0.4 Cinematic Juice FX overlay
    this.juiceFx.renderOverlay(ctx, this.boardRect.cellSize > 0 ? this.boardRect.cellSize * 1.8 : 110)

    // Top-right Combo Badge (v1.2.1 floatingTextSystem standard renderer)
    if (this.comboBadgeCount >= 2 && this.now < this.comboBadgeUntil) {
      drawComboBadge(
        ctx,
        this.boardRect.x + this.boardRect.size,
        Math.max(ruleY - 16, top + 56),
        this.comboBadgeCount,
        (c, ix, iy, sz) => drawUiIcon(c, 'streak', ix, iy, sz)
      )
    }

    // Bottom tool bar: Undo + Direct Reveal Hint (N/5) + Colorblind toggle
    const barY = H - 64
    // Bottom action bar: HIDDEN in Level 0 Steps 1-5; dedicated FREE hint only in Step 6
    if (this.level.id === 0 && this.onboardingStep !== 'DONE') {
      if (this.onboardingStep === 'STEP6_FREE_FINISH_TWO') {
        const fw = Math.min(W - 48, 280)
        const fx = (W - fw) / 2
        this.drawPillText(fx, barY, fw, 46, '如需提示，请点这里 （免费）', '#FFF7DB', '#B56E00', 15.5)
        this.addHit('tool_hint_free', fx, barY, fw, 46, () => {
          this.triggerDirectHint()
        })
      }
      return
    }
    // Bottom 3D Game Tool Prop Dock (.ingame-tool-dock + .tool-prop-card)
    // v1.5.0 Plan A: Dynamic 4-to-3 toolbar (纹路 · 思路 · 查找 [· 助力]) with unified safeAreaBottom
    const wxSys = typeof (globalThis as any).wx !== 'undefined' && (globalThis as any).wx.getSystemInfoSync
      ? (globalThis as any).wx.getSystemInfoSync()
      : null
    const safeAreaBottom =
      wxSys && wxSys.safeArea && typeof wxSys.screenHeight === 'number'
        ? Math.max(0, wxSys.screenHeight - wxSys.safeArea.bottom)
        : 0
    const dockW = Math.min(W - 24, 356)
    const dockPadX = Math.max(12, Math.floor((W - dockW) / 2))
    const propH = 76
    const toolbarRects = computeDynamicToolbarLayout({
      screenW: W,
      screenH: H,
      safeAreaBottom,
      level: this.level.id,
      isDailyChallenge: this.isDaily,
      barHeight: propH,
      horizontalPadding: dockPadX
    })
    const rectPattern = toolbarRects.find((r) => r.id === 'pattern')
    const rectHint = toolbarRects.find((r) => r.id === 'hint')!
    const rectFind = toolbarRects.find((r) => r.id === 'find')!
    const rectAssist = toolbarRects.find((r) => r.id === 'assist')
    const tbW = rectHint.w
    const propY = rectHint.y

    const drawToolPropCard = (
      id: string,
      x: number,
      iconKey: string,
      badgeText: string,
      variant: 'default' | 'hint' | 'active',
      onTap: () => void,
      showAdBadge = false
    ) => {
      const lipCol = variant === 'hint' ? '#E6B450' : variant === 'active' ? '#42B472' : '#C0D8EE'
      const borderCol = variant === 'hint' ? '#FFD57E' : variant === 'active' ? '#6CD498' : '#D6E7F6'
      const bgTop = variant === 'hint' ? '#FFFDF5' : variant === 'active' ? '#F2FFF7' : '#FFFFFF'
      const bgBot = variant === 'hint' ? '#FFF3D4' : variant === 'active' ? '#D9F7E5' : '#F5FAFF'
      const badgeBg = variant === 'hint' ? '#F58525' : variant === 'active' ? '#2BB669' : '#2994F2'

      // 5px 3D bottom lip
      this.roundRect(x, propY + 5, tbW, propH, 22)
      ctx.fillStyle = lipCol
      ctx.fill()
      // Card body
      this.roundRect(x, propY, tbW, propH, 22)
      const gCard = ctx.createLinearGradient(x, propY, x, propY + propH)
      gCard.addColorStop(0, bgTop)
      gCard.addColorStop(1, bgBot)
      ctx.fillStyle = gCard
      ctx.fill()
      ctx.strokeStyle = borderCol
      ctx.lineWidth = 2.5
      ctx.stroke()

      if (iconKey === 'magnifier') {
        drawUiIcon(ctx, 'find', x + tbW / 2, propY + 26, 38)
      } else if (iconKey === 'icon_tool_hint') {
        drawUiIcon(ctx, 'hint', x + tbW / 2, propY + 26, 38)
      } else {
        const img = this.assets.getUiImage(iconKey)
        if (img) {
          ctx.drawImage(img, x + (tbW - 42) / 2, propY + 5, 42, 42)
        }
      }
      // Minimalist top-right video play circle badge when count === 0 and rewarded ad is available
      if (showAdBadge) {
        const bx = x + tbW - 14
        const by = propY + 14
        ctx.save()
        ctx.beginPath()
        ctx.arc(bx, by, 8, 0, Math.PI * 2)
        ctx.fillStyle = '#FF8A2B'
        ctx.fill()
        ctx.strokeStyle = '#FFFFFF'
        ctx.lineWidth = 1.6
        ctx.stroke()
        ctx.fillStyle = '#FFFFFF'
        ctx.beginPath()
        ctx.moveTo(bx - 2.2, by - 3.4)
        ctx.lineTo(bx - 2.2, by + 3.4)
        ctx.lineTo(bx + 3.6, by)
        ctx.closePath()
        ctx.fill()
        ctx.restore()
      }
      // Colored capsule badge
      const bw = Math.min(tbW - 14, 88)
      this.drawPillText(x + (tbW - bw) / 2, propY + propH - 25, bw, 20, badgeText, badgeBg, '#FFFFFF', 12.5)
      this.addHit(id, x, propY, tbW, propH + 5, onTap)
    }

    const propInv = getPropInventory()
    const isFreeStep6 = this.onboardingStep === 'STEP6_FREE_FINISH_TWO'
    const adOk = isRewardedAdAvailable()

    const runLogicHintNow = () => {
      if (!this.engine || !this.level) return
      // Dynamically match the EXACT JELLY_TILES_10 index used by assets.getJellyTile(reg) on every level!
      const levelColorNames = JELLY_TILES_10.map((t) => t.name)
      const res = analyzeSmartLogicHint(
        this.level.size,
        this.level.regions,
        this.engine.board,
        this.level.solution,
        levelColorNames
      )
      if (res) {
        this.activeLogicHint = res
        healingAudio.playSfx('hint')
      } else {
        this.showToast('当前局势已非常明朗，可以直接翻宠哦~')
      }
    }

    const dailyToolAccess = getDailyToolAccess(this.isDaily, this.devUnlimitedProps)

    // Left: 💡 思路 (disabled in Daily Challenge unless Dev Mode ON; 2/2 cap + unlimited ad / 30-coin fallback)
    const canLogicHint = this.isDaily || this.guidedTrialTool === 'logic_hint' || isFeatureUnlocked('logic_hint', maxLv)
    if (canLogicHint) {
      const logicShowAdBadge = !this.isDaily && !this.devUnlimitedProps && propInv.logicHints <= 0 && adOk
      const logicLbl = this.isDaily
        ? dailyToolAccess.hintLabel
        : this.devUnlimitedProps
          ? '思路(∞)'
          : propInv.logicHints > 0
            ? `思路 ${propInv.logicHints}`
            : adOk
              ? '思路'
              : `思路(${LOGIC_HINT_COIN_COST}币)`
      drawToolPropCard(
        'tool_logic_hint',
        rectHint.x,
        'icon_tool_hint',
        logicLbl,
        'default',
        () => {
        if (!this.engine || !this.level) return
        if (this.isDaily) {
          if (dailyToolAccess.hintDisabled) {
            this.showToast('每日挑战禁用思路，考验纯逻辑实力哦~')
            return
          }
          runLogicHintNow()
          return
        }
        if (this.devUnlimitedProps) {
          runLogicHintNow()
          return
        }
        if (consumeLogicHint()) {
          runLogicHintNow()
          return
        }
        if (adOk) {
          this.runRewardedAd('logic_hint', () => runLogicHintNow())
          return
        }
        if (this.player.data.coins < LOGIC_HINT_COIN_COST) {
          this.showToast(`金币不足（需要 ${LOGIC_HINT_COIN_COST} 金币）`)
          return
        }
        this.player.addCoins(-LOGIC_HINT_COIN_COST)
        runLogicHintNow()
      }, logicShowAdBadge)
    }

    // Middle: 🔍 查找 (disabled in Daily Challenge unless Dev Mode ON; 2/2 cap + unlimited ad / 50-coin fallback)
    const canFindCat = this.isDaily || isFreeStep6 || this.guidedTrialTool === 'find_cat' || isFeatureUnlocked('find_cat', maxLv)
    if (canFindCat) {
      const findShowAdBadge = !this.isDaily && !this.devUnlimitedProps && !isFreeStep6 && propInv.findCats <= 0 && adOk
      const findLbl = this.isDaily
        ? dailyToolAccess.findLabel
        : this.devUnlimitedProps
          ? '查找(∞)'
          : isFreeStep6
            ? '免费查找'
            : propInv.findCats > 0
              ? `查找 ${propInv.findCats}`
              : adOk
                ? '查找'
                : `查找(${FIND_CAT_COIN_COST}币)`
      drawToolPropCard(
        'tool_hint',
        rectFind.x,
        'magnifier',
        findLbl,
        this.isDaily ? 'default' : 'hint',
        () => {
        if (!this.engine) return
        if (this.isDaily) {
          if (dailyToolAccess.findDisabled) {
            this.showToast('每日挑战禁用查找，考验纯逻辑实力哦~')
            return
          }
          this.triggerDirectHint()
          return
        }
        if (this.devUnlimitedProps) {
          this.triggerDirectHint()
          return
        }
        if (isFreeStep6) {
          this.triggerDirectHint()
          return
        }
        if (consumeFindCat()) {
          if (this.guidedTrialTool === 'find_cat') {
            markGuidedTrialDone('find_cat')
            this.guidedTrialTool = null
          }
          this.triggerDirectHint()
          return
        }
        if (adOk) {
          this.runRewardedAd('find_cat', () => this.triggerDirectHint())
          return
        }
        if (this.player.data.coins < FIND_CAT_COIN_COST) {
          this.showToast(`金币不足（需要 ${FIND_CAT_COIN_COST} 金币）`)
          return
        }
        this.player.addCoins(-FIND_CAT_COIN_COST)
        this.triggerDirectHint()
      }, findShowAdBadge)
    }

    // Leftmost: 纹路 (unlocked at Level 12+, always visible in Daily Challenge)
    if (rectPattern) {
      const cbOn = this.player.data.colorblind
      drawToolPropCard(
        'tool_cb',
        rectPattern.x,
        'icon_tool_colorblind',
        cbOn ? '纹路：开' : '纹路：关',
        cbOn ? 'active' : 'default',
        () => {
          this.player.data.colorblind = !this.player.data.colorblind
          this.player.save()
          this.vibrate('light')
          this.showToast(this.player.data.colorblind ? '已开启色盲浮雕纹路' : '已关闭色盲浮雕纹路')
        }
      )
    }

    // 4th slot (dynamic): 助力 (mainline >= 10, not daily, unused today; uses pre-made static share image)
    if (rectAssist) {
      drawToolPropCard(
        'tool_assist',
        rectAssist.x,
        'magnifier',
        ASSIST_CONFIG.BUTTON_LABEL,
        'active',
        () => {
          if (!this.engine || !this.level) return
          triggerAssistShare({
            shareImageUrl: pickStaticAssistShareImage(
              [
                'assets/ui/share_cover_1.jpg',
                'assets/ui/share_cover_2.jpg',
                'assets/ui/share_cover_3.jpg'
              ],
              'assets/ui/share_cover_1.jpg'
            ),
            onSuccess: () => {
              this.triggerDirectHint()
            }
          })
        }
      )
      drawShareBadgeIcon(ctx, rectAssist.x + rectAssist.w - 14, rectAssist.y + 14, 9)
    }

    // Mandatory FTUE Spotlight Mask for Lv 3 (💡 思路) & Lv 5 (🔍 查找)
    if (this.guidedTrialTool && !this.modal && !this.activeLogicHint) {
      const isLogic = this.guidedTrialTool === 'logic_hint'
      const bx = isLogic ? rectHint.x : rectFind.x
      const targetX = bx + tbW / 2
      // 1. Full-screen dark spotlight mask with evenodd cutout ONLY over the target tool card
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, 0, W, H)
      ctx.rect(bx - 4, propY - 4, tbW + 8, propH + 12)
      ctx.fillStyle = 'rgba(12, 16, 28, 0.68)'
      ctx.fill('evenodd')
      ctx.restore()

      // 2. Pulsing bright blue + white ring around the target tool card
      const pulse = 0.72 + 0.28 * Math.sin(this.now / 160)
      ctx.save()
      ctx.strokeStyle = `rgba(41, 182, 246, ${pulse})`
      ctx.lineWidth = 5
      this.roundRect(bx - 4, propY - 4, tbW + 8, propH + 10, 24)
      ctx.stroke()
      ctx.strokeStyle = '#FFFFFF'
      ctx.lineWidth = 2.5
      this.roundRect(bx - 1, propY - 1, tbW + 2, propH + 4, 22)
      ctx.stroke()
      ctx.restore()

      // 3. White speech bubble above dock explaining the newly unlocked tool
      const bubW = Math.min(W - 32, 320)
      const bubX = (W - bubW) / 2
      const bubY = propY - 102
      this.roundRect(bubX, bubY, bubW, 56, 18)
      ctx.fillStyle = '#FFFFFF'
      ctx.fill()
      ctx.strokeStyle = '#38BDF8'
      ctx.lineWidth = 2.5
      ctx.stroke()
      ctx.fillStyle = '#3E2723'
      ctx.font = this.fBody(14, 800)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(
        isLogic ? '新工具「思路」解锁！免费送你 1 次' : '新工具「查找」解锁！免费送你 1 次',
        W / 2,
        bubY + 20
      )
      ctx.fillStyle = '#EA580C'
      ctx.font = this.fBody(13, 700)
      ctx.fillText(
        isLogic ? '点击下方高亮按钮，看看如何一步推导出答案~' : '点击下方高亮按钮，直接帮你翻出 1 只萌宠~',
        W / 2,
        bubY + 40
      )

      // 4. Bouncing pointer at target button (vector arrow fallback for WeChat where SVG is unsupported)
      const bob = Math.sin(this.now / 180) * 5
      const handImg = this.assets.getUiImage('hand_pointer')
      if (handImg) {
        ctx.drawImage(handImg, targetX - 10, propY - 34 + bob, 44, 44)
      } else {
        ctx.save()
        ctx.translate(targetX, propY - 14 + bob)
        ctx.fillStyle = '#FFFFFF'
        ctx.strokeStyle = '#0284C7'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.moveTo(0, 12)
        ctx.lineTo(-12, -6)
        ctx.lineTo(-4, -6)
        ctx.lineTo(-4, -18)
        ctx.lineTo(4, -18)
        ctx.lineTo(4, -6)
        ctx.lineTo(12, -6)
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
        ctx.restore()
      }
    }

    // Smart Logic Hint Spotlight Overlay (dark mask + lit highlightCells + white bubble + yellow 快速应用 button)
    if (this.activeLogicHint && !this.modal) {
      const lh = this.activeLogicHint
      const { x: bx, y: by, cellSize: cs, gap: gp } = this.boardRect
      // 1. Dark spotlight mask with evenodd cutouts for highlightCells
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, 0, W, H)
      for (const pt of lh.highlightCells) {
        const hx = bx + pt.c * (cs + gp)
        const hy = by + pt.r * (cs + gp)
        ctx.rect(hx - 2, hy - 2, cs + 4, cs + 4)
      }
      ctx.fillStyle = 'rgba(12, 16, 28, 0.62)'
      ctx.fill('evenodd')
      ctx.restore()

      // 2. Pulsing bright white border on highlightCells
      const pulse = 0.72 + 0.28 * Math.sin(this.now / 170)
      for (const pt of lh.highlightCells) {
        const hx = bx + pt.c * (cs + gp)
        const hy = by + pt.r * (cs + gp)
        ctx.save()
        ctx.strokeStyle = `rgba(255, 255, 255, ${pulse})`
        ctx.lineWidth = 3.5
        this.roundRect(hx - 1.5, hy - 1.5, cs + 3, cs + 3, 12)
        ctx.stroke()
        ctx.restore()
      }

      // 3. Top white speech bubble above board (prevents punctuation from wrapping alone onto a new line!)
      const bubW = Math.min(W - 24, 356)
      const bubX = (W - bubW) / 2
      ctx.font = this.fBody(14.5, 800)
      const fullTxt = `${lh.explanation}`
      const noStartPunct = new Set(['！', '。', '，', '、', '？', '：', '；', '」', '）'])
      const lines: string[] = []
      let curL = ''
      for (const ch of fullTxt) {
        if (ctx.measureText(curL + ch).width > bubW - 34 && curL.length > 0 && !noStartPunct.has(ch)) {
          lines.push(curL)
          curL = ch
        } else {
          curL += ch
        }
      }
      if (curL) lines.push(curL)
      const bubH = Math.max(52, 24 + lines.length * 22)
      const bubY = Math.max(this.p.safeTop + 44, by - bubH - 14)
      this.roundRect(bubX, bubY, bubW, bubH, 18)
      ctx.fillStyle = '#FFFFFF'
      ctx.fill()
      ctx.strokeStyle = '#38BDF8'
      ctx.lineWidth = 2.5
      ctx.stroke()
      ctx.fillStyle = '#3E2723'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      lines.forEach((ln, idx) => {
        ctx.fillText(ln, W / 2, bubY + 22 + idx * 22)
      })

      // 4. Bottom bright yellow "快速应用" button
      const apW = 200
      const apH = 48
      const apX = (W - apW) / 2
      const apY = H - apH - 28
      this.roundRect(apX, apY + 5, apW, apH, 24)
      ctx.fillStyle = '#CA8A04'
      ctx.fill()
      this.roundRect(apX, apY, apW, apH, 24)
      ctx.fillStyle = '#FACC15'
      ctx.fill()
      ctx.strokeStyle = '#FEF9C3'
      ctx.lineWidth = 2.5
      ctx.stroke()
      ctx.fillStyle = '#4E342E'
      ctx.font = this.fBody(17, 900)
      ctx.fillText('快速应用', W / 2, apY + apH / 2)
      this.addHit('smart_hint_apply', apX, apY, apW, apH + 5, () => {
        this.applyActiveLogicHint()
      })
    }
  }

  private applyActiveLogicHint() {
    const curHint = this.activeLogicHint
    this.activeLogicHint = null
    this.hintDoubleTap.reset()
    if (this.guidedTrialTool === 'logic_hint') {
      markGuidedTrialDone('logic_hint')
      this.guidedTrialTool = null
    }
    if (!curHint || !this.engine) return
    if (curHint.actionType === 'mark_x') {
      curHint.actionCells.forEach((pt, idx) => {
        this.applyCellX(pt.r, pt.c, true, idx === 0, false)
      })
    } else if (curHint.actionType === 'clear_wrong_x') {
      curHint.actionCells.forEach((pt, idx) => {
        this.applyCellX(pt.r, pt.c, false, idx === 0, false)
      })
    } else if (curHint.actionType === 'place_cat') {
      curHint.actionCells.forEach((pt) => {
        this.applyReveal(pt.r, pt.c)
      })
    }
  }

  private triggerDirectHint() {
    if (!this.engine || !this.level) return
    const h = pickDirectRevealHint({
      size: this.level.size,
      regions: this.level.regions,
      solution: this.level.solution.map(([r, c]) => ({ r, c })),
      isPetRevealed: (r, c) => this.engine!.board[r][c] === 2,
      isAvailableEmpty: (r, c) => this.engine!.board[r][c] === 0
    })
    if (h) {
      healingAudio.playSfx('hint', true)
      this.showToast(h.caption, '', 2200)
      this.applyReveal(h.target.r, h.target.c)
    }
  }

  private renderOnboardingOverlay(W: number, H: number) {
    if (this.onboardingStep === 'DONE' || !this.engine) return
    const ctx = this.p.ctx
    const cfg = TUTORIAL_STEPS[this.onboardingStep]
    const { x: bx, y: by, cellSize, gap } = this.boardRect
    const useMask = this.onboardingStep !== 'STEP6_FREE_FINISH_TWO'

    // Compute currently lit target cells (real-time extinguish in Steps 3/4/7!)
    let litCells: { r: number; c: number }[] = []
    if (this.onboardingStep === 'STEP7_SWIPE_CROSS_DEMO') {
      litCells = this.step7Targets.filter((pt) => this.engine!.board[pt.r][pt.c] !== 1)
    } else if (this.onboardingStep === 'STEP3_TAP_NEIGHBORS' || this.onboardingStep === 'STEP4_TAP_ROW_COL') {
      litCells = cfg.highlightCells.filter((pt) => this.engine!.board[pt.r][pt.c] !== 1)
    } else if (this.onboardingStep === 'STEP2_COLOR_RULE_ACK') {
      // Step 2: clear Step 1 ring & hand; keep the placed pet cell softly visible through cutout
      litCells = cfg.highlightCells
    } else {
      litCells = cfg.highlightCells
    }

    // 1. Full-screen spotlight mask rgba(18, 16, 28, 0.62) with evenodd rounded-rect cutouts for lit cells
    if (useMask) {
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, 0, W, H)
      // Keep top tutorial bar (y < safeTop + 44) lit in Level 0
      if (this.level?.id === 0) {
        ctx.rect(0, 0, W, this.p.safeTop + 40)
      }
      // Also keep pre-placed pet cell visible in Step 7
      if (this.onboardingStep === 'STEP7_SWIPE_CROSS_DEMO' && this.level && this.level.solution.length > 0) {
        const [pr, pc] = this.level.solution[0]
        const px = bx + pc * (cellSize + gap)
        const py = by + pr * (cellSize + gap)
        ctx.rect(px - 2, py - 2, cellSize + 4, cellSize + 4)
      }
      for (const pt of litCells) {
        const cx = bx + pt.c * (cellSize + gap)
        const cy = by + pt.r * (cellSize + gap)
        ctx.rect(cx - 2, cy - 2, cellSize + 4, cellSize + 4)
      }
      ctx.fillStyle = 'rgba(18, 16, 28, 0.62)'
      ctx.fill('evenodd')
      ctx.restore()
    }

    // 2. White inner ring + high-contrast bright blue outer glow (or orange-red nudge shake) on lit cells
    const isNudging = this.now < this.spotlightNudgeUntil
    const drawRings = this.onboardingStep !== 'STEP2_COLOR_RULE_ACK' && this.onboardingStep !== 'STEP6_FREE_FINISH_TWO'
    if (drawRings) {
      const pulseScale = 1 + 0.04 * Math.sin(this.now / 180)
      const nudgeRot = isNudging ? Math.sin(this.now / 28) * 0.055 : 0
      const ringScale = isNudging ? 1.09 : pulseScale
      for (const pt of litCells) {
        const cx = bx + pt.c * (cellSize + gap)
        const cy = by + pt.r * (cellSize + gap)
        ctx.save()
        ctx.translate(cx + cellSize / 2, cy + cellSize / 2)
        ctx.rotate(nudgeRot)
        ctx.scale(ringScale, ringScale)
        ctx.shadowColor = isNudging ? 'rgba(255, 112, 67, 1)' : 'rgba(41, 182, 246, 0.95)'
        ctx.shadowBlur = isNudging ? 22 : 18
        // Outer bright blue (or orange-red nudge) halo
        ctx.strokeStyle = isNudging ? '#FF7043' : '#29B6F6'
        ctx.lineWidth = 6
        this.roundRect(-cellSize / 2 - 3, -cellSize / 2 - 3, cellSize + 6, cellSize + 6, 14)
        ctx.stroke()
        // Crisp white inner ring
        ctx.shadowBlur = 0
        ctx.strokeStyle = '#FFFFFF'
        ctx.lineWidth = 3.5
        this.roundRect(-cellSize / 2 - 1, -cellSize / 2 - 1, cellSize + 2, cellSize + 2, 12)
        ctx.stroke()
        ctx.restore()
      }
    }

    // 3. Forgiving double-tap "再点一下！" orange pill (pos-bottom for row 0 so top bubble never covers it!)
    if (
      this.tapAgainCell &&
      this.now < this.tapAgainCell.until &&
      (this.onboardingStep === 'STEP1_DOUBLE_TAP_SINGLE' || this.onboardingStep === 'STEP5_DOUBLE_TAP_LAST_RED')
    ) {
      const { r, c } = this.tapAgainCell
      const tx = bx + (c + 0.5) * (cellSize + gap)
      const ty = r === 0 ? by + (r + 1) * (cellSize + gap) + 14 : by + r * (cellSize + gap) - 20
      this.drawPillText(tx - 42, ty - 12, 84, 24, '再点一下！', '#FF6D00', '#FFFFFF', 12.5)
    }

    // 4. Close-fitting white tutorial bubble above board (blue border #4FC3F7)
    const isCountStep =
      this.onboardingStep === 'STEP3_TAP_NEIGHBORS' ||
      this.onboardingStep === 'STEP4_TAP_ROW_COL' ||
      this.onboardingStep === 'STEP7_SWIPE_CROSS_DEMO'
    const step3Marked =
      this.onboardingStep === 'STEP3_TAP_NEIGHBORS'
        ? cfg.highlightCells.filter((pt) => this.engine!.board[pt.r][pt.c] === 1).length
        : 0
    const remainCount = this.onboardingStep === 'STEP3_TAP_NEIGHBORS' ? Math.max(0, 2 - step3Marked) : litCells.length
    const dynamicSub = isCountStep
      ? `${this.onboardingStep === 'STEP7_SWIPE_CROSS_DEMO' ? '按住划动亮起格子，一口气标 ×！' : cfg.subTipText || ''}  ·  还剩 ${remainCount} 格`
      : cfg.subTipText || ''
    const bW = Math.min(W - 22, 360)
    const bH = dynamicSub ? 68 : 48
    const bX = (W - bW) / 2
    const bY = Math.max(this.p.safeTop + 48, by - bH - 14)
    ctx.save()
    this.roundRect(bX, bY, bW, bH, 20)
    ctx.fillStyle = '#FFFFFF'
    ctx.shadowColor = 'rgba(0, 0, 0, 0.24)'
    ctx.shadowBlur = 16
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.strokeStyle = '#4FC3F7'
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.restore()

    // Render inline highlights: ==blue== (#0288D1) and **orange** (#FF5722)
    const parts = cfg.topBannerText.split(/(==[^=]+==|\*\*[^*]+\*\*)/g).filter(Boolean)
    ctx.font = this.fBody(16.5, 800)
    const totalW = parts.reduce((sum, seg) => sum + ctx.measureText(seg.replace(/^(==|\*\*)|(==|\*\*)$/g, '')).width, 0)
    let curX = W / 2 - totalW / 2
    const textY = dynamicSub ? bY + 24 : bY + bH / 2
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    for (const seg of parts) {
      const isBlue = seg.startsWith('==') && seg.endsWith('==')
      const isOrange = seg.startsWith('**') && seg.endsWith('**')
      const clean = seg.replace(/^(==|\*\*)|(==|\*\*)$/g, '')
      ctx.fillStyle = isBlue ? '#0288D1' : isOrange ? '#FF5722' : '#3E2723'
      ctx.fillText(clean, curX, textY)
      curX += ctx.measureText(clean).width
    }
    if (dynamicSub) {
      ctx.fillStyle = '#795548'
      ctx.font = this.fBody(13.5, 700)
      ctx.textAlign = 'center'
      ctx.fillText(dynamicSub, W / 2, bY + 50)
    }

    // 5. Cartoon white glove hand animation (hand_pointer.svg; NO yellow Emoji!)
    const handImg = this.assets.getUiImage('hand_pointer')
    if (cfg.handAnim) {
      if (cfg.handAnim.type === 'double_tap' && cfg.handAnim.path.length > 0) {
        const pt = cfg.handAnim.path[0]
        const hx = bx + (pt.c + 0.5) * (cellSize + gap)
        const hy = by + (pt.r + 0.5) * (cellSize + gap)
        const tapCycle = (this.now % 1150) / 1150
        const press = (tapCycle > 0.12 && tapCycle < 0.28) || (tapCycle > 0.46 && tapCycle < 0.62) ? 0.86 : 1.0
        ctx.save()
        ctx.strokeStyle = `rgba(255,255,255,${1 - tapCycle})`
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.arc(hx, hy, 10 + tapCycle * 26, 0, Math.PI * 2)
        ctx.stroke()
        ctx.translate(hx, hy)
        ctx.scale(press, press)
        if (handImg) {
          ctx.drawImage(handImg, -8, -6, 48, 48)
        } else {
          this.drawVectorHandFallback(ctx)
        }
        ctx.restore()
      } else if (cfg.handAnim.type === 'swipe_path' && this.step7Targets.length >= 2) {
        // v1.4.0 Polished rounded tutorial swipe path (works clearly on all jelly tile colors)
        const pathPts = this.step7Targets.map((p) => ({
          x: bx + (p.c + 0.5) * (cellSize + gap),
          y: by + (p.r + 0.5) * (cellSize + gap)
        }))
        drawPolishedTutorialSwipePath(ctx, pathPts, this.now)

        // Smooth 2.6s continuous U-path glove traversal across all segments
        const t = (this.now % 2600) / 2600
        const segCount = pathPts.length - 1
        const scaled = Math.min(segCount - 0.0001, Math.max(0, (t - 0.08) / 0.82) * segCount)
        const segIdx = Math.floor(scaled)
        const segT = scaled - segIdx
        const pA = pathPts[segIdx]
        const pB = pathPts[Math.min(segCount, segIdx + 1)]
        const hx = pA.x + (pB.x - pA.x) * segT
        const hy = pA.y + (pB.y - pA.y) * segT
        const alpha = t < 0.08 ? t / 0.08 : t > 0.9 ? (1 - t) / 0.1 : 1
        ctx.save()
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha))
        ctx.translate(hx, hy)
        ctx.scale(0.92, 0.92)
        if (handImg) {
          ctx.drawImage(handImg, -8, -6, 48, 48)
        } else {
          this.drawVectorHandFallback(ctx)
        }
        ctx.restore()
      }
    }

    // 6. Step 2 blue "明白了" button (raised above mask)
    if (cfg.showAckButton) {
      const ackW = 168
      const ackX = (W - ackW) / 2
      const ackY = H - 122
      this.drawPillText(ackX, ackY, ackW, 46, '明白了', '#2EB8FF', '#FFFFFF', 18)
      this.addHit('onboard_ack', ackX, ackY, ackW, 46, () => {
        healingAudio.playSfx('click')
        this.onboardingStep = 'STEP3_TAP_NEIGHBORS'
      })
    }
  }

  private drawVectorHandFallback(ctx: CanvasRenderingContext2D) {
    // Pure-vector white cartoon pointer fallback if PNG fails to load (NO Emoji)
    ctx.save()
    ctx.fillStyle = '#FFFFFF'
    ctx.strokeStyle = '#2B3A67'
    ctx.lineWidth = 2.6
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(2, 2)
    ctx.lineTo(14, 15)
    ctx.lineTo(24, 15)
    ctx.arc(24, 24, 10, -Math.PI / 2, Math.PI * 0.72)
    ctx.lineTo(10, 26)
    ctx.lineTo(10, 17)
    ctx.lineTo(-1, 6)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }

  private renderModal(W: number, H: number) {
    const ctx = this.p.ctx
    // Clear underlying scene hitboxes so tapping blank areas inside/outside any modal never clicks through
    this.hitRects = []

    // v1.4.0 New Pet Arrival Modal (milestone reward / new pet unboxing)
    if (this.pendingArrival) {
      const arr = this.pendingArrival
      const hb = drawNewPetArrivalModal(ctx, {
        canvasW: W,
        canvasH: H,
        petName: arr.petName,
        rarity: arr.rarity,
        quote: arr.quote,
        petAvatar: this.assets.getThumb(arr.petId) || null,
        refundedCoins: arr.refundedCoins,
        suggestMixMode: arr.suggestMixMode,
        nowMs: this.now
      })
      const afterArrivalDismiss = () => {
        if (this.autoNextAfterArrival) {
          this.autoNextAfterArrival = false
          if (this.isDaily) {
            this.startLevel(1, true, true)
          } else {
            this.startLevel(this.player.data.currentLevel, false)
          }
        }
      }
      this.addHit('arrival_equip', hb.equipNow.x, hb.equipNow.y, hb.equipNow.w, hb.equipNow.h, () => {
        this.player.data.equippedPet = arr.petId
        this.player.save()
        this.pendingArrival = null
        this.showToast(`已换上「${arr.petName}」出战！`)
        afterArrivalDismiss()
      })
      this.addHit('arrival_close', hb.close.x, hb.close.y, hb.close.w, hb.close.h, () => {
        this.pendingArrival = null
        afterArrivalDismiss()
      })
      return
    }

    // v1.5.0 Polished Daily Challenge Entry Modal (self-contained backdrop + frosted rounded card)
    if (this.modal === 'dailyIntro') {
      const rects = drawDailyChallengeEntryModal(ctx, W, H)
      this.addHit('daily_go', rects.startBtn.x, rects.startBtn.y, rects.startBtn.w, rects.startBtn.h, () => {
        this.startLevel(1, true)
      })
      this.addHit('daily_close', rects.closeBtn.x, rects.closeBtn.y, rects.closeBtn.w, rects.closeBtn.h, () => {
        this.modal = ''
      })
      return
    }

    // v1.3.1 Polished Settings & Pause Modal (self-contained backdrop + card)
    const activeModal: string = this.modal
    if (activeModal === 'settings' || activeModal === 'pause') {
      const isHomeMode = activeModal === 'settings'
      const fxMode = getJuiceFxMode()
      const hb = drawPolishedSettingsModal(ctx, {
        mode: isHomeMode ? 'home' : 'ingame',
        canvasW: W,
        canvasH: H,
        bgmOn: this.player.data.bgmOn,
        sfxOn: this.player.data.sfxOn,
        hapticOn: this.player.data.vibrateOn,
        patternOn: this.player.data.colorblind,
        effectStyleName: JUICE_FX_LABELS[fxMode] || '彩虹冲击波'
      })
      this.addHit('modal_close', hb.close.x, hb.close.y, hb.close.w, hb.close.h, () => {
        this.modal = ''
      })
      if (isHomeMode) {
        this.addHit('settings_title_secret', hb.title.x, hb.title.y, hb.title.w, hb.title.h, () => {
          if (this.devTapDetector.onTap()) {
            this.vibrate('heavy')
            this.modal = 'devMenu'
          }
        })
      }
      this.addHit('set_bgm', hb.bgm.x, hb.bgm.y, hb.bgm.w, hb.bgm.h, () => {
        this.player.data.bgmOn = !this.player.data.bgmOn
        healingAudio.setBgmEnabled(this.player.data.bgmOn)
        this.player.save()
      })
      this.addHit('set_sfx', hb.sfx.x, hb.sfx.y, hb.sfx.w, hb.sfx.h, () => {
        this.player.data.sfxOn = !this.player.data.sfxOn
        healingAudio.setSfxEnabled(this.player.data.sfxOn)
        this.player.save()
      })
      this.addHit('set_haptic', hb.haptic.x, hb.haptic.y, hb.haptic.w, hb.haptic.h, () => {
        this.player.data.vibrateOn = !this.player.data.vibrateOn
        setVibrationEnabled(this.player.data.vibrateOn)
        this.player.save()
      })
      if (hb.pattern) {
        this.addHit('set_pattern', hb.pattern.x, hb.pattern.y, hb.pattern.w, hb.pattern.h, () => {
          this.player.data.colorblind = !this.player.data.colorblind
          this.player.save()
        })
      }
      this.addHit('set_fx', hb.effectStyle.x, hb.effectStyle.y, hb.effectStyle.w, hb.effectStyle.h, () => {
        const nextFx: JuiceFxMode = fxMode === 'rainbow' ? 'candy' : 'rainbow'
        setJuiceFxMode(nextFx)
        this.juiceFx.setMode(nextFx)
        this.showToast(`已切换为「${JUICE_FX_LABELS[nextFx]}」`)
      })
      if (hb.tutorial) {
        this.addHit('set_tutorial', hb.tutorial.x, hb.tutorial.y, hb.tutorial.w, hb.tutorial.h, () => {
          this.modal = ''
          branchAnalytics.reportFeatureExpose('tutorial')
          this.startOnboardingBoard(true)
        })
      }
      if (hb.resume) {
        this.addHit('pause_resume', hb.resume.x, hb.resume.y, hb.resume.w, hb.resume.h, () => {
          this.modal = ''
        })
      }
      if (hb.backHome) {
        this.addHit('pause_home', hb.backHome.x, hb.backHome.y, hb.backHome.w, hb.backHome.h, () => {
          this.persistRunIfMain()
          floatingText.clearAll()
          this.scene = 'home'
          this.modal = ''
          healingAudio.playBgm('home')
        })
      }
      return
    }

    // v1.3.1 Polished Auto-Clear Privilege Modal (self-contained backdrop + card)
    if (activeModal === 'autoXModal') {
      const ax = getAutoXStatus()
      const hb = drawPolishedAutoClearModal(ctx, {
        canvasW: W,
        canvasH: H,
        remainingGames: ax.remainingRounds,
        canDailyFreeTrial: ax.canUseDailyFreeTrial,
        coinCost: AUTO_X_COIN_COST,
        drawEnergyIcon: (c, ix, iy, sz) => drawUiIcon(c, 'energy', ix, iy, sz),
        drawCoinIcon: (c, ix, iy, sz) => drawUiIcon(c, 'coin', ix, iy, sz)
      })
      this.addHit('modal_close', hb.close.x, hb.close.y, hb.close.w, hb.close.h, () => {
        this.modal = ''
      })
      const runInstantAutoClear = () => {
        if (!this.engine || !this.level) return
        const placedCats: Array<{ row: number; col: number }> = []
        for (let r = 0; r < this.level.size; r++) {
          for (let c = 0; c < this.level.size; c++) {
            if (this.engine.board[r][c] === 2) placedCats.push({ row: r, col: c })
          }
        }
        const marked = applyAutoClearOnEnable({
          enabled: true,
          isDailyChallenge: this.isDaily,
          size: this.level.size,
          regions: this.level.regions,
          placedCats,
          isCellEmpty: (r, c) => this.engine!.board[r][c] === 0,
          markCellAsX: (r, c) => {
            this.engine!.board[r][c] = 1
          }
        })
        if (marked > 0) this.persistRunIfMain()
      }
      this.addHit('autox_ad', hb.watchAd.x, hb.watchAd.y, hb.watchAd.w, hb.watchAd.h, () => {
        this.runRewardedAd('auto_clear', () => {
          const left = grantAutoXRounds(AUTO_X_ROUNDS_PER_UNLOCK)
          this.modal = ''
          runInstantAutoClear()
          this.showToast(`已开启 ${AUTO_X_ROUNDS_PER_UNLOCK} 局自动清格（当前共 ${left} 局）！`, '', 3200)
        })
      })
      if (hb.freeTrial) {
        this.addHit('autox_trial', hb.freeTrial.x, hb.freeTrial.y, hb.freeTrial.w, hb.freeTrial.h, () => {
          if (activateDailyFreeTrial()) {
            this.modal = ''
            runInstantAutoClear()
            this.showToast('已开启今日免费试用 1 局自动清格！', '', 3000)
          }
        })
      }
      this.addHit('autox_coin', hb.buyCoin.x, hb.buyCoin.y, hb.buyCoin.w, hb.buyCoin.h, () => {
        if (this.player.data.coins < AUTO_X_COIN_COST) {
          this.showToast(`金币不足（需要 ${AUTO_X_COIN_COST} 金币）`)
          return
        }
        this.player.addCoins(-AUTO_X_COIN_COST)
        const left = grantAutoXRounds(AUTO_X_ROUNDS_PER_UNLOCK)
        this.modal = ''
        runInstantAutoClear()
        this.showToast(`已开启 ${AUTO_X_ROUNDS_PER_UNLOCK} 局自动清格（当前共 ${left} 局）！`, '', 3200)
      })
      return
    }

    ctx.fillStyle = 'rgba(15, 23, 42, 0.62)'
    ctx.fillRect(0, 0, W, H)

    const cw = Math.min(W - 20, 392)
    const ch =
      this.modal === 'skins'
        ? this.activeSkinTab === 'all'
          ? Math.min(H - 28, 566)
          : Math.min(H - 28, 522)
        : this.modal === 'settings'
          ? 474
          : this.modal === 'pause'
            ? 496
          : this.modal === 'checkin'
            ? 430
        : this.modal === 'dailyDone'
          ? 468
          : this.modal === 'dailyTimeout'
            ? 304
        : this.modal === 'win'
          ? Math.min(
              H - 28,
              this.isDaily
                ? isRewardedAdAvailable()
                  ? 482
                  : 420
                : 482 +
                    (this.lastFirstWinToday && !this.claimedFirstWinAd && isRewardedAdAvailable() ? 44 : 0) +
                    (isRewardedAdAvailable() ? 64 : 0)
            )
          : this.modal === 'desktopReward' || this.modal === 'guide'
            ? 404
            : this.modal === 'ageRating'
              ? 468
              : this.modal === 'energy'
                ? 260
                : this.modal === 'autoXModal' || this.modal === 'featureUnlock'
                  ? 316
                  : this.modal === 'devMenu'
                    ? 376
                    : 330
    const cx = (W - cw) / 2
    const cy = (H - ch) / 2
    this.roundRect(cx, cy, cw, ch, 22)
    ctx.fillStyle = '#FFFFFF'
    ctx.fill()

    if (this.modal !== 'win') {
      drawCloseIcon(ctx, cx + cw - 24, cy + 24, 7)
      this.addHit('modal_close', cx + cw - 44, cy + 4, 40, 40, () => {
        if (this.modal === 'revive') {
          this.player.data.winStreak = 0
          this.player.data.chargedLevelId = null
          this.player.saveRunProgress(null)
          this.scene = 'home'
          healingAudio.playBgm('home')
        }
        this.modal = ''
        this.pendingBuySkin = null
      })
    }

    ctx.textAlign = 'center'
    ctx.fillStyle = '#1E293B'

    if (this.modal === 'skins') {
      // 1. Header + Total Collection Progress (X / 48)
      ctx.font = this.fBody(19, 800)
      ctx.fillStyle = '#4E342E'
      ctx.textAlign = 'left'
      ctx.fillText(`萌宠图鉴 ${this.player.data.ownedPets.length}/48`, cx + 16, cy + 24)
      ctx.textAlign = 'right'
      ctx.fillStyle = '#C24D00'
      ctx.font = this.fBody(14, 800)
      ctx.fillText(`余额 ${this.player.data.coins} 金币`, cx + cw - 44, cy + 24)

      // Progress bar (48 total)
      const pbX = cx + 16
      const pbY = cy + 38
      const pbW = cw - 32
      this.roundRect(pbX, pbY, pbW, 6, 3)
      ctx.fillStyle = '#E2E8F0'
      ctx.fill()
      this.roundRect(pbX, pbY, Math.max(6, (pbW * this.player.data.ownedPets.length) / 48), 6, 3)
      ctx.fillStyle = '#52D938'
      ctx.fill()

      // 2. Single-row free-swipe capsule tabs (NO < > arrows; 24px right white fade cue)
      const tabs: { id: 'all' | SkinSeriesId; label: string }[] = [
        { id: 'all', label: '全部' },
        ...SKIN_SERIES_8.map((s) => ({ id: s.id, label: s.shortTab }))
      ]
      const tabY = cy + 48
      const tabH = 30
      const tabW = 64
      const tabGap = 7
      const areaX = cx + 14
      const areaW = cw - 28
      this.skinTabArea = { x: areaX, y: tabY - 2, w: areaW, h: tabH + 4 }
      this.skinTabRects = tabs.map((t, idx) => ({
        id: t.id,
        label: t.label,
        x: idx * (tabW + tabGap),
        width: tabW
      }))
      const totalTabW = tabs.length * (tabW + tabGap) - tabGap + 18
      this.skinTabCtrl.setBounds(areaW, totalTabW)

      ctx.save()
      ctx.beginPath()
      ctx.rect(areaX, tabY - 2, areaW, tabH + 4)
      ctx.clip()
      this.skinTabRects.forEach((tr) => {
        const tx = areaX + tr.x - this.skinTabCtrl.scrollX
        if (tx + tr.width < areaX || tx > areaX + areaW) return
        const active = this.activeSkinTab === tr.id
        this.drawPillText(tx, tabY, tr.width, tabH, tr.label, active ? '#52D938' : '#F1F5F9', active ? '#FFFFFF' : '#4E342E', 13.5)
      })
      // 28px right-edge white fade + subtle › chevron when more tabs exist to the right
      if (this.skinTabCtrl.scrollX < totalTabW - areaW - 4) {
        const fadeX = areaX + areaW - 28
        const gFade = ctx.createLinearGradient(fadeX, tabY, areaX + areaW, tabY)
        gFade.addColorStop(0, 'rgba(255,255,255,0)')
        gFade.addColorStop(0.75, 'rgba(255,255,255,0.94)')
        gFade.addColorStop(1, '#FFFFFF')
        ctx.fillStyle = gFade
        ctx.fillRect(fadeX, tabY - 2, 28, tabH + 4)
        ctx.fillStyle = '#94A3B8'
        ctx.font = '700 18px sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText('›', areaX + areaW - 7, tabY + tabH / 2 - 1)
      }
      ctx.restore()

      // 3. Series Full-Collection Progress Bar (v1.4.0 standard renderer, +500 coins)
      let nextY = tabY + 36
      if (this.activeSkinTab !== 'all') {
        const sp = getSeriesProgress(this.activeSkinTab, this.player.data.ownedPets, this.player.data.claimedSeriesRewards)
        const claimHit = drawCategoryCollectionBar(
          ctx,
          cx + 16,
          nextY,
          cw - 32,
          sp.meta.name,
          sp.ownedCount,
          sp.totalCount,
          500,
          sp.isClaimed
        )
        if (claimHit && sp.canClaim) {
          this.addHit('claim_series', claimHit.x, claimHit.y, claimHit.w, claimHit.h, () => {
            const res = this.player.claimSeriesReward(sp.meta.id)
            if (res.ok) {
              this.spawnFlyCoins(W / 2, nextY + 20, 12)
              this.showToast(res.overflowToast || `「${sp.meta.name}」全收集奖励 +500金币 已到账！`, '', 3600)
            }
          })
        }
        nextY += 40
      }

      // 4. Selected Pet 20-Frame Live Preview Bar (sheet20 loop + rarity + tagline + action btn)
      const selSkin = SKINS_BY_ID[this.selectedShopPetId] || SKINS_BY_ID.cat
      const selOwned = this.player.data.ownedPets.includes(selSkin.id)
      const selEquipped = this.player.data.equippedPet === selSkin.id
      const rStyle = RARITY_STYLE[selSkin.rarity]
      this.roundRect(cx + 16, nextY, cw - 32, 76, 14)
      ctx.fillStyle = rStyle.bg
      ctx.fill()
      ctx.strokeStyle = rStyle.border
      ctx.lineWidth = 1.5
      ctx.stroke()

      // 3x3 Mini Jelly Board Preview on left side, center cell plays live 20f sheet
      const mgX = cx + 22
      const mgY = nextY + 7
      const mcs = 19
      const mgp = 2
      const previewColors = [0, 1, 2, 3, 5, 4, 6, 0, 1]
      for (let rr = 0; rr < 3; rr++) {
        for (let cc = 0; cc < 3; cc++) {
          const px = mgX + cc * (mcs + mgp)
          const py = mgY + rr * (mcs + mgp)
          const pal = JELLY_PALETTE[previewColors[rr * 3 + cc]]
          this.roundRect(px, py, mcs, mcs, 4)
          ctx.fillStyle = pal.bg
          ctx.fill()
        }
      }
      this.drawPet(selSkin.id, mgX + mcs * 1.5 + mgp, mgY + mcs * 1.5 + mgp, 40, false, false, 0, 0, this.shopPreviewSprite)
      // Rarity badge
      this.drawPillText(cx + 94, nextY + 10, 34, 18, rStyle.label, rStyle.text, '#FFFFFF')
      const previewNameMaxW = Math.max(80, cw - 82 - 134 - 6)
      const previewTagMaxW = Math.max(100, cw - 82 - 94 - 8)
      ctx.fillStyle = '#1E293B'
      ctx.font = '800 14px sans-serif'
      ctx.textAlign = 'left'
      ctx.fillText(selSkin.name, cx + 134, nextY + 19, previewNameMaxW)
      ctx.fillStyle = '#475569'
      ctx.font = '600 11px sans-serif'
      const tagChars = Array.from(selSkin.tagline)
      let tagLine1 = ''
      let tagSplitIdx = tagChars.length
      for (let ti = 0; ti < tagChars.length; ti++) {
        const nextStr = tagLine1 + tagChars[ti]
        if (ctx.measureText(nextStr).width > previewTagMaxW) {
          tagSplitIdx = ti
          break
        }
        tagLine1 = nextStr
      }
      ctx.fillText(tagLine1, cx + 94, nextY + 42, previewTagMaxW)
      if (tagSplitIdx < tagChars.length) {
        const tagLine2 = tagChars.slice(tagSplitIdx).join('')
        ctx.fillText(tagLine2, cx + 94, nextY + 58, previewTagMaxW)
      }

      const actTxt = selEquipped ? '使用中' : selOwned ? '装备' : `${selSkin.price}币`
      const actBg = selEquipped ? '#CBD5E1' : selOwned ? '#52D938' : '#FF7A1A'
      this.drawPillText(cx + cw - 82, nextY + 24, 60, 28, actTxt, actBg, '#FFFFFF')
      this.addHit('preview_act', cx + cw - 82, nextY + 24, 60, 28, () => {
        if (selEquipped) return
        if (selOwned) {
          this.player.buyOrEquipPet(selSkin.id, selSkin.price)
          healingAudio.playPetSfx(selSkin.id)
          this.showToast(`已装备「${selSkin.name}」`)
        } else {
          this.pendingBuySkin = selSkin
          this.modal = 'buyConfirm'
        }
      })
      nextY += 84

      // 5. Filtered Pet Grid (3x3 = 9 per page for 'all' -> 6 pages; 3x2 = 6 per page for single series)
      const list = this.activeSkinTab === 'all' ? sortPetsByRarity(SKINS_48) : SKINS_48.filter((s) => s.series === this.activeSkinTab)
      const pageSize = this.activeSkinTab === 'all' ? 9 : 6
      const totalPages = Math.max(1, Math.ceil(list.length / pageSize))
      this.skinPage = Math.min(this.skinPage, totalPages - 1)
      const pageItems = list.slice(this.skinPage * pageSize, (this.skinPage + 1) * pageSize)

      const cols = 3
      const rowsCount = this.activeSkinTab === 'all' ? 3 : 2
      const itemW = (cw - 28 - 16) / cols
      const itemH = this.activeSkinTab === 'all' ? 84 : 96
      pageItems.forEach((skin, idx) => {
        const r = Math.floor(idx / cols)
        const c = idx % cols
        const ix = cx + 14 + c * (itemW + 8)
        const iy = nextY + r * (itemH + 5)
        const equipped = this.player.data.equippedPet === skin.id
        const selected = this.selectedShopPetId === skin.id
        const owned = this.player.data.ownedPets.includes(skin.id)
        const rs = RARITY_STYLE[skin.rarity]

        this.roundRect(ix, iy, itemW, itemH, 12)
        ctx.fillStyle = equipped ? '#EEFBE9' : selected ? rs.bg : '#F8FAFC'
        ctx.fill()
        if (equipped || selected) {
          ctx.strokeStyle = equipped ? '#52D938' : rs.border
          ctx.lineWidth = 2
          ctx.stroke()
        }
        // Rarity badge top-left
        this.roundRect(ix + 4, iy + 4, 28, 15, 6)
        ctx.fillStyle = rs.text
        ctx.fill()
        ctx.fillStyle = '#FFFFFF'
        ctx.font = this.fBody(10, 800)
        ctx.textAlign = 'center'
        ctx.fillText(rs.label, ix + 18, iy + 12)

        this.drawPet(
          skin.id,
          ix + itemW / 2,
          iy + (this.activeSkinTab === 'all' ? 28 : 34),
          this.activeSkinTab === 'all' ? 42 : 48,
          false,
          false,
          0,
          0,
          selected ? this.shopPreviewSprite : undefined
        )
        ctx.fillStyle = '#4E342E'
        ctx.font = this.fBody(14, 800)
        ctx.fillText(skin.shortName, ix + itemW / 2, iy + itemH - 25)
        ctx.fillStyle = equipped ? '#2FA618' : '#C24D00'
        ctx.font = this.fBody(14, 800)
        ctx.fillText(equipped ? '使用中' : owned ? '已拥有' : `${skin.price}币`, ix + itemW / 2, iy + itemH - 9)

        this.addHit(`skin_${skin.id}`, ix, iy, itemW, itemH, () => {
          this.selectedShopPetId = skin.id
          this.shopPreviewSprite.playLoop()
          healingAudio.playSfx('click')
        })
      })

      // Pagination bar (6 pages for 'all' 48 pets; single series 6 pets fits on 1 page)
      const pagerY = nextY + rowsCount * (itemH + 5) + 3
      if (totalPages > 1) {
        this.drawPillText(cx + 14, pagerY, 74, 26, '上一页', this.skinPage > 0 ? '#E2E8F0' : '#F8FAFC', '#4E342E', 13.5)
        this.addHit('skin_prev', cx + 14, pagerY, 74, 26, () => {
          if (this.skinPage > 0) this.skinPage--
        })
        ctx.fillStyle = '#795548'
        ctx.font = this.fBody(14, 800)
        ctx.textAlign = 'center'
        ctx.fillText(`${this.skinPage + 1} / ${totalPages}`, W / 2, pagerY + 13)
        this.drawPillText(cx + cw - 88, pagerY, 74, 26, '下一页', this.skinPage < totalPages - 1 ? '#E2E8F0' : '#F8FAFC', '#4E342E', 13.5)
        this.addHit('skin_next', cx + cw - 88, pagerY, 74, 26, () => {
          if (this.skinPage < totalPages - 1) this.skinPage++
        })
      }

      // 6. Bottom: Tight 12px gap below pager/grid (eliminating huge whitespace!)
      const footY = pagerY + (totalPages > 1 ? 34 : 8)
      const canMix = this.player.data.ownedPets.length >= 2
      const mixOn = canMix && this.player.data.mixPets
      const mixH = 48
      this.roundRect(cx + 14, footY, cw - 28, mixH, 14)
      if (mixOn) {
        const gMix = ctx.createLinearGradient(cx + 14, footY, cx + cw - 14, footY)
        gMix.addColorStop(0, '#FF9F43')
        gMix.addColorStop(1, '#2ECC71')
        ctx.fillStyle = gMix
      } else {
        ctx.fillStyle = '#F1F5F9'
      }
      ctx.fill()
      ctx.strokeStyle = mixOn ? '#F59E0B' : '#CBD5E1'
      ctx.lineWidth = 1.5
      ctx.stroke()
      ctx.fillStyle = mixOn ? '#FFFFFF' : '#4E342E'
      ctx.font = this.fBody(15, 800)
      ctx.textAlign = 'left'
      ctx.fillText(canMix ? '百变混搭（每关随机上场）' : '百变混搭（解锁2宠开启）', cx + 26, footY + mixH / 2)
      // Right-side Switch pill
      const swX = cx + cw - 72
      const swY = footY + (mixH - 26) / 2
      this.roundRect(swX, swY, 46, 26, 13)
      ctx.fillStyle = mixOn ? 'rgba(255,255,255,0.4)' : '#CBD5E1'
      ctx.fill()
      ctx.beginPath()
      ctx.arc(mixOn ? swX + 33 : swX + 13, swY + 13, 10, 0, Math.PI * 2)
      ctx.fillStyle = '#FFFFFF'
      ctx.fill()
      this.addHit('toggle_mix_pets', cx + 14, footY, cw - 28, mixH, () => {
        if (!canMix) {
          this.showToast('再解锁 1 只萌宠即可开启百变混搭哦~')
          return
        }
        this.player.data.mixPets = !this.player.data.mixPets
        this.player.save()
        healingAudio.playSfx('click')
      })

      ctx.fillStyle = '#64748B'
      ctx.font = this.fBody(13, 700)
      ctx.textAlign = 'left'
      ctx.fillText('主界面底色', cx + 16, footY + 68)
      const activeThemeIdx = Math.max(
        0,
        BG_THEMES.findIndex((t) => t.id === this.player.data.bgTheme)
      )
      const swatchHits = drawThemeSwatchRow(ctx, cx + 100, footY + 68, activeThemeIdx)
      swatchHits.forEach((sh, idx) => {
        this.addHit(`theme_${idx}`, sh.x, sh.y, sh.w, sh.h, () => {
          healingAudio.playSfx('click')
          this.previewThemeIndex = idx
        })
      })
      if (this.previewThemeIndex !== null) {
        const pvIdx = this.previewThemeIndex
        this.hitRects = []
        const pvHb = drawThemePreviewModal(ctx, {
          canvasW: W,
          canvasH: H,
          previewThemeIndex: pvIdx,
          activeThemeIndex: activeThemeIdx,
          petAvatar: this.assets.getThumb(this.player.data.equippedPet) || null
        })
        this.addHit('theme_prev', pvHb.prevTheme.x, pvHb.prevTheme.y, pvHb.prevTheme.w, pvHb.prevTheme.h, () => {
          healingAudio.playSfx('click')
          this.previewThemeIndex = (pvIdx - 1 + HOME_THEMES.length) % HOME_THEMES.length
        })
        this.addHit('theme_next', pvHb.nextTheme.x, pvHb.nextTheme.y, pvHb.nextTheme.w, pvHb.nextTheme.h, () => {
          healingAudio.playSfx('click')
          this.previewThemeIndex = (pvIdx + 1) % HOME_THEMES.length
        })
        this.addHit('theme_apply', pvHb.apply.x, pvHb.apply.y, pvHb.apply.w, pvHb.apply.h, () => {
          const targetBg = BG_THEMES[pvIdx] || BG_THEMES[0]
          this.player.data.bgTheme = targetBg.id
          this.player.save()
          healingAudio.playSfx('click')
          this.previewThemeIndex = null
          this.showToast(`已切换主题「${HOME_THEMES[pvIdx]?.name || targetBg.name}」`)
        })
        this.addHit('theme_cancel', pvHb.cancel.x, pvHb.cancel.y, pvHb.cancel.w, pvHb.cancel.h, () => {
          healingAudio.playSfx('click')
          this.previewThemeIndex = null
        })
        this.addHit('theme_close', pvHb.close.x, pvHb.close.y, pvHb.close.w, pvHb.close.h, () => {
          healingAudio.playSfx('click')
          this.previewThemeIndex = null
        })
      }
    } else if (this.modal === 'buyConfirm' && this.pendingBuySkin) {
      const sk = this.pendingBuySkin
      ctx.font = '800 18px sans-serif'
      ctx.fillText(`解锁「${sk.name}」`, W / 2, cy + 36)
      this.drawPet(sk.id, W / 2, cy + 116, 108, false, false, 0, 0, this.shopPreviewSprite)
      ctx.font = '700 14px sans-serif'
      ctx.fillStyle = '#475569'
      ctx.fillText(`需要 ${sk.price} 金币 · 当前余额 ${this.player.data.coins} 金币`, W / 2, cy + 194)
      this.drawPillText(cx + 24, cy + 224, cw - 48, 44, `确认解锁 (-${sk.price} 金币)`, '#52D938', '#FFFFFF')
      this.addHit('buy_ok', cx + 24, cy + 224, cw - 48, 44, () => {
        if (this.player.buyOrEquipPet(sk.id, sk.price)) {
          healingAudio.playSfx('coin')
          branchAnalytics.reportFeatureComplete('buy_pet')
          this.pendingBuySkin = null
          this.modal = 'skins'
          this.pendingArrival = {
            petId: sk.id,
            petName: sk.name,
            rarity: sk.rarity,
            quote: pickVictoryPetQuote(sk.id),
            refundedCoins: 0,
            suggestMixMode: true
          }
        } else {
          this.showToast('金币不足，通关可赚取金币哦~')
        }
      })
      this.drawPillText(cx + 24, cy + 276, cw - 48, 36, '再想想', '#F1F5F9', '#64748B')
      this.addHit('buy_cancel', cx + 24, cy + 276, cw - 48, 36, () => {
        this.pendingBuySkin = null
        this.modal = 'skins'
      })
    } else if (this.modal === 'settings') {
      ctx.font = '800 18px sans-serif'
      ctx.fillText('游戏设置', W / 2, cy + 32)
      // Hidden 7-tap developer debug menu trigger on title (invisible to normal players)
      this.addHit('dev_secret_tap', W / 2 - 70, cy + 12, 140, 36, () => {
        if (this.devTapDetector.onTap()) {
          this.modal = 'devMenu'
          this.showToast('已进入内部调试面板')
        }
      })
      const rows: { label: string; on: boolean; toggle: () => void }[] = [
        {
          label: '背景音乐',
          on: this.player.data.bgmOn,
          toggle: () => {
            this.player.data.bgmOn = !this.player.data.bgmOn
            this.player.save()
            healingAudio.setBgmEnabled(this.player.data.bgmOn)
          }
        },
        {
          label: '游戏音效',
          on: this.player.data.sfxOn,
          toggle: () => {
            this.player.data.sfxOn = !this.player.data.sfxOn
            this.player.save()
            healingAudio.setSfxEnabled(this.player.data.sfxOn)
          }
        },
        {
          label: '震动反馈',
          on: this.player.data.vibrateOn,
          toggle: () => {
            this.player.data.vibrateOn = !this.player.data.vibrateOn
            setVibrationEnabled(this.player.data.vibrateOn)
            this.player.save()
          }
        },
        {
          label: '色盲纹路模式',
          on: this.player.data.colorblind,
          toggle: () => {
            this.player.data.colorblind = !this.player.data.colorblind
            this.player.save()
          }
        }
      ]
      rows.forEach((row, i) => {
        const ry = cy + 62 + i * 50
        this.roundRect(cx + 20, ry, cw - 40, 42, 12)
        ctx.fillStyle = '#F8FAFC'
        ctx.fill()
        ctx.fillStyle = '#1E293B'
        ctx.font = this.fBody(14.5, 700)
        ctx.textAlign = 'left'
        ctx.fillText(row.label, cx + 34, ry + 21)
        this.drawPillText(cx + cw - 92, ry + 7, 60, 28, row.on ? '开' : '关', row.on ? '#52D938' : '#CBD5E1', '#FFFFFF', 14)
        this.addHit(`set_${i}`, cx + 20, ry, cw - 40, 42, row.toggle)
      })
      // 特效风格循环切换行（🌈 彩虹冲击波 / 🍬 果冻大爆破 / ⚡ 雷霆闪电链）
      const fxRowY = cy + 62 + rows.length * 50
      this.roundRect(cx + 20, fxRowY, cw - 40, 44, 12)
      ctx.fillStyle = '#F8FAFC'
      ctx.fill()
      ctx.fillStyle = '#1E293B'
      ctx.font = this.fBody(14.5, 700)
      ctx.textAlign = 'left'
      ctx.fillText('特效风格', cx + 34, fxRowY + 22)
      this.drawPillText(cx + cw - 156, fxRowY + 7, 126, 30, JUICE_FX_LABELS[this.juiceFx.mode], '#7C3AED', '#FFFFFF', 12.5)
      this.addHit('set_fx_mode', cx + 20, fxRowY, cw - 40, 44, () => {
        const order: JuiceFxMode[] = ['rainbow', 'candy']
        const next = order[(order.indexOf(this.juiceFx.mode) + 1) % order.length]
        this.juiceFx.setMode(next)
        setJuiceFxMode(next)
        healingAudio.playSfx('click')
        this.showToast(`特效已切换为：${JUICE_FX_LABELS[next]}`)
      })
      this.drawPillText(cx + 24, fxRowY + 56, cw - 48, 42, '玩法教学（重温 4 步互动教学）', '#E0F2FE', '#0284C7', 14.5)
      this.addHit('set_tutorial', cx + 24, fxRowY + 56, cw - 48, 42, () => this.startOnboardingBoard(true))
    } else if (this.modal === 'checkin') {
      const { state: ciState, canClaimToday, nextReward } = getCheckInLoopStatus()
      ctx.font = this.fDisp(20, 900)
      ctx.fillStyle = '#4E342E'
      ctx.fillText('7 日循环签到', W / 2, cy + 32)
      ctx.font = this.fBody(12.5, 700)
      ctx.fillStyle = '#795548'
      ctx.fillText(`第 ${ciState.cycle} 轮（已签 ${ciState.claimedDaysInCycle}/7 天） · 满签领 1150币+3思路+3查找`, W / 2, cy + 58)

      const canClaim = canClaimToday
      const nextDay = nextReward ? nextReward.day : Math.min(7, ciState.claimedDaysInCycle + 1)
      const doneDays = ciState.claimedDaysInCycle

      CHECKIN_7DAY_REWARDS_V2.forEach((item, idx) => {
        const isDay7 = item.day === 7
        const col = idx % 3
        const row = Math.floor(idx / 3)
        const boxW = isDay7 ? cw - 36 : (cw - 36 - 12) / 3
        const boxH = isDay7 ? 64 : 74
        const bx = isDay7 ? cx + 18 : cx + 18 + col * (boxW + 6)
        const by = cy + 82 + row * 82
        const claimed = idx < doneDays
        const isToday = canClaim && item.day === nextDay

        this.roundRect(bx, by, boxW, boxH, 12)
        ctx.fillStyle = claimed ? '#EEFBE9' : isToday ? '#FEF9E7' : '#F8FAFC'
        ctx.fill()
        if (isToday) {
          ctx.strokeStyle = '#F59E0B'
          ctx.lineWidth = 2.5
          ctx.stroke()
        }
        ctx.fillStyle = '#4E342E'
        ctx.font = this.fBody(13, 800)
        ctx.textAlign = 'center'
        ctx.fillText(`第 ${item.day} 天`, bx + boxW / 2, by + 18)
        ctx.fillStyle = claimed ? '#2FA618' : '#C24D00'
        if (claimed) {
          ctx.font = this.fBody(13, 800)
          ctx.fillText('已领取', bx + boxW / 2, by + 46)
        } else {
          const propParts: string[] = []
          if (item.logicHints > 0) propParts.push(`+${item.logicHints}思路`)
          if (item.findCats > 0) propParts.push(`+${item.findCats}查找`)
          if (propParts.length === 0) {
            ctx.font = this.fBody(13, 800)
            ctx.fillText(`${item.coins}币`, bx + boxW / 2, by + 46)
          } else {
            ctx.font = this.fBody(12, 800)
            ctx.fillText(`${item.coins}币`, bx + boxW / 2, by + 38)
            ctx.font = this.fBody(11, 800)
            ctx.fillText(propParts.join(''), bx + boxW / 2, by + 55)
          }
        }
      })

      this.drawPillText(
        cx + 24,
        cy + ch - 62,
        cw - 48,
        46,
        canClaim ? `领取第 ${nextDay} 天奖励` : '今日已签到，明天再来~',
        canClaim ? '#52D938' : '#CBD5E1',
        '#FFFFFF',
        17
      )
      this.addHit('checkin_claim', cx + 24, cy + ch - 62, cw - 48, 46, () => {
        if (!canClaim) return
        const res = this.player.doDailyCheckin()
        if (res.claimed) {
          branchAnalytics.reportFeatureComplete('checkin')
          this.spawnFlyCoins(W / 2, cy + ch - 80, 12)
          this.showToast(res.overflowToast || `签到成功！获得 ${res.label}`, '', 3400)
        }
      })
    } else if (this.modal === 'dailyTimeout') {
      const adOk = isRewardedAdAvailable()
      ctx.font = this.fBody(20, 800)
      ctx.fillStyle = '#4E342E'
      ctx.fillText('时间到啦', W / 2, cy + 48)
      ctx.font = this.fBody(13.5, 600)
      ctx.fillStyle = '#5D4037'
      ctx.fillText('本次挑战不扣体力，看视频可保留进度继续！', W / 2, cy + 84)
      if (adOk) {
        this.drawPillText(cx + 24, cy + 114, cw - 48, 46, '看视频 +30 秒继续', '#FF7A1A', '#FFFFFF', 16.5)
        this.addHit('daily_timeout_ad', cx + 24, cy + 114, cw - 48, 46, () => {
          this.runRewardedAd('revive', () => {
            this.dailyTimeLimitSec += DAILY_CHALLENGE_CONFIG.AD_EXTEND_SEC
            this.modal = ''
            this.showToast('已延长 30 秒，继续冲关！')
          })
        })
      }
      const rY = adOk ? cy + 172 : cy + 128
      this.drawPillText(cx + 24, rY, cw - 48, 44, '重新挑战', '#52D938', '#FFFFFF', 16)
      this.addHit('daily_timeout_retry', cx + 24, rY, cw - 48, 44, () => {
        this.startLevel(1, true, true)
      })
      this.drawPillText(cx + 24, rY + 54, cw - 48, 42, '回主页', '#F1F5F9', '#5D4037', 15)
      this.addHit('daily_timeout_home', cx + 24, rY + 54, cw - 48, 42, () => {
        victoryBoardWave.reset()
        this.scene = 'home'
        this.modal = ''
        healingAudio.playBgm('home')
      })
    } else if (this.modal === 'dailyDone') {
      const st = getDailyChallengeState()
      const lb = buildDailyLeaderboardView(st.clearSeconds || 32, st.clearTimestamp || Date.now(), getTodayDateKey(), this.now)
      const petAlias: Record<string, string> = {
        orange_cat: 'cat',
        british_shorthair: 'british_blue',
        garfield: 'scottish_fold',
        black_cat: 'cow_cat'
      }
      const resolvePetImg = (pid: string): HTMLImageElement | null => {
        const mapped = pid === 'orange_cat' ? this.player.data.equippedPet : (petAlias[pid] || pid)
        return (this.assets.getThumb(mapped) as HTMLImageElement | null) || null
      }
      ctx.font = this.fDisp(20, 900)
      ctx.fillStyle = '#3E2723'
      ctx.fillText('今日已挑战 · 全服战绩', W / 2, cy + 36)
      ctx.font = this.fBody(13, 700)
      ctx.fillStyle = '#B45309'
      ctx.fillText(
        `用时 ${st.clearSeconds || 32} 秒 · 当前第 #${lb.playerRank} 名 · 累计 ${st.totalClearedDays} 天`,
        W / 2,
        cy + 64
      )
      drawDailyLeaderboardCard(
        ctx,
        { x: cx + 16, y: cy + 84, w: cw - 32, h: 256 },
        lb.rows,
        resolvePetImg
      )
      const shareY = cy + 356
      this.drawPillText(cx + 24, shareY, cw - 48, 46, '炫耀战绩', '#3B82F6', '#FFFFFF', 16)
      this.addHit('daily_done_share', cx + 24, shareY, cw - 48, 46, () => {
        const s = st.clearSeconds || 32
        const tStr = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
        shareVictoryToFriend(this.level?.id || 1, st.totalClearedDays || 1, tStr)
        if (!this.p.isWechat) {
          this.showToast('今日全服战绩已复制，快去炫耀吧！', '', 2800)
        }
      })
      this.drawPillText(cx + 24, shareY + 56, cw - 48, 40, '关闭', '#F1F5F9', '#5D4037', 14.5)
      this.addHit('daily_done_close', cx + 24, shareY + 56, cw - 48, 40, () => {
        this.modal = ''
      })
    } else if (this.modal === 'win' && this.isDaily) {
      const st = getDailyChallengeState()
      const clearSec = st.clearSeconds || Math.max(1, Math.floor(this.elapsedMs / 1000))
      const lb = buildDailyLeaderboardView(clearSec, st.clearTimestamp || Date.now(), getTodayDateKey(), this.now)
      const petAlias: Record<string, string> = {
        orange_cat: 'cat',
        british_shorthair: 'british_blue',
        garfield: 'scottish_fold',
        black_cat: 'cow_cat'
      }
      const resolvePetImg = (pid: string): HTMLImageElement | null => {
        const mapped = pid === 'orange_cat' ? this.player.data.equippedPet : (petAlias[pid] || pid)
        return (this.assets.getThumb(mapped) as HTMLImageElement | null) || null
      }
      drawVectorSpark(ctx, 'crown', W / 2, cy + 12, 22, 0, 1)
      const ribW = 216
      const ribX = W / 2 - ribW / 2
      const ribY = cy + 22
      this.roundRect(ribX, ribY, ribW, 34, 17)
      const gRib = ctx.createLinearGradient(ribX, ribY, ribX + ribW, ribY)
      gRib.addColorStop(0, '#7C3AED')
      gRib.addColorStop(0.5, '#A855F7')
      gRib.addColorStop(1, '#7C3AED')
      ctx.fillStyle = gRib
      ctx.fill()
      ctx.font = this.fDisp(19, 900)
      ctx.fillStyle = '#FFFFFF'
      ctx.fillText('每日挑战通关！', W / 2, ribY + 17)

      ctx.font = this.fBody(13.5, 800)
      ctx.fillStyle = '#B45309'
      ctx.fillText(
        `基础奖励 +${DAILY_CHALLENGE_CONFIG.BASE_REWARD_COINS} 金币 · 用时 ${clearSec} 秒 · 累计 ${st.totalClearedDays} 天`,
        W / 2,
        cy + 74
      )
      drawDailyLeaderboardCard(
        ctx,
        { x: cx + 16, y: cy + 92, w: cw - 32, h: 248 },
        lb.rows,
        resolvePetImg
      )

      let dBtnY = cy + 354
      if (isRewardedAdAvailable()) {
        const heroW = cw - 36
        const heroH = 50
        this.drawPillText(
          cx + 18,
          dBtnY,
          heroW,
          heroH,
          this.claimed10x
            ? '已领双倍奖励 (+300金币)'
            : DAILY_SETTLEMENT_DOUBLE_BTN_TEXT,
          this.claimed10x ? '#CBD5E1' : '#FF8A2B',
          '#FFFFFF',
          16
        )
        this.addHit('daily_win_2x', cx + 18, dBtnY, heroW, heroH, () => {
          if (this.claimed10x) return
          this.runRewardedAd('victory_10x', () => {
            this.claimed10x = true
            this.player.addCoins(DAILY_CHALLENGE_CONFIG.BASE_REWARD_COINS)
            this.spawnFlyCoins(W / 2, dBtnY + 20, 10)
            this.showToast(`双倍奖励 +${DAILY_CHALLENGE_CONFIG.DOUBLE_REWARD_COINS} 金币已到账！`, '', 3000)
          })
        })
        dBtnY += 62
      }

      const rowW = cw - 36
      const halfW = Math.floor((rowW - 10) / 2)
      this.drawPillText(cx + 18, dBtnY, halfW, 46, '炫耀战绩', '#3B82F6', '#FFFFFF', 15.5)
      this.addHit('daily_win_share', cx + 18, dBtnY, halfW, 46, () => {
        const tStr = `${String(Math.floor(clearSec / 60)).padStart(2, '0')}:${String(clearSec % 60).padStart(2, '0')}`
        shareVictoryToFriend(this.level?.id || 1, st.totalClearedDays || 1, tStr)
        if (!this.p.isWechat) {
          this.showToast('战绩文案已复制，快去炫耀给好友吧！', '', 2800)
        }
      })
      this.drawPillText(cx + 18 + halfW + 10, dBtnY, halfW, 46, '回主页', '#F1F5F9', '#5D4037', 15.5)
      this.addHit('daily_win_home', cx + 18 + halfW + 10, dBtnY, halfW, 46, () => {
        victoryBoardWave.reset()
        this.scene = 'home'
        this.modal = ''
        healingAudio.playBgm('home')
      })
    } else if (this.modal === 'win') {
      // 1. Slow rotating soft golden sunbeams behind hero pet (122x122 with clean breathing gap below speech bubble)
      const petCy = cy + 148
      ctx.save()
      ctx.translate(W / 2, petCy)
      ctx.rotate(this.now / 2600)
      for (let i = 0; i < 12; i++) {
        ctx.rotate(Math.PI / 6)
        ctx.fillStyle = 'rgba(255, 224, 46, 0.22)'
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(-11, -74)
        ctx.lineTo(11, -74)
        ctx.closePath()
        ctx.fill()
      }
      ctx.restore()

      // Vector crown icon above ribbon (zero-emoji)
      drawVectorSpark(ctx, 'crown', W / 2, cy + 12, 24, 0, 1)
      // Red-gold ribbon banner
      const ribW = 200
      const ribX = W / 2 - ribW / 2
      const ribY = cy + 24
      this.roundRect(ribX, ribY, ribW, 36, 18)
      const gRib = ctx.createLinearGradient(ribX, ribY, ribX + ribW, ribY)
      gRib.addColorStop(0, '#EF4444')
      gRib.addColorStop(0.5, '#F59E0B')
      gRib.addColorStop(1, '#EF4444')
      ctx.fillStyle = gRib
      ctx.fill()
      ctx.strokeStyle = '#FEF08A'
      ctx.lineWidth = 2.5
      ctx.stroke()
      ctx.font = this.fDisp(21, 900)
      ctx.fillStyle = '#FFFFFF'
      ctx.fillText('获得胜利', W / 2, ribY + 18)

      // 2. Central hero pet (122x122) with rarity 60FPS dynamic victory celebration
      const winPetId = this.player.data.equippedPet
      const winPetRarity = (SKINS_BY_ID[winPetId]?.rarity || 'R') as PetRarity
      this.victoryPetAnim.renderPortrait(
        ctx,
        this.assets.getPet3Frames(winPetId),
        winPetRarity,
        W / 2,
        petCy,
        122,
        this.now,
        'victory'
      )
      this.addHit('win_pet_poke', W / 2 - 61, petCy - 61, 122, 122, () => {
        this.victoryPetAnim.triggerPoke(W / 2, petCy, winPetRarity)
        if (!healingAudio.playOrganicSfx('poke_pet')) {
          healingAudio.playSfx('click')
        }
        this.victoryQuote = pickNextVictoryQuote(winPetId, this.victoryQuote)
        this.victoryOpenTs = this.now
      })
      if (this.victoryQuote) {
        const qPop = Math.min(1, Math.max(0, (this.now - this.victoryOpenTs) / 360))
        drawVictoryPetSpeechBubble(ctx, W / 2, petCy - 56, this.victoryQuote, qPop, ribY + 36 + 6)
      }

      // 3. Title + Transparent Stats Row (vector 1~3 stars + elapsed time + score + stamina refund)
      ctx.font = this.fDisp(22, 900)
      ctx.fillStyle = '#3E2723'
      ctx.textAlign = 'center'
      ctx.fillText(`第 ${this.level?.id} 关 通关！`, W / 2, cy + 216)

      const sum = this.lastWinSummary
      const secVal = sum ? sum.elapsedSec : Math.floor(this.elapsedMs / 1000)
      const timeLabel = `${String(Math.floor(secVal / 60)).padStart(2, '0')}:${String(secVal % 60).padStart(2, '0')}`
      const starsCount = sum ? sum.stars : 3
      const scoreVal = sum ? sum.score : 1000

      const statX = cx + 18
      const statY = cy + 232
      const statW = cw - 36
      const statH = 28
      this.roundRect(statX, statY, statW, statH, 14)
      ctx.fillStyle = '#F0FDF4'
      ctx.fill()
      ctx.strokeStyle = '#BBF7D0'
      ctx.lineWidth = 1.2
      ctx.stroke()

      // Left: 3 crisp vector stars (zero Emoji)
      const drawTinyStar = (sx: number, sy: number, rOut: number, filled: boolean) => {
        ctx.save()
        ctx.beginPath()
        for (let k = 0; k < 10; k++) {
          const ang = -Math.PI / 2 + (k * Math.PI) / 5
          const rr = k % 2 === 0 ? rOut : rOut * 0.46
          const px = sx + Math.cos(ang) * rr
          const py = sy + Math.sin(ang) * rr
          if (k === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        ctx.closePath()
        ctx.fillStyle = filled ? '#F59E0B' : '#CBD5E1'
        ctx.fill()
        ctx.restore()
      }
      const starStartX = statX + 18
      const starMidY = statY + statH / 2
      for (let st = 0; st < 3; st++) {
        drawTinyStar(starStartX + st * 15, starMidY, 6.5, st < starsCount)
      }
      ctx.font = this.fBody(12, 800)
      ctx.fillStyle = '#166534'
      ctx.textAlign = 'left'
      ctx.fillText(`用时 ${timeLabel} · ${scoreVal}分`, statX + 60, starMidY)
      ctx.textAlign = 'right'
      ctx.fillStyle = '#15803D'
      ctx.fillText('返体力 +2', statX + statW - 12, starMidY)
      ctx.textAlign = 'center'

      // 4. Compact streak bar
      const curStreak = this.player.data.winStreak
      const bestStreak = Math.max(curStreak, this.player.data.bestStreak || 0)
      this.drawPillText(cx + 20, cy + 266, cw - 40, 26, `   连胜 ${curStreak}  ｜  最高 ${bestStreak}`, '#FEF3C7', '#B45309', 13)
      drawUiIcon(ctx, 'streak', W / 2 - 60, cy + 279, 16)

      // 4b. Transparent Coin Reward Breakdown Card (shows exact credited coins & itemized sources)
      const bkX = cx + 20
      const bkY = cy + 298
      const bkW = cw - 40
      const bkH = 44
      this.roundRect(bkX, bkY, bkW, bkH, 12)
      ctx.fillStyle = '#FFFBEB'
      ctx.fill()
      ctx.strokeStyle = '#FDE68A'
      ctx.lineWidth = 1.4
      ctx.stroke()

      const creditedTotal = (sum?.totalCoins ?? 5) + (sum?.extraAdCoins ?? 0)
      const parts: string[] = [`基础 +${sum?.baseCoins ?? 5}`]
      if (sum && sum.firstWinCoins > 0) parts.push(`首胜 +${sum.firstWinCoins}`)
      if (sum && sum.chestCoins > 0) parts.push(`宝箱 +${sum.chestCoins}`)
      if (sum && sum.streakCoins > 0) parts.push(`3连胜 +${sum.streakCoins}`)
      if (sum && sum.extraAdCoins > 0) parts.push(`视频 +${sum.extraAdCoins}`)
      const detailLine =
        parts.length === 1 && isRewardedAdAvailable()
          ? '基础通关 +5（看下方视频可额外领 10 倍）'
          : parts.join(' · ')

      drawUiIcon(ctx, 'coin', bkX + 18, bkY + 14, 15)
      ctx.font = this.fBody(12.5, 800)
      ctx.fillStyle = '#78350F'
      ctx.textAlign = 'left'
      ctx.fillText('本关已到账金币', bkX + 30, bkY + 14)
      ctx.font = this.fDisp(14, 900)
      ctx.fillStyle = '#D97706'
      ctx.textAlign = 'right'
      ctx.fillText(`+${creditedTotal} 金币`, bkX + bkW - 12, bkY + 14)

      ctx.font = this.fBody(11, 700)
      ctx.fillStyle = '#92400E'
      ctx.textAlign = 'left'
      ctx.fillText(detailLine, bkX + 12, bkY + 33, bkW - 24)
      ctx.textAlign = 'center'

      // 5. Next Pet Milestone Bar (Lv < 100) OR Standalone Treasure Chest Card
      const chCardX = cx + 20
      const chCardY = cy + 348
      const chCardW = cw - 40
      const chCardH = 52
      const nextMilestone = getNextPetMilestone(
        this.player.data.clearedCount,
        this.player.data.claimedMilestones || []
      )
      if (nextMilestone) {
        drawVictoryMilestoneBar(
          ctx,
          chCardX,
          chCardY,
          chCardW,
          chCardH,
          this.player.data.clearedCount,
          nextMilestone,
          this.assets.getThumb(nextMilestone.petId) || null
        )
      } else {
        const chestProg = this.player.data.chestProgress
        const remainChest = Math.max(0, 5 - chestProg)
        const nextChestLv = Math.ceil(((this.level?.id || 1) + remainChest) / 5) * 5
        const nextChestReward = getChestRewardForLevel(nextChestLv)
        this.roundRect(chCardX, chCardY, chCardW, chCardH, 14)
        ctx.fillStyle = '#FFFBF2'
        ctx.fill()
        ctx.strokeStyle = '#FDE68A'
        ctx.lineWidth = 1.5
        ctx.stroke()

        // Row 1: left 3D chest icon + "宝箱 X/5", right "再过 Y 关领 ..."
        drawUiIcon(ctx, 'chest', chCardX + 22, chCardY + 18, 18)
        ctx.font = this.fBody(13, 800)
        ctx.fillStyle = '#5D4037'
        ctx.textAlign = 'left'
        ctx.fillText(`宝箱 ${chestProg}/5`, chCardX + 34, chCardY + 18)
        ctx.font = this.fBody(12, 700)
        ctx.fillStyle = '#B45309'
        ctx.textAlign = 'right'
        ctx.fillText(
          remainChest === 0 ? '5关宝箱已开启！' : `再过 ${remainChest} 关领 ${nextChestReward.label}`,
          chCardX + chCardW - 14,
          chCardY + 18
        )
        ctx.textAlign = 'center'

        // Row 2: 10px rounded orange-gold progress bar
        const mpX = chCardX + 14
        const mpY = chCardY + 32
        const mpW = chCardW - 28
        this.roundRect(mpX, mpY, mpW, 10, 5)
        ctx.fillStyle = '#E2E8F0'
        ctx.fill()
        const fillW = Math.max(10, (mpW * Math.min(5, chestProg)) / 5)
        this.roundRect(mpX, mpY, fillW, 10, 5)
        const gBar = ctx.createLinearGradient(mpX, mpY, mpX + fillW, mpY)
        gBar.addColorStop(0, '#F59E0B')
        gBar.addColorStop(1, '#FB923C')
        ctx.fillStyle = gBar
        ctx.fill()
      }

      // 6. Optional daily first-win bonus banner (only when ad available)
      let btnY = cy + 408
      if (this.lastFirstWinToday && !this.claimedFirstWinAd && isRewardedAdAvailable()) {
        this.drawPillText(cx + 20, btnY, cw - 40, 36, '今日首胜已领 +60 · 看视频再领 +60', '#FEF3C7', '#B45309', 13.5)
        this.addHit('win_first_ad', cx + 20, btnY, cw - 40, 36, () => {
          this.runRewardedAd('first_win_double', () => {
            this.claimedFirstWinAd = true
            this.player.addCoins(DAILY_FIRST_WIN_COINS)
            if (this.lastWinSummary) this.lastWinSummary.extraAdCoins += DAILY_FIRST_WIN_COINS
            this.spawnFlyCoins(W / 2, btnY + 18, 8)
            this.showToast(`今日首胜翻倍 +${DAILY_FIRST_WIN_COINS} 金币已到账！`, '', 3000)
          })
        })
        btnY += 44
      }

      // 7. Primary/Secondary bottom buttons: Left "回主页" (36% width, light gray) + Right "下一关" (62% width, 3D green)
      const rowW = cw - 40
      const homeW = Math.round(rowW * 0.36)
      const btnGap = Math.max(8, Math.round(rowW * 0.02))
      const nextW = rowW - homeW - btnGap
      // Left: .victory-btn-home (36%)
      this.roundRect(cx + 20, btnY + 4, homeW, 48, 24)
      ctx.fillStyle = '#CBD5E1'
      ctx.fill()
      this.roundRect(cx + 20, btnY, homeW, 48, 24)
      ctx.fillStyle = '#F1F5F9'
      ctx.fill()
      ctx.strokeStyle = '#D8E2EC'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.fillStyle = '#5D4037'
      ctx.font = this.fBody(15, 800)
      ctx.textAlign = 'center'
      ctx.fillText('回主页', cx + 20 + homeW / 2, btnY + 24)
      this.addHit('win_home', cx + 20, btnY, homeW, 52, () => {
        victoryBoardWave.reset()
        this.scene = 'home'
        this.modal = ''
        healingAudio.playBgm('home')
      })

      // Right: .victory-btn-next (62%)
      const nextX = cx + 20 + homeW + btnGap
      this.roundRect(nextX, btnY + 4, nextW, 48, 24)
      ctx.fillStyle = '#219444'
      ctx.fill()
      this.roundRect(nextX, btnY, nextW, 48, 24)
      const gNext = ctx.createLinearGradient(0, btnY, 0, btnY + 48)
      gNext.addColorStop(0, '#5AD87E')
      gNext.addColorStop(1, '#34BE5D')
      ctx.fillStyle = gNext
      ctx.fill()
      ctx.strokeStyle = '#E9FFF0'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.fillStyle = '#FFFFFF'
      ctx.font = this.fBody(17, 900)
      ctx.fillText(this.isDaily ? '再来一局' : '下一关', nextX + nextW / 2, btnY + 24)
      this.addHit('win_next', nextX, btnY, nextW, 52, () => {
        this.spawnFlyCoins(W / 2, btnY + 20, 6)
        if (this.isDaily) {
          this.startLevel(1, true, true)
        } else {
          this.startLevel(this.player.data.currentLevel, false)
        }
      })

      // 8. Bottom full-width Hero Button: "10 倍奖励" (HIDDEN in WeChat review build when REWARDED_AD_UNIT_ID is empty)
      if (isRewardedAdAvailable()) {
        const heroY = btnY + 58
        const heroW = cw - 40
        const heroH = 52
        const heroPulse = this.claimed10x ? 1 : 1 + 0.018 * ((Math.sin(this.now / 350) + 1) / 2)
        ctx.save()
        ctx.translate(W / 2, heroY + heroH / 2)
        ctx.scale(heroPulse, heroPulse)
        this.roundRect(-heroW / 2, -heroH / 2 + 6, heroW, heroH, 28)
        ctx.fillStyle = this.claimed10x ? '#94A3B8' : '#C84B0E'
        ctx.fill()
        this.roundRect(-heroW / 2, -heroH / 2, heroW, heroH, 28)
        if (this.claimed10x) {
          ctx.fillStyle = '#CBD5E1'
        } else {
          const gHero = ctx.createLinearGradient(0, -heroH / 2, 0, heroH / 2)
          gHero.addColorStop(0, '#FFB74D')
          gHero.addColorStop(0.52, '#FF8A2B')
          gHero.addColorStop(1, '#F56B1D')
          ctx.fillStyle = gHero
        }
        ctx.fill()
        ctx.strokeStyle = '#FFF8E7'
        ctx.lineWidth = 3
        ctx.stroke()
        ctx.fillStyle = '#FFFFFF'
        ctx.font = this.fDisp(16.5, 900)
        ctx.textAlign = 'center'
        ctx.fillText(this.claimed10x ? '已额外领取 +50 金币' : '看视频领 10 倍奖励（额外 +50）', 0, 1)
        ctx.restore()
        this.addHit('win_10x', cx + 20, heroY, heroW, heroH + 6, () => {
          if (this.claimed10x) return
          // Do NOT close victory modal before ad finishes; onCancel/onFail keeps modal open
          this.runRewardedAd('victory_10x', () => {
            this.claimed10x = true
            this.player.addCoins(50)
            if (this.lastWinSummary) this.lastWinSummary.extraAdCoins += 50
            this.spawnFlyCoins(W / 2, heroY + 18, 10)
            this.showToast('10 倍奖励 +50 金币已到账！', '', 2800)
            setTimeout(() => {
              if (this.pendingArrival) {
                this.autoNextAfterArrival = true
                return
              }
              if (this.modal === 'win' && this.scene === 'game') {
                if (this.isDaily) {
                  this.startLevel(1, true, true)
                } else {
                  this.startLevel(this.player.data.currentLevel, false)
                }
              }
            }, 350)
          })
        })
      }
    } else if (this.modal === 'revive') {
      const adOk = isRewardedAdAvailable()
      ctx.font = this.fBody(20, 800)
      ctx.fillStyle = '#4E342E'
      ctx.fillText('红心用完啦', W / 2, cy + 48)
      ctx.font = this.fBody(14, 600)
      ctx.fillStyle = '#5D4037'
      const isEarlyLv = !this.isDaily && !!this.level && this.level.id >= 1 && this.level.id <= 5
      ctx.fillText(
        adOk
          ? isEarlyLv
            ? '前 5 关可免费重玩，也可看视频满血续玩~'
            : '看视频满血复活保留进度，不会断连胜！'
          : '免费重玩本关或返回主页休息一下吧~',
        W / 2,
        cy + 84
      )
      if (adOk) {
        this.drawPillText(cx + 24, cy + 116, cw - 48, 46, '看视频满血复活', '#FF7A1A', '#FFFFFF', 17)
        this.addHit('revive_ad', cx + 24, cy + 116, cw - 48, 46, () => {
          this.runRewardedAd('revive', () => {
            this.engine?.revive()
            this.didReviveInRun = true
            this.persistRunIfMain()
            this.modal = ''
            this.showToast('已满血复活，继续冲关！')
          })
        })
      }
      const rY = adOk ? cy + 174 : cy + 132
      this.drawPillText(cx + 24, rY, cw - 48, 44, '重玩本关（免体力）', '#52D938', '#FFFFFF', 16)
      this.addHit('revive_restart', cx + 24, rY, cw - 48, 44, () => {
        this.player.data.winStreak = 0
        this.player.save()
        if (this.level) this.startLevel(this.level.id, this.isDaily, true, true)
      })
      this.drawPillText(cx + 24, rY + 56, cw - 48, 42, '回主页', '#F1F5F9', '#5D4037', 15)
      this.addHit('revive_home', cx + 24, rY + 56, cw - 48, 42, () => {
        this.player.data.winStreak = 0
        this.player.data.chargedLevelId = null
        this.player.saveRunProgress(null)
        this.scene = 'home'
        this.modal = ''
        healingAudio.playBgm('home')
      })
    } else if (this.modal === 'energy') {
      const st = syncAndGetStamina()
      this.player.data.stamina = st.current
      const isFull = st.current >= MAX_STAMINA
      const adOk = isRewardedAdAvailable()
      ctx.font = this.fBody(20, 800)
      ctx.fillStyle = '#4E342E'
      ctx.fillText('补充体力', W / 2, cy + 44)
      ctx.font = this.fBody(13.5, 600)
      ctx.fillStyle = '#5D4037'
      ctx.fillText(`当前 ${st.current}/${MAX_STAMINA} · 每5分钟恢复2点 · 通关全额退体力`, W / 2, cy + 84)

      const finishRefill = (msg: string) => {
        const targetLv = this.pendingNextLevel
        this.pendingNextLevel = null
        this.modal = ''
        this.showToast(msg)
        if (targetLv !== null) {
          this.startLevel(targetLv, false)
        }
      }

      if (adOk) {
        this.drawPillText(
          cx + 24,
          cy + 124,
          cw - 48,
          46,
          isFull ? `体力已满（${MAX_STAMINA}/${MAX_STAMINA}）` : `看视频免费领 +${AD_REFILL_AMOUNT} 体力`,
          isFull ? '#CBD5E1' : '#FF7A1A',
          '#FFFFFF',
          16.5
        )
        this.addHit('energy_ad', cx + 24, cy + 124, cw - 48, 46, () => {
          if (isFull) return
          this.runRewardedAd('energy', () => {
            this.player.data.stamina = addStaminaOverhaul(AD_REFILL_AMOUNT)
            this.player.save()
            finishRefill(`已补充 +${AD_REFILL_AMOUNT} 体力！`)
          })
        })
      } else {
        const canFree = !isFull && st.freeRefillLeft > 0
        this.drawPillText(
          cx + 24,
          cy + 124,
          cw - 48,
          46,
          isFull
            ? `体力已满（${MAX_STAMINA}/${MAX_STAMINA}）`
            : `每日免费领 +${DAILY_FREE_REFILL_AMOUNT} 体力（剩 ${st.freeRefillLeft}/${DAILY_FREE_REFILL_LIMIT} 次）`,
          canFree ? '#52D938' : '#CBD5E1',
          '#FFFFFF',
          15
        )
        this.addHit('energy_free', cx + 24, cy + 124, cw - 48, 46, () => {
          if (!canFree) {
            this.showToast(isFull ? '体力已满，无需补充~' : '今日免费领取次数已用完，可用金币兑换哦~')
            return
          }
          const res = claimDailyFreeStamina()
          if (res.ok) {
            this.player.data.stamina = res.current
            this.player.save()
            finishRefill(`免费领取 +${DAILY_FREE_REFILL_AMOUNT} 体力成功！`)
          }
        })
      }

      const canCoin = !isFull && this.player.data.coins >= COIN_REFILL_COST
      this.drawPillText(
        cx + 24,
        cy + 186,
        cw - 48,
        46,
        `${COIN_REFILL_COST} 金币兑换 +${COIN_REFILL_AMOUNT} 体力`,
        canCoin ? '#F59E0B' : '#CBD5E1',
        '#FFFFFF',
        16
      )
      this.addHit('energy_coin', cx + 24, cy + 186, cw - 48, 46, () => {
        if (isFull) {
          this.showToast('体力已满，无需补充~')
          return
        }
        if (this.player.data.coins < COIN_REFILL_COST) {
          this.showToast(`金币不足（需要 ${COIN_REFILL_COST} 金币）`)
          return
        }
        this.player.addCoins(-COIN_REFILL_COST)
        this.player.data.stamina = addStaminaOverhaul(COIN_REFILL_AMOUNT)
        this.player.save()
        finishRefill(`已兑换 +${COIN_REFILL_AMOUNT} 体力！`)
      })
    } else if (this.modal === 'pause') {
      ctx.font = this.fBody(20, 800)
      ctx.fillStyle = '#4E342E'
      ctx.fillText('设置与暂停', W / 2, cy + 38)
      ctx.font = this.fBody(13.5, 600)
      ctx.fillStyle = '#795548'
      ctx.fillText('计时器已暂停，随时可以继续推理~', W / 2, cy + 68)
      const pauseRows: { label: string; on: boolean; toggle: () => void }[] = [
        {
          label: '背景音乐',
          on: this.player.data.bgmOn,
          toggle: () => {
            this.player.data.bgmOn = !this.player.data.bgmOn
            this.player.save()
            healingAudio.setBgmEnabled(this.player.data.bgmOn)
          }
        },
        {
          label: '游戏音效',
          on: this.player.data.sfxOn,
          toggle: () => {
            this.player.data.sfxOn = !this.player.data.sfxOn
            this.player.save()
            healingAudio.setSfxEnabled(this.player.data.sfxOn)
          }
        },
        {
          label: '震动反馈',
          on: this.player.data.vibrateOn,
          toggle: () => {
            this.player.data.vibrateOn = !this.player.data.vibrateOn
            setVibrationEnabled(this.player.data.vibrateOn)
            this.player.save()
          }
        }
      ]
      pauseRows.forEach((row, i) => {
        const ry = cy + 86 + i * 48
        this.roundRect(cx + 20, ry, cw - 40, 42, 12)
        ctx.fillStyle = '#F8FAFC'
        ctx.fill()
        ctx.fillStyle = '#1E293B'
        ctx.font = this.fBody(14.5, 700)
        ctx.textAlign = 'left'
        ctx.fillText(row.label, cx + 34, ry + 21)
        this.drawPillText(cx + cw - 92, ry + 7, 60, 28, row.on ? '开' : '关', row.on ? '#52D938' : '#CBD5E1', '#FFFFFF', 14)
        this.addHit(`pause_set_${i}`, cx + 20, ry, cw - 40, 42, row.toggle)
      })
      const pFxY = cy + 86 + pauseRows.length * 48
      this.roundRect(cx + 20, pFxY, cw - 40, 44, 12)
      ctx.fillStyle = '#F8FAFC'
      ctx.fill()
      ctx.fillStyle = '#1E293B'
      ctx.font = this.fBody(14.5, 700)
      ctx.textAlign = 'left'
      ctx.fillText('特效风格', cx + 34, pFxY + 22)
      this.drawPillText(cx + cw - 156, pFxY + 7, 126, 30, JUICE_FX_LABELS[this.juiceFx.mode], '#7C3AED', '#FFFFFF', 12.5)
      this.addHit('pause_fx_mode', cx + 20, pFxY, cw - 40, 44, () => {
        const order: JuiceFxMode[] = ['rainbow', 'candy']
        const next = order[(order.indexOf(this.juiceFx.mode) + 1) % order.length]
        this.juiceFx.setMode(next)
        setJuiceFxMode(next)
        healingAudio.playSfx('click')
        this.showToast(`特效已切换为：${JUICE_FX_LABELS[next]}`)
      })
      ctx.textAlign = 'center'
      this.drawPillText(cx + 24, pFxY + 56, cw - 48, 46, '继续游戏', '#52D938', '#FFFFFF', 18)
      this.addHit('pause_resume', cx + 24, pFxY + 56, cw - 48, 46, () => { this.modal = '' })
      this.drawPillText(cx + 24, pFxY + 114, cw - 48, 44, '返回主页（保留进度）', '#F1F5F9', '#475569', 15)
      this.addHit('pause_home', cx + 24, pFxY + 114, cw - 48, 44, () => {
        this.persistRunIfMain()
        this.scene = 'home'
        this.modal = ''
        healingAudio.playBgm('home')
      })
    } else if (this.modal === 'exitConfirm') {
      ctx.font = this.fBody(20, 800)
      ctx.fillStyle = '#4E342E'
      ctx.fillText('返回主页？', W / 2, cy + 50)
      ctx.font = this.fBody(15, 600)
      ctx.fillStyle = '#5D4037'
      ctx.fillText('返回主页将保留当前进度，随时可免费续玩', W / 2, cy + 104)
      // .modal-btn-candy-green
      this.roundRect(cx + 24, cy + 168 + 5, cw - 48, 46, 23)
      ctx.fillStyle = '#219444'
      ctx.fill()
      this.roundRect(cx + 24, cy + 168, cw - 48, 46, 23)
      const gGreen = ctx.createLinearGradient(0, cy + 168, 0, cy + 214)
      gGreen.addColorStop(0, '#5AD87E')
      gGreen.addColorStop(1, '#34BE5D')
      ctx.fillStyle = gGreen
      ctx.fill()
      ctx.strokeStyle = '#E9FFF0'
      ctx.lineWidth = 2.5
      ctx.stroke()
      ctx.fillStyle = '#FFFFFF'
      ctx.font = this.fBody(17, 800)
      ctx.fillText('继续游戏', W / 2, cy + 191)
      this.addHit('exit_stay', cx + 24, cy + 168, cw - 48, 51, () => { this.modal = '' })

      // .modal-btn-candy-soft
      this.roundRect(cx + 24, cy + 230 + 4, cw - 48, 44, 22)
      ctx.fillStyle = '#CBD5E1'
      ctx.fill()
      this.roundRect(cx + 24, cy + 230, cw - 48, 44, 22)
      ctx.fillStyle = '#F8FAFC'
      ctx.fill()
      ctx.strokeStyle = '#D8E2EC'
      ctx.lineWidth = 2
      ctx.stroke()
      ctx.fillStyle = '#5D4037'
      ctx.font = this.fBody(16, 800)
      ctx.fillText('返回主页', W / 2, cy + 252)
      this.addHit('exit_confirm', cx + 24, cy + 230, cw - 48, 48, () => {
        this.persistRunIfMain()
        this.scene = 'home'
        this.modal = ''
        healingAudio.playBgm('home')
      })
    } else if (this.modal === 'guide') {
      ctx.font = this.fBody(20, 800)
      ctx.fillStyle = '#4E342E'
      ctx.fillText('萌宠推理规则', W / 2, cy + 36)
      const rules = [
        { k: '核心规则', v: '每个色块、每行、每列都只藏着 1 只萌宠。' },
        { k: '互不相邻', v: '任意两只萌宠周围 8 格（含斜角）不能相邻。' },
        { k: '快捷操作', v: '单击标 × 排除，双击翻宠（自动清格可自动标满）。' },
        { k: '贴心道具', v: '卡关可用「思路」看推导，或「查找」定位 1 只萌宠。' }
      ]
      rules.forEach((item, i) => {
        const ry = cy + 68 + i * 62
        this.roundRect(cx + 18, ry, cw - 36, 52, 14)
        ctx.fillStyle = '#F4F9FE'
        ctx.fill()
        ctx.strokeStyle = '#DCEAF7'
        ctx.lineWidth = 1.5
        ctx.stroke()
        ctx.textAlign = 'left'
        ctx.font = this.fBody(14.5, 800)
        ctx.fillStyle = '#E65100'
        ctx.fillText(`${i + 1}. ${item.k}`, cx + 30, ry + 19)
        ctx.font = this.fBody(13.5, 700)
        ctx.fillStyle = '#4E342E'
        ctx.fillText(item.v, cx + 30, ry + 38)
      })
      ctx.textAlign = 'center'
      this.roundRect(cx + 24, cy + ch - 66 + 5, cw - 48, 46, 23)
      ctx.fillStyle = '#219444'
      ctx.fill()
      this.roundRect(cx + 24, cy + ch - 66, cw - 48, 46, 23)
      const gOk = ctx.createLinearGradient(0, cy + ch - 66, 0, cy + ch - 20)
      gOk.addColorStop(0, '#5AD87E')
      gOk.addColorStop(1, '#34BE5D')
      ctx.fillStyle = gOk
      ctx.fill()
      ctx.strokeStyle = '#E9FFF0'
      ctx.lineWidth = 2.5
      ctx.stroke()
      ctx.fillStyle = '#FFFFFF'
      ctx.font = this.fBody(17, 800)
      ctx.fillText('我明白啦', W / 2, cy + ch - 43)
      this.addHit('guide_ok', cx + 24, cy + ch - 66, cw - 48, 51, () => { this.modal = '' })
    } else if (this.modal === 'desktopReward') {
      const st = getShortcutRewardState()
      const canClaimNow = !st.claimed && st.eligible
      ctx.font = this.fBody(20, 800)
      ctx.fillStyle = '#4E342E'
      ctx.fillText('添加桌面 / 我的小程序', W / 2, cy + 36)
      ctx.font = this.fBody(14, 700)
      ctx.fillStyle = '#E65100'
      ctx.fillText(`完成 3 步立得：${SHORTCUT_REWARD_V2.label}`, W / 2, cy + 64)

      ADD_TO_DESKTOP_STEPS.forEach((step, i) => {
        const ry = cy + 86 + i * 74
        this.roundRect(cx + 18, ry, cw - 36, 64, 14)
        ctx.fillStyle = '#F4F9FE'
        ctx.fill()
        ctx.strokeStyle = '#DCEAF7'
        ctx.lineWidth = 1.5
        ctx.stroke()
        ctx.textAlign = 'left'
        ctx.font = this.fBody(14.5, 800)
        ctx.fillStyle = '#E65100'
        ctx.fillText(`${step.title}`, cx + 30, ry + 21)
        ctx.font = this.fBody(13.5, 700)
        ctx.fillStyle = '#4E342E'
        ctx.fillText(step.desc, cx + 30, ry + 44)
      })

      ctx.textAlign = 'center'
      const btnY = cy + ch - 66
      if (st.claimed) {
        this.drawPillText(cx + 24, btnY, cw - 48, 46, '已领取奖励', '#CBD5E1', '#FFFFFF', 17)
      } else if (canClaimNow) {
        this.roundRect(cx + 24, btnY + 5, cw - 48, 46, 23)
        ctx.fillStyle = '#219444'
        ctx.fill()
        this.roundRect(cx + 24, btnY, cw - 48, 46, 23)
        const gClaim = ctx.createLinearGradient(0, btnY, 0, btnY + 46)
        gClaim.addColorStop(0, '#5AD87E')
        gClaim.addColorStop(1, '#34BE5D')
        ctx.fillStyle = gClaim
        ctx.fill()
        ctx.strokeStyle = '#E9FFF0'
        ctx.lineWidth = 2.5
        ctx.stroke()
        ctx.fillStyle = '#FFFFFF'
        ctx.font = this.fBody(14, 800)
        ctx.fillText('立即领取 +500 金币 + 1 思路 + 1 查找', W / 2, btnY + 23)
        this.addHit('desktop_claim', cx + 24, btnY, cw - 48, 51, () => {
          const ok = this.p.isWechat ? claimShortcutReward() : true
          if (!this.p.isWechat) {
            try {
              localStorage.setItem('maomao_shortcut_reward_claimed_v1', '1')
            } catch {
              // ignore
            }
          }
          if (ok) {
            branchAnalytics.reportFeatureComplete('add_desktop')
            this.player.addCoins(SHORTCUT_REWARD_V2.coins)
            grantPropsWithCap({ logicHints: SHORTCUT_REWARD_V2.logicHints, findCats: SHORTCUT_REWARD_V2.findCats })
            this.spawnFlyCoins(W / 2, btnY, 12)
            this.modal = ''
            this.showToast(`添加桌面奖励 ${SHORTCUT_REWARD_V2.label} 已到账！`, '', 3600)
          }
        })
      } else {
        this.roundRect(cx + 24, btnY + 4, cw - 48, 46, 23)
        ctx.fillStyle = '#CBD5E1'
        ctx.fill()
        this.roundRect(cx + 24, btnY, cw - 48, 46, 23)
        ctx.fillStyle = '#F8FAFC'
        ctx.fill()
        ctx.strokeStyle = '#D8E2EC'
        ctx.lineWidth = 2
        ctx.stroke()
        ctx.fillStyle = '#5D4037'
        ctx.font = this.fBody(16, 800)
        ctx.fillText('我知道了，去添加', W / 2, btnY + 23)
        this.addHit('desktop_ok', cx + 24, btnY, cw - 48, 50, () => { this.modal = '' })
      }
    } else if (this.modal === 'ageRating') {
      ctx.font = this.fBody(20, 800)
      ctx.fillStyle = '#4E342E'
      ctx.textAlign = 'center'
      ctx.fillText(AGE_RATING_TITLE, W / 2, cy + 34)
      ctx.textAlign = 'left'
      ctx.font = this.fBody(12.5, 600)
      ctx.fillStyle = '#4E342E'
      const maxTextW = cw - 44
      let curY = cy + 64
      for (const clause of AGE_RATING_CLAUSES) {
        let line = ''
        for (const chChar of clause) {
          if (ctx.measureText(line + chChar).width > maxTextW && line.length > 0) {
            ctx.fillText(line, cx + 22, curY)
            curY += 19
            line = chChar
          } else {
            line += chChar
          }
        }
        if (line) {
          ctx.fillText(line, cx + 22, curY)
          curY += 24
        }
      }
      ctx.textAlign = 'center'
      this.drawPillText(cx + 24, cy + ch - 62, cw - 48, 44, '我知道了', '#52D938', '#FFFFFF', 17)
      this.addHit('age_ok', cx + 24, cy + ch - 62, cw - 48, 44, () => { this.modal = '' })
    } else if (this.modal === 'autoXModal') {
      const ax = getAutoXStatus()
      const adOk = isRewardedAdAvailable()
      ctx.font = this.fBody(20, 800)
      ctx.fillStyle = '#4E342E'
      ctx.textAlign = 'center'
      ctx.fillText('自动清格特权', W / 2, cy + 40)
      ctx.font = this.fBody(13.5, 600)
      ctx.fillStyle = '#5D4037'
      ctx.fillText('找对萌宠后，自动用丝滑波浪连锁标满', W / 2, cy + 78)
      ctx.fillText('同行 / 同列 / 同色块 / 周围8格的 ×！', W / 2, cy + 100)
      ctx.fillStyle = ax.isActive ? '#16A34A' : '#B45309'
      ctx.font = this.fBody(14, 800)
      ctx.fillText(ax.isActive ? `当前已激活：剩余 ${ax.remainingRounds} 局（通关才扣）` : '当前未激活（默认保持原汁原味推理难度）', W / 2, cy + 132)

      let yPos = cy + 162
      if (ax.canUseDailyFreeTrial) {
        this.drawPillText(cx + 24, yPos, cw - 48, 46, '每日免费试用 1 局', '#52D938', '#FFFFFF', 17)
        this.addHit('autox_trial', cx + 24, yPos, cw - 48, 46, () => {
          if (activateDailyFreeTrial()) {
            this.modal = ''
            this.showToast('已开启 1 局自动清格，找对猫立刻体验满盘连锁炸 ×！', '', 3200)
          }
        })
        yPos += 58
      }

      if (adOk) {
        this.drawPillText(cx + 24, yPos, cw - 48, 44, `看视频免费领 ${AUTO_X_ROUNDS_PER_UNLOCK} 局`, '#FF7A1A', '#FFFFFF', 16)
        this.addHit('autox_ad', cx + 24, yPos, cw - 48, 44, () => {
          this.runRewardedAd('auto_x', () => {
            const left = grantAutoXRounds(AUTO_X_ROUNDS_PER_UNLOCK)
            this.modal = ''
            this.showToast(`已领取 ${AUTO_X_ROUNDS_PER_UNLOCK} 局自动清格（当前共 ${left} 局）！`, '', 3200)
          })
        })
        yPos += 52
      }
      const canAfford = this.player.data.coins >= AUTO_X_COIN_COST
      this.drawPillText(
        cx + 24,
        yPos,
        cw - 48,
        44,
        `${AUTO_X_COIN_COST} 金币开启 ${AUTO_X_ROUNDS_PER_UNLOCK} 局`,
        canAfford ? '#F59E0B' : '#CBD5E1',
        '#FFFFFF',
        16
      )
      this.addHit('autox_coin', cx + 24, yPos, cw - 48, 44, () => {
        if (!canAfford) {
          this.showToast(`金币不足（需要 ${AUTO_X_COIN_COST} 金币）`)
          return
        }
        this.player.addCoins(-AUTO_X_COIN_COST)
        const left = grantAutoXRounds(AUTO_X_ROUNDS_PER_UNLOCK)
        this.modal = ''
        this.showToast(`已开启 ${AUTO_X_ROUNDS_PER_UNLOCK} 局自动清格（当前共 ${left} 局）！`, '', 3200)
      })
    } else if (this.modal === 'devMenu') {
      ctx.font = this.fBody(19, 800)
      ctx.fillStyle = '#4E342E'
      ctx.textAlign = 'center'
      ctx.fillText('内部开发者调试面板', W / 2, cy + 36)
      this.drawPillText(cx + 24, cy + 66, cw - 48, 42, '一键回满体力（30/30）', '#52D938', '#FFFFFF', 15)
      this.addHit('dev_stamina', cx + 24, cy + 66, cw - 48, 42, () => {
        this.player.data.stamina = addStaminaOverhaul(MAX_STAMINA)
        this.player.save()
        this.showToast('体力已回满 30/30')
      })
      this.drawPillText(cx + 24, cy + 118, cw - 48, 42, '增加 +1000 金币', '#F59E0B', '#FFFFFF', 15)
      this.addHit('dev_coins', cx + 24, cy + 118, cw - 48, 42, () => {
        this.player.addCoins(1000)
        this.showToast('已增加 +1000 金币')
      })
      // Arbitrary level jump (1-1000) + Quick jump chips: Lv 27 / Lv 350 (10x10) / Lv 1000
      this.drawPillText(cx + 24, cy + 168, cw - 48, 38, '输入任意关卡号跳转（1–1000）', '#EDE9FE', '#6D28D9', 14)
      this.addHit('dev_jump_input', cx + 24, cy + 168, cw - 48, 38, () => {
        const applyJump = (val: string | null) => {
          const lv = Math.max(1, Math.min(TOTAL_LEVELS, Math.floor(Number(val) || 0)))
          if (!lv) return
          this.player.data.currentLevel = lv
          this.player.data.savedRun = null
          this.player.save()
          this.modal = ''
          this.showToast(`已跳转至第 ${lv} 关`)
        }
        const wxAny = (globalThis as any).wx
        if (this.p.isWechat && wxAny && typeof wxAny.showModal === 'function') {
          wxAny.showModal({
            title: '跳转到指定关卡',
            editable: true,
            placeholderText: `输入 1 ~ ${TOTAL_LEVELS}`,
            success: (res: any) => {
              if (res.confirm && res.content) applyJump(res.content)
            }
          })
        } else if (typeof window !== 'undefined' && typeof window.prompt === 'function') {
          applyJump(window.prompt(`请输入要跳转的关卡号 (1-${TOTAL_LEVELS})：`, String(this.player.data.currentLevel)))
        }
      })
      const jw = (cw - 64) / 3
      const jumps = [
        { lv: 27, lbl: '跳第27关' },
        { lv: 350, lbl: '跳350(8×8)' },
        { lv: 1000, lbl: '跳1000关' }
      ]
      jumps.forEach((j, idx) => {
        const jx = cx + 24 + idx * (jw + 8)
        this.drawPillText(jx, cy + 214, jw, 38, j.lbl, '#E0F2FE', '#0284C7', 12.5)
        this.addHit(`dev_jump_${j.lv}`, jx, cy + 214, jw, 38, () => {
          this.player.data.currentLevel = j.lv
          this.player.data.savedRun = null
          this.player.save()
          this.modal = ''
          this.showToast(`已跳转至第 ${j.lv} 关`)
        })
      })
      this.drawPillText(cx + 24, cy + 262, cw - 48, 42, '重置本地存档（测试用）', '#FEE2E2', '#DC2626', 15)
      this.addHit('dev_reset', cx + 24, cy + 262, cw - 48, 42, () => {
        this.player.clearSave()
        this.player.data.stamina = addStaminaOverhaul(MAX_STAMINA)
        this.modal = ''
        this.showToast('存档已重置，进入第 0 关教学')
        this.startOnboardingBoard(false)
      })
      this.drawPillText(
        cx + 24,
        cy + 314,
        cw - 48,
        42,
        `测试无限道具：${this.devUnlimitedProps ? '开' : '关'}`,
        this.devUnlimitedProps ? '#22C55E' : '#E2E8F0',
        this.devUnlimitedProps ? '#FFFFFF' : '#475569',
        15
      )
      this.addHit('dev_unlimited_props', cx + 24, cy + 314, cw - 48, 42, () => {
        this.devUnlimitedProps = !this.devUnlimitedProps
        this.showToast(this.devUnlimitedProps ? '已开启测试无限道具（思路/查找无限）' : '已关闭测试无限道具，恢复正常规则')
      })
    } else if (this.modal === 'featureUnlock' && this.activeUnlockCard) {
      const uc = this.activeUnlockCard
      if (uc.key === 'logic_hint') drawUiIcon(ctx, 'hint', W / 2, cy + 52, 42)
      else if (uc.key === 'find_cat') drawUiIcon(ctx, 'find', W / 2, cy + 52, 42)
      else if (uc.key === 'auto_clear_x') drawUiIcon(ctx, 'energy', W / 2, cy + 52, 42)
      else drawVectorSpark(ctx, 'star', W / 2, cy + 52, 34, 0, 1)
      ctx.textAlign = 'center'
      ctx.font = this.fBody(20, 900)
      ctx.fillStyle = '#EA580C'
      ctx.fillText('新功能解锁！', W / 2, cy + 104)
      ctx.font = this.fBody(17, 800)
      ctx.fillStyle = '#4E342E'
      ctx.fillText(uc.title, W / 2, cy + 136)
      ctx.font = this.fBody(14, 600)
      ctx.fillStyle = '#5D4037'
      const dLines: string[] = []
      let dl = ''
      for (const ch of uc.desc) {
        if (ctx.measureText(dl + ch).width > cw - 52 && dl.length > 0) {
          dLines.push(dl)
          dl = ch
        } else {
          dl += ch
        }
      }
      if (dl) dLines.push(dl)
      dLines.slice(0, 3).forEach((ln, idx) => {
        ctx.fillText(ln, W / 2, cy + 170 + idx * 22)
      })
      this.drawPillText(cx + 28, cy + ch - 64, cw - 56, 46, '太棒啦，去试试！', '#52D938', '#FFFFFF', 17)
      this.addHit('unlock_ok', cx + 28, cy + ch - 64, cw - 56, 46, () => {
        this.activeUnlockCard = null
        this.modal = ''
      })
    }
  }
}
