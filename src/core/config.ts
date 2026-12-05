import type { BgTheme, PetSkin, RegionColorToken } from './types'

export const REGION_COLORS: RegionColorToken[] = [
  { id: 0, name: '青苹果绿', main: '#52D938', edge: '#2FA618', patternClass: 'pat-diag-45' },
  { id: 1, name: '晴空天蓝', main: '#2EB8FF', edge: '#0582CA', patternClass: 'pat-hlines' },
  { id: 2, name: '柠檬明黄', main: '#FFE02E', edge: '#D4A100', patternClass: 'pat-dots' },
  { id: 3, name: '薰衣草紫', main: '#A855F7', edge: '#7E22CE', patternClass: 'pat-vlines' },
  { id: 4, name: '玫瑰品红', main: '#F43F8E', edge: '#BE125D', patternClass: 'pat-diag-n45' },
  { id: 5, name: '焦糖鲜橙', main: '#FF7A1A', edge: '#C24D00', patternClass: 'pat-grid' },
  { id: 6, name: '深海松石', main: '#14B8A6', edge: '#0F766E', patternClass: 'pat-wave' },
  { id: 7, name: '柔雾灰蓝', main: '#8B9BB4', edge: '#5F6F87', patternClass: 'pat-ring' }
]

export const PET_SKINS: PetSkin[] = [
  { id: 'cat', name: '橘猫团子', price: 0, sfx: 'sfx_pet_cat', hasBlink: true },
  { id: 'pig', name: '粉粉小猪', price: 30, sfx: 'sfx_pet_pig' },
  { id: 'shiba', name: '柴犬阿柴', price: 60, sfx: 'sfx_pet_dog' },
  { id: 'duck', name: '呆萌小鸭', price: 80, sfx: 'sfx_pet_duck' },
  { id: 'panda', name: '国宝滚滚', price: 100, sfx: 'sfx_pet_cat' },
  { id: 'bunny', name: '奶糖兔兔', price: 120, sfx: 'sfx_pet_cat' },
  { id: 'frog', name: '呱呱青蛙', price: 150, sfx: 'sfx_pet_duck' },
  { id: 'bear', name: '蜂蜜小熊', price: 180, sfx: 'sfx_pet_dog' }
]

export const BG_THEMES: BgTheme[] = [
  { id: 'mint', name: '薄荷奶油', color: '#EEF9F2' },
  { id: 'sky', name: '晴空云朵', color: '#E8F4FD' },
  { id: 'peach', name: '草莓奶昔', color: '#FCEEF2' },
  { id: 'grape', name: '芋泥波波', color: '#F3EEFA' },
  { id: 'butter', name: '蜂蜜黄油', color: '#FDF6E3' },
  { id: 'matcha', name: '抹茶青团', color: '#EAF7F0' }
]

export const BG_PATTERNS = [
  { id: 'dots', name: '柔和点阵' },
  { id: 'paws', name: '萌宠爪印' },
  { id: 'clean', name: '纯净极简' }
]

export const ONLINE_REWARDS = [
  { minutes: 1, coins: 10, energy: 2, label: '1分钟' },
  { minutes: 5, coins: 20, energy: 2, label: '5分钟' },
  { minutes: 10, coins: 35, energy: 4, label: '10分钟' },
  { minutes: 20, coins: 60, energy: 6, label: '20分钟' }
]

export const MAX_ENERGY = 16
export const LEVEL_ENERGY_COST = 2
export const ENERGY_REGEN_MS = 5 * 60 * 1000 // 5 minutes per 1 energy
export const DOUBLE_TAP_MS = 280
