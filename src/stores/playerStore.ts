import { defineStore } from 'pinia'
import { storageGet, storageSet } from '@/platform/platformSdk'
import { ENERGY_REGEN_MS, LEVEL_ENERGY_COST, MAX_ENERGY } from '@/core/config'
import { getTodayKey } from '@/core/levelLoader'

const STORAGE_KEY = 'maomao_player_v1'

interface PersistedState {
  currentLevel: number
  clearedCount: number
  coins: number
  energy: number
  lastEnergyTs: number
  streak: number // 0..2, reaching 3 grants +2 energy and resets
  hints: number
  equippedPet: string
  ownedPets: string[]
  bgTheme: string
  bgPattern: string
  colorblind: boolean
  bgmOn: boolean
  sfxOn: boolean
  claimedOnlineMins: number[]
  dailyRecords: Record<string, number> // YYYYMMDD -> best seconds
  dailyStreak: number
  claimedEntryReward: boolean
  chestProgress: number // 0..5
}

const DEFAULT_STATE: PersistedState = {
  currentLevel: 1,
  clearedCount: 0,
  coins: 50,
  energy: MAX_ENERGY,
  lastEnergyTs: Date.now(),
  streak: 0,
  hints: 2,
  equippedPet: 'cat',
  ownedPets: ['cat'],
  bgTheme: 'mint',
  bgPattern: 'dots',
  colorblind: false,
  bgmOn: true,
  sfxOn: true,
  claimedOnlineMins: [],
  dailyRecords: {},
  dailyStreak: 0,
  claimedEntryReward: false,
  chestProgress: 0
}

const LEGACY_PET_MAP: Record<string, string> = {
  dog: 'shiba',
  rabbit: 'bunny'
}

function migratePetId(id: string): string {
  return LEGACY_PET_MAP[id] || id
}

export const usePlayerStore = defineStore('player', {
  state: () => {
    const saved = storageGet<Partial<PersistedState>>(STORAGE_KEY, {})
    const merged = { ...DEFAULT_STATE, ...saved }
    merged.equippedPet = migratePetId(merged.equippedPet)
    merged.ownedPets = [...new Set((merged.ownedPets || ['cat']).map(migratePetId))]
    // Upgrade legacy fresh saves (20 coins, 0 cleared) to new 50-coin starter balance
    if (merged.clearedCount === 0 && merged.ownedPets.length <= 1 && merged.coins < 50) {
      merged.coins = 50
    }
    return {
      ...merged,
      sessionStartTs: Date.now()
    }
  },
  getters: {
    onlineMinutes(state): number {
      return Math.floor((Date.now() - state.sessionStartTs) / 60000)
    },
    isDailyClearedToday(state): boolean {
      return state.dailyRecords[getTodayKey()] !== undefined
    }
  },
  actions: {
    save() {
      const { sessionStartTs, ...toSave } = this.$state
      void sessionStartTs
      storageSet(STORAGE_KEY, toSave)
    },
    syncEnergy() {
      if (this.energy >= MAX_ENERGY) {
        this.lastEnergyTs = Date.now()
        return
      }
      const now = Date.now()
      const elapsed = now - this.lastEnergyTs
      const gained = Math.floor(elapsed / ENERGY_REGEN_MS)
      if (gained > 0) {
        this.energy = Math.min(MAX_ENERGY, this.energy + gained)
        this.lastEnergyTs = now - (elapsed % ENERGY_REGEN_MS)
        this.save()
      }
    },
    consumeEnergyForLevel(): boolean {
      this.syncEnergy()
      if (this.energy < LEVEL_ENERGY_COST) return false
      this.energy -= LEVEL_ENERGY_COST
      if (this.energy < MAX_ENERGY && !this.lastEnergyTs) {
        this.lastEnergyTs = Date.now()
      }
      this.save()
      return true
    },
    addEnergy(amount: number) {
      this.energy = Math.min(MAX_ENERGY + 10, this.energy + amount)
      this.save()
    },
    addCoins(amount: number) {
      this.coins += amount
      this.save()
    },
    onLevelWin(levelId: number, isDaily: boolean, seconds: number): {
      streakBonus: boolean
      chestReady: boolean
    } {
      let streakBonus = false
      if (isDaily) {
        const key = getTodayKey()
        const prev = this.dailyRecords[key]
        if (prev === undefined || seconds < prev) {
          this.dailyRecords[key] = seconds
        }
        if (prev === undefined) {
          this.dailyStreak += 1
        }
      } else {
        if (levelId >= this.currentLevel) {
          this.currentLevel = Math.min(500, levelId + 1)
          this.clearedCount = Math.max(this.clearedCount, levelId)
        }
        this.streak += 1
        if (this.streak >= 3) {
          this.streak = 0
          this.energy = Math.min(MAX_ENERGY + 6, this.energy + 2)
          streakBonus = true
        }
        this.chestProgress = Math.min(5, this.chestProgress + 1)
      }
      this.coins += 5
      this.save()
      return { streakBonus, chestReady: this.chestProgress >= 5 }
    },
    claimStageChest(): boolean {
      if (this.chestProgress < 5) return false
      this.chestProgress = 0
      this.coins += 30
      this.hints += 1
      this.save()
      return true
    },
    breakStreak() {
      this.streak = 0
      this.save()
    },
    useHint(): boolean {
      if (this.hints <= 0) return false
      this.hints -= 1
      this.save()
      return true
    },
    addHint(count = 1) {
      this.hints += count
      this.save()
    },
    buyOrEquipPet(petId: string, price: number): boolean {
      if (this.ownedPets.includes(petId)) {
        this.equippedPet = petId
        this.save()
        return true
      }
      if (this.coins < price) return false
      this.coins -= price
      this.ownedPets.push(petId)
      this.equippedPet = petId
      this.save()
      return true
    },
    setBgTheme(themeId: string) {
      this.bgTheme = themeId
      this.save()
    },
    setBgPattern(patternId: string) {
      this.bgPattern = patternId
      this.save()
    },
    toggleColorblind() {
      this.colorblind = !this.colorblind
      this.save()
    },
    claimOnlineReward(minutes: number, coins: number, energy: number): boolean {
      if (this.claimedOnlineMins.includes(minutes)) return false
      this.claimedOnlineMins.push(minutes)
      this.coins += coins
      this.energy = Math.min(MAX_ENERGY + 10, this.energy + energy)
      this.save()
      return true
    },
    claimEntryReward(): boolean {
      if (this.claimedEntryReward) return false
      this.claimedEntryReward = true
      this.coins += 30
      this.energy = Math.min(MAX_ENERGY + 6, this.energy + 4)
      this.save()
      return true
    }
  }
})
