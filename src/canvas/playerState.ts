import { ENERGY_REGEN_MS, LEVEL_ENERGY_COST, MAX_ENERGY } from '@/core/config'
import { getTodayKey } from '@/core/levelLoader'
import type { PlatformAdapter } from './platform'

const STORAGE_KEY = 'maomao_player_v1'
const LEGACY_PET_MAP: Record<string, string> = { dog: 'shiba', rabbit: 'bunny' }

export interface PlayerData {
  currentLevel: number
  clearedCount: number
  coins: number
  energy: number
  lastEnergyTs: number
  streak: number
  hints: number
  equippedPet: string
  ownedPets: string[]
  mixPets: boolean
  bgTheme: string
  bgPattern: string
  colorblind: boolean
  chestProgress: number
  claimedEntryReward: boolean
  dailyRecords: Record<string, number>
}

const DEFAULT_DATA: PlayerData = {
  currentLevel: 1,
  clearedCount: 0,
  coins: 50,
  energy: MAX_ENERGY,
  lastEnergyTs: Date.now(),
  streak: 0,
  hints: 2,
  equippedPet: 'cat',
  ownedPets: ['cat'],
  mixPets: false,
  bgTheme: 'mint',
  bgPattern: 'dots',
  colorblind: false,
  chestProgress: 0,
  claimedEntryReward: false,
  dailyRecords: {}
}

export class PlayerState {
  public data: PlayerData
  private platform: PlatformAdapter

  constructor(platform: PlatformAdapter) {
    this.platform = platform
    const saved = platform.storageGet<Partial<PlayerData>>(STORAGE_KEY, {})
    const merged: PlayerData = { ...DEFAULT_DATA, ...saved }
    merged.equippedPet = LEGACY_PET_MAP[merged.equippedPet] || merged.equippedPet
    merged.ownedPets = [...new Set((merged.ownedPets || ['cat']).map((id) => LEGACY_PET_MAP[id] || id))]
    if (merged.clearedCount === 0 && merged.ownedPets.length <= 1 && merged.coins < 50) {
      merged.coins = 50
    }
    this.data = merged
    this.syncEnergy()
  }

  save() {
    this.platform.storageSet(STORAGE_KEY, this.data)
  }

  syncEnergy() {
    if (this.data.energy >= MAX_ENERGY) {
      this.data.lastEnergyTs = Date.now()
      return
    }
    const now = Date.now()
    const elapsed = now - this.data.lastEnergyTs
    const gained = Math.floor(elapsed / ENERGY_REGEN_MS)
    if (gained > 0) {
      this.data.energy = Math.min(MAX_ENERGY, this.data.energy + gained)
      this.data.lastEnergyTs = now - (elapsed % ENERGY_REGEN_MS)
      this.save()
    }
  }

  consumeEnergy(): boolean {
    this.syncEnergy()
    if (this.data.energy < LEVEL_ENERGY_COST) return false
    this.data.energy -= LEVEL_ENERGY_COST
    this.save()
    return true
  }

  onWin(levelId: number, isDaily: boolean, sec: number): boolean {
    let streakBonus = false
    if (isDaily) {
      const k = getTodayKey()
      if (this.data.dailyRecords[k] === undefined || sec < this.data.dailyRecords[k]) {
        this.data.dailyRecords[k] = sec
      }
    } else {
      if (levelId >= this.data.currentLevel) {
        this.data.currentLevel = Math.min(500, levelId + 1)
        this.data.clearedCount = Math.max(this.data.clearedCount, levelId)
      }
      this.data.streak += 1
      if (this.data.streak >= 3) {
        this.data.streak = 0
        this.data.energy = Math.min(MAX_ENERGY + 6, this.data.energy + 2)
        streakBonus = true
      }
      this.data.chestProgress = Math.min(5, this.data.chestProgress + 1)
    }
    this.data.coins += 5
    this.save()
    return streakBonus
  }

  buyOrEquipPet(id: string, price: number): boolean {
    if (this.data.ownedPets.includes(id)) {
      this.data.equippedPet = id
      this.save()
      return true
    }
    if (this.data.coins < price) return false
    this.data.coins -= price
    this.data.ownedPets.push(id)
    this.data.equippedPet = id
    this.save()
    return true
  }
}
