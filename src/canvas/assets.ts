import { JELLY_TILES_10 } from '@/core/jellyTilesAndBounce'
import { PET_4F_DIR_MAP, PETS_WITH_4F_SPECIAL_SET, type PetFrameSet } from '@/core/petRarity60fpsAnimator'
import { SKINS_48 } from '@/data/skinsCatalog48'
import { ensureSkinsSubpackageLoaded } from '@/data/Sprite20Player'
import type { PlatformAdapter } from './platform'

export class AssetStore {
  private thumbs = new Map<string, HTMLImageElement>()
  private sheets20 = new Map<string, HTMLImageElement>()
  private tilesNormal = new Map<number, HTMLImageElement>()
  private tilesCb = new Map<number, HTMLImageElement>()
  private uiImages = new Map<string, HTMLImageElement>()
  private loadingSheets = new Set<string>()
  private frames3f = new Map<string, PetFrameSet>()
  private loading3f = new Set<string>()
  private platform: PlatformAdapter | null = null
  public ready = false
  public coreReady = false
  public coreProgress = 0

  async preloadAll(platform: PlatformAdapter, priorityPetId = 'cat'): Promise<void> {
    this.platform = platform
    const coreTasks: Promise<void>[] = []
    let coreDone = 0
    let coreTotal = 0

    const trackCore = (p: Promise<void>) => {
      coreTotal++
      coreTasks.push(
        p.finally(() => {
          coreDone++
          this.coreProgress = coreTotal > 0 ? Math.min(1, coreDone / coreTotal) : 1
        })
      )
    }

    // Tier 1 (Core): 3D Home Logo + Side/Tool Icons + PNG Hand Pointer (WeChat Canvas does NOT support SVG!)
    const uiKeys = [
      'logo_maomao',
      'icon_skin',
      'icon_gift',
      'icon_checkin',
      'icon_daily',
      'icon_tutorial',
      'icon_tool_undo',
      'icon_tool_hint',
      'icon_tool_colorblind',
      'icon_gameclub',
      'hand_pointer'
    ]
    for (const k of uiKeys) {
      trackCore(
        platform
          .createImage(`assets/ui/${k}.png`)
          .then((img) => {
            this.uiImages.set(k, img)
          })
          .catch(() => {})
      )
    }

    // Tier 1 (Core): 10 normal 3D jelly tile PNGs
    for (const tile of JELLY_TILES_10) {
      trackCore(
        platform
          .createImage(tile.normalPng)
          .then((img) => {
            this.tilesNormal.set(tile.index, img)
          })
          .catch(() => {})
      )
    }

    // Tier 1 (Core): equipped pet + default cat thumb so first board never renders blank
    const priorityIds = new Set<string>(['cat', priorityPetId || 'cat'])
    for (const skin of SKINS_48) {
      if (priorityIds.has(skin.id)) {
        trackCore(
          platform
            .createImage(skin.thumbPath)
            .then((img) => {
              this.thumbs.set(skin.id, img)
            })
            .catch(() => {})
        )
      }
    }

    await Promise.all(coreTasks)
    this.coreProgress = 1
    this.coreReady = true

    // Tier 2 (Background): colorblind tiles + remaining shop pet thumbs
    const bgTasks: Promise<void>[] = []
    for (const tile of JELLY_TILES_10) {
      bgTasks.push(
        platform
          .createImage(tile.colorblindPng)
          .then((img) => {
            this.tilesCb.set(tile.index, img)
          })
          .catch(() => {})
      )
    }
    for (const skin of SKINS_48) {
      if (!priorityIds.has(skin.id)) {
        bgTasks.push(
          platform
            .createImage(skin.thumbPath)
            .then((img) => {
              this.thumbs.set(skin.id, img)
            })
            .catch(() => {})
        )
      }
    }
    Promise.all(bgTasks).then(() => {
      this.ready = true
    })
  }

  /** Legacy 20f sprite sheets removed in v1.1.2 (all 48 pets upgraded to 60FPS 3/4-frame PNGs) */
  async ensureSheet20(_petId: string): Promise<HTMLImageElement | undefined> {
    return undefined
  }

  getUiImage(key: string): HTMLImageElement | undefined {
    return this.uiImages.get(key)
  }

  getJellyTile(regionId: number, colorblind: boolean): HTMLImageElement | undefined {
    const idx = ((regionId % 10) + 10) % 10
    return colorblind ? this.tilesCb.get(idx) || this.tilesNormal.get(idx) : this.tilesNormal.get(idx)
  }

  getThumb(petId: string): HTMLImageElement | undefined {
    return this.thumbs.get(petId) || this.thumbs.get('cat')
  }

  getSheet20(_petId: string): HTMLImageElement | undefined {
    return undefined
  }

  /** Lazy-load native 3D 3/4-frame PNGs (open/blink/smile[/special]) from skins or skins2 subpackage */
  private async ensurePet3Frames(petId: string): Promise<void> {
    const dir = PET_4F_DIR_MAP[petId]
    if (!dir || !this.platform || this.frames3f.has(petId) || this.loading3f.has(petId)) return
    this.loading3f.add(petId)
    try {
      const subpkg: 'skins' | 'skins2' = dir.includes('skins2') ? 'skins2' : 'skins'
      const ok = await ensureSkinsSubpackageLoaded(subpkg)
      if (!ok) return
      const hasSpecial = PETS_WITH_4F_SPECIAL_SET.has(petId)
      const [open, blink, smile, special] = await Promise.all([
        this.platform.createImage(`${dir}/${petId}_open.png`).catch(() => null),
        this.platform.createImage(`${dir}/${petId}_blink.png`).catch(() => null),
        this.platform.createImage(`${dir}/${petId}_smile.png`).catch(() => null),
        hasSpecial ? this.platform.createImage(`${dir}/${petId}_special.png`).catch(() => null) : Promise.resolve(null)
      ])
      if (open) {
        this.frames3f.set(petId, { open, blink, smile, special })
      }
    } finally {
      this.loading3f.delete(petId)
    }
  }

  /** Return 3/4-frame set for all 48 pets (instant thumb fallback until subpackage frames load) */
  getPet3Frames(petId: string): PetFrameSet {
    const id = petId || 'cat'
    if (PET_4F_DIR_MAP[id]) {
      const cached = this.frames3f.get(id)
      if (cached) return cached
      this.ensurePet3Frames(id)
    }
    return { open: this.getThumb(id) || null }
  }
}
