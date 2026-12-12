import { claimTodayCheckIn, getCheckInLoopStatus } from '@/core/checkinLoopManager'
import { ENERGY_REGEN_MS } from '@/core/config'
import {
  CHECKIN_7DAY_REWARDS_V2,
  DAILY_FIRST_WIN_REWARD,
  getChestRewardForLevel,
  grantPropsWithCap,
  STREAK_3_REWARD
} from '@/core/propEconomyManager'
import {
  addStamina as addStaminaV2,
  MAX_STAMINA as MAX_STAMINA_V2,
  refundStaminaOnWin,
  spendStaminaForLevel,
  syncAndGetStamina
} from '@/core/staminaOverhaul'
import {
  applyCoinDelta,
  applyStaminaDelta,
  chargeStaminaIfNewRun,
  DAILY_LOCK_STORAGE_KEY,
  MAX_STAMINA,
  settleLevelVictory,
  type EconomyProfile
} from '@/core/economyAndState'
import { grantHintsWithCap, NEW_PLAYER_INITIAL_HINTS } from '@/core/hintAndCapSystem'
import { getTodayKey, TOTAL_LEVELS } from '@/core/levelLoader'
import {
  canCheckinToday,
  claimDailyCheckin,
  createDefaultRetentionState,
  DAILY_FIRST_WIN_COINS,
  isDailyFirstWinAvailable,
  markDailyFirstWinClaimed,
  type RetentionSaveState
} from '@/core/retentionRewards'
import type { CellState } from '@/core/types'
import { getSeriesProgress, SKINS_48, type SkinSeriesId } from '@/data/skinsCatalog48'
import type { PlatformAdapter } from './platform'

const STORAGE_KEY = 'maomao_player_v1'
const TUTORIAL_DONE_KEY = 'maomao_tutorial_done'
const LEGACY_PET_MAP: Record<string, string> = { dog: 'shiba', rabbit: 'bunny' }

export const CURRENT_LEVELS_VERSION = '3.1.0'

export interface SavedRun {
  levelId: number
  board: CellState[][]
  hearts: number
  elapsedSec: number
  levelsVersion?: string
}

export interface PlayerData extends EconomyProfile {
  currentLevel: number
  clearedCount: number
  lastEnergyTs: number
  equippedPet: string
  ownedPets: string[]
  claimedSeriesRewards: string[]
  claimedMilestones?: number[]
  mixPets: boolean
  bgTheme: string
  colorblind: boolean
  bgmOn: boolean
  sfxOn: boolean
  vibrateOn: boolean
  dailyRecords: Record<string, number>
  retention: RetentionSaveState
  bestStreak: number
  savedRun: SavedRun | null
}

interface DailyLockData {
  claimedEntryDate?: string
}

const DEFAULT_DATA: PlayerData = {
  currentLevel: 1,
  clearedCount: 0,
  coins: 50,
  stamina: MAX_STAMINA,
  hints: NEW_PLAYER_INITIAL_HINTS,
  chestProgress: 0,
  winStreak: 0,
  chargedLevelId: null,
  completedTutorialLevels: [],
  lastEnergyTs: Date.now(),
  equippedPet: 'cat',
  ownedPets: ['cat'],
  claimedSeriesRewards: [],
  claimedMilestones: [],
  mixPets: false,
  bgTheme: 'mint',
  colorblind: false,
  bgmOn: false,
  sfxOn: true,
  vibrateOn: true,
  dailyRecords: {},
  retention: createDefaultRetentionState(),
  bestStreak: 0,
  savedRun: null
}

export class PlayerState {
  public data: PlayerData
  private dailyLocks: DailyLockData
  private platform: PlatformAdapter

  constructor(platform: PlatformAdapter) {
    this.platform = platform
    const saved = platform.storageGet<Partial<PlayerData> & { energy?: number; streak?: number }>(STORAGE_KEY, {})
    const merged: PlayerData = {
      ...DEFAULT_DATA,
      ...saved,
      stamina: saved.stamina !== undefined ? saved.stamina : saved.energy !== undefined ? saved.energy : MAX_STAMINA,
      winStreak: saved.winStreak !== undefined ? saved.winStreak : saved.streak !== undefined ? saved.streak : 0
    }
    merged.equippedPet = LEGACY_PET_MAP[merged.equippedPet] || merged.equippedPet
    merged.ownedPets = [...new Set((merged.ownedPets || ['cat']).map((id) => LEGACY_PET_MAP[id] || id))]
    if (!Array.isArray(merged.claimedSeriesRewards)) merged.claimedSeriesRewards = []
    if (!Array.isArray(merged.claimedMilestones)) merged.claimedMilestones = []
    if (!Array.isArray(merged.completedTutorialLevels)) merged.completedTutorialLevels = []
    if (!merged.retention) merged.retention = createDefaultRetentionState()
    if (merged.clearedCount === 0 && merged.ownedPets.length <= 1 && merged.coins < 50) {
      merged.coins = 50
    }
    merged.stamina = Math.min(MAX_STAMINA, Math.max(0, merged.stamina))
    // Clean legacy chestProgress (fix 6/5 overflow on old saves)
    merged.chestProgress = Math.max(0, Math.floor(Number(merged.chestProgress) || 0)) % 5
    this.data = merged
    this.dailyLocks = platform.storageGet<DailyLockData>(DAILY_LOCK_STORAGE_KEY, {})
    // One-time smooth migration of legacy 7-day check-in progress into maomao_checkin_loop_v2
    const existingLoop = platform.storageGet<any>('maomao_checkin_loop_v2', null)
    if (!existingLoop && merged.retention && merged.retention.checkinDayCount > 0) {
      platform.storageSet('maomao_checkin_loop_v2', {
        cycle: 1,
        claimedDaysInCycle: Math.min(7, merged.retention.checkinDayCount),
        lastClaimDate: merged.retention.lastCheckinDate || ''
      })
    }
    this.syncEnergy()
  }

  save() {
    this.platform.storageSet(STORAGE_KEY, this.data)
  }

  saveDailyLocks() {
    this.platform.storageSet(DAILY_LOCK_STORAGE_KEY, this.dailyLocks)
  }

  // Clear save WITHOUT clearing DAILY_LOCK_STORAGE_KEY (anti-farming)
  clearSave() {
    // Thoroughly clear ALL maomao_* storage keys (including prop inventory, shown unlocks, stamina, auto-X, etc.)
    try {
      const wxAny = (globalThis as any).wx
      if (wxAny && typeof wxAny.getStorageInfoSync === 'function') {
        const info = wxAny.getStorageInfoSync()
        const keys: string[] = Array.isArray(info?.keys) ? info.keys : []
        for (const k of keys) {
          if (k.startsWith('maomao_')) {
            try { wxAny.removeStorageSync(k) } catch {}
          }
        }
      }
      if (typeof localStorage !== 'undefined') {
        const keys = Object.keys(localStorage)
        for (const k of keys) {
          if (k.startsWith('maomao_')) {
            try { localStorage.removeItem(k) } catch {}
          }
        }
      }
    } catch {}
    this.data = { ...DEFAULT_DATA, retention: createDefaultRetentionState(), lastEnergyTs: Date.now() }
    this.platform.storageSet(TUTORIAL_DONE_KEY, '')
    this.save()
  }

  isEntryRewardClaimedToday(): boolean {
    return this.dailyLocks.claimedEntryDate === getTodayKey()
  }

  claimEntryRewardToday(): boolean {
    if (this.isEntryRewardClaimedToday()) return false
    this.dailyLocks.claimedEntryDate = getTodayKey()
    this.saveDailyLocks()
    this.addCoins(30)
    this.addStamina(4)
    return true
  }

  addCoins(delta: number): number {
    const res = applyCoinDelta(this.data, delta)
    this.save()
    return res
  }

  grantHints(amount: number): string | null {
    const res = grantHintsWithCap(this.data.hints, amount)
    this.data.hints = res.newHints
    if (res.convertedCoins > 0) {
      applyCoinDelta(this.data, res.convertedCoins)
    }
    this.save()
    return res.toastText
  }

  isOnboardingDone(): boolean {
    if (this.data.clearedCount > 0) return true
    const v = this.platform.storageGet<string | number>(TUTORIAL_DONE_KEY, '')
    return v === '1' || v === 1
  }

  markOnboardingDone() {
    this.platform.storageSet(TUTORIAL_DONE_KEY, '1')
  }

  addStamina(delta: number): { changed: number; capped: boolean } {
    const before = syncAndGetStamina().current
    const after = addStaminaV2(delta)
    this.data.stamina = after
    this.save()
    return { changed: after - before, capped: after >= MAX_STAMINA_V2 }
  }

  syncEnergy() {
    this.data.stamina = syncAndGetStamina().current
  }

  chargeForLevel(levelId: number): boolean {
    if (this.data.chargedLevelId === levelId) {
      this.syncEnergy()
      return true
    }
    const ok = spendStaminaForLevel()
    this.data.stamina = syncAndGetStamina().current
    if (ok) {
      this.data.chargedLevelId = levelId
      this.save()
    }
    return ok
  }

  markTutorialDone(levelId: number) {
    if (!this.data.completedTutorialLevels.includes(levelId)) {
      this.data.completedTutorialLevels.push(levelId)
      this.save()
    }
  }

  isTutorialDone(levelId: number): boolean {
    return this.data.completedTutorialLevels.includes(levelId)
  }

  getUnlockableSkinCount(): number {
    return SKINS_48.filter((s) => !this.data.ownedPets.includes(s.id) && this.data.coins >= s.price).length
  }

  claimSeriesReward(seriesId: SkinSeriesId): { ok: boolean; overflowToast: string | null } {
    const prog = getSeriesProgress(seriesId, this.data.ownedPets, this.data.claimedSeriesRewards)
    if (!prog.canClaim) return { ok: false, overflowToast: null }
    this.data.claimedSeriesRewards.push(seriesId)
    applyCoinDelta(this.data, prog.meta.rewardCoins)
    const overflowToast = this.grantHints(prog.meta.rewardHints)
    this.save()
    return { ok: true, overflowToast }
  }

  saveRunProgress(run: SavedRun | null) {
    // 禁止将 0 红心失败残局写入存档，防止主页“继续”恢复死局
    this.data.savedRun = run && run.hearts > 0 ? run : null
    this.save()
  }

  canCheckin(): boolean {
    return getCheckInLoopStatus().canClaimToday
  }

  doDailyCheckin(): { claimed: boolean; label: string; overflowToast: string | null } {
    const res = claimTodayCheckIn()
    if (!res) return { claimed: false, label: '', overflowToast: null }
    const v2 = CHECKIN_7DAY_REWARDS_V2[res.reward.day - 1] || CHECKIN_7DAY_REWARDS_V2[0]
    if (v2.coins > 0) applyCoinDelta(this.data, v2.coins)
    let overflowToast: string | null = null
    if (v2.logicHints > 0 || v2.findCats > 0) {
      const gr = grantPropsWithCap({ logicHints: v2.logicHints, findCats: v2.findCats })
      if (gr.overflowedLogic || gr.overflowedFind) {
        overflowToast = `签到成功！获得 ${v2.label}（道具槽上限 2/2）`
      }
    }
    this.save()
    return { claimed: true, label: v2.label, overflowToast }
  }

  consumeDailyFirstWin(): boolean {
    if (!isDailyFirstWinAvailable(this.data.retention)) return false
    this.data.retention = markDailyFirstWinClaimed(this.data.retention)
    applyCoinDelta(this.data, DAILY_FIRST_WIN_REWARD.coins)
    grantPropsWithCap({ findCats: DAILY_FIRST_WIN_REWARD.findCats })
    this.save()
    return true
  }

  onWin(levelId: number, isDaily: boolean, sec: number) {
    const firstWinToday = this.consumeDailyFirstWin()
    const firstWinCoins = firstWinToday ? DAILY_FIRST_WIN_REWARD.coins : 0
    if (isDaily) {
      const k = getTodayKey()
      if (this.data.dailyRecords[k] === undefined || sec < this.data.dailyRecords[k]) {
        this.data.dailyRecords[k] = sec
      }
      this.addCoins(5)
      return {
        baseCoins: 5,
        firstWinCoins,
        chestCoins: 0,
        streakCoins: 0,
        totalCoins: 5 + firstWinCoins,
        chestOpened: false,
        chestDisplay: `${this.data.chestProgress}/5`,
        isStreakBonus: false,
        streakBonusStamina: 0,
        overflowToast: null as string | null,
        firstWinToday
      }
    }
    this.data.savedRun = null
    if (levelId >= this.data.currentLevel) {
      this.data.currentLevel = Math.min(TOTAL_LEVELS, levelId + 1)
      this.data.clearedCount = Math.max(this.data.clearedCount, levelId)
    }
    const res = settleLevelVictory(this.data)
    // v1.0.5: Full stamina refund (+2) on victory!
    this.data.stamina = refundStaminaOnWin()
    if (this.data.winStreak > (this.data.bestStreak || 0)) {
      this.data.bestStreak = this.data.winStreak
    }
    let overflowToast: string | null = null
    if (res.chestOpened) {
      const chest = getChestRewardForLevel(levelId)
      grantPropsWithCap({ logicHints: chest.logicHints, findCats: chest.findCats })
      overflowToast = `5关宝箱已开启！获得 ${chest.label}！`
    }
    let streakCoins = 0
    if (res.isStreakBonus) {
      streakCoins = STREAK_3_REWARD.coins
      applyCoinDelta(this.data, streakCoins)
      grantPropsWithCap({ logicHints: STREAK_3_REWARD.logicHints })
    }
    const totalCoins = res.baseCoins + firstWinCoins + res.chestCoins + streakCoins
    this.save()
    return {
      ...res,
      firstWinCoins,
      streakCoins,
      totalCoins,
      overflowToast,
      firstWinToday
    }
  }

  buyOrEquipPet(id: string, price: number): boolean {
    if (this.data.ownedPets.includes(id)) {
      this.data.equippedPet = id
      this.save()
      return true
    }
    if (this.data.coins < price) return false
    this.addCoins(-price)
    this.data.ownedPets.push(id)
    this.data.equippedPet = id
    this.save()
    return true
  }
}
