import { JELLY_TILES_10 } from '@/core/jellyTilesAndBounce'
import { PETS_WITH_3F_SET, PETS_WITH_4F_SPECIAL_SET, type PetFrameSet } from '@/core/petRarity60fpsAnimator'
import { SKINS_48, SKINS_BY_ID } from '@/data/skinsCatalog48'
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

  async preloadAll(platform: PlatformAdapter): Promise<void> {
    this.platform = platform
    const tasks: Promise<void>[] = []

    // Preload 3D Home Logo + 5 Side Capsule Icons + 3 In-Game Tool Icons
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
      'icon_gameclub'
    ]
    for (const k of uiKeys) {
      tasks.push(
        platform
          .createImage(`assets/ui/${k}.png`)
          .then((img) => {
            this.uiImages.set(k, img)
          })
          .catch(() => {})
      )
    }
    tasks.push(
      platform
        .createImage('assets/ui/hand_pointer.svg')
        .then((img) => {
          this.uiImages.set('hand_pointer', img)
        })
        .catch(() => {})
    )

    // Preload 10 normal + 10 colorblind 3D jelly tile PNGs
    for (const tile of JELLY_TILES_10) {
      tasks.push(
        platform
          .createImage(tile.normalPng)
          .then((img) => {
            this.tilesNormal.set(tile.index, img)
          })
          .catch(() => {})
      )
      tasks.push(
        platform
          .createImage(tile.colorblindPng)
          .then((img) => {
            this.tilesCb.set(tile.index, img)
          })
          .catch(() => {})
      )
    }

    // Preload all 48 lightweight PNG thumbs (instant shop open + subpackage fallback)
    for (const skin of SKINS_48) {
      tasks.push(
        platform
          .createImage(skin.thumbPath)
          .then((img) => {
            this.thumbs.set(skin.id, img)
          })
          .catch(() => {})
      )
      // Preload 4 main-package 20-frame WebP sheets immediately
      if (skin.inMainPackage) {
        tasks.push(
          platform
            .createImage(skin.sheet20Path)
            .then((img) => {
              this.sheets20.set(skin.id, img)
            })
            .catch(() => {})
        )
      }
    }

    await Promise.all(tasks)
    this.ready = true
  }

  /** Ensure subpackage is loaded (WeChat) and load a 20-frame WebP sheet on demand */
  async ensureSheet20(petId: string): Promise<HTMLImageElement | undefined> {
    const existing = this.sheets20.get(petId)
    if (existing) return existing
    if (!this.platform || this.loadingSheets.has(petId)) return undefined
    const skin = SKINS_BY_ID[petId] || SKINS_BY_ID.cat
    this.loadingSheets.add(petId)
    try {
      if (!skin.inMainPackage) {
        const ok = await ensureSkinsSubpackageLoaded(skin.subpackage)
        if (!ok) return undefined
      }
      const img = await this.platform.createImage(skin.sheet20Path)
      this.sheets20.set(skin.id, img)
      return img
    } catch {
      return undefined
    } finally {
      this.loadingSheets.delete(petId)
    }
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

  getSheet20(petId: string): HTMLImageElement | undefined {
    const img = this.sheets20.get(petId)
    if (!img) {
      // Trigger lazy load in background; caller automatically falls back to thumb until loaded
      this.ensureSheet20(petId)
    }
    return img
  }

  /** Lazy-load native 3D 3/4-frame PNGs (open/blink/smile[/special]) from skins subpackage */
  private async ensurePet3Frames(petId: string): Promise<void> {
    if (!this.platform || this.frames3f.has(petId) || this.loading3f.has(petId)) return
    this.loading3f.add(petId)
    try {
      const ok = await ensureSkinsSubpackageLoaded('skins')
      if (!ok) return
      const hasSpecial = PETS_WITH_4F_SPECIAL_SET.has(petId)
      const [open, blink, smile, special] = await Promise.all([
        this.platform.createImage(`subpackages/skins/pets_3f/${petId}_open.png`).catch(() => null),
        this.platform.createImage(`subpackages/skins/pets_3f/${petId}_blink.png`).catch(() => null),
        this.platform.createImage(`subpackages/skins/pets_3f/${petId}_smile.png`).catch(() => null),
        hasSpecial ? this.platform.createImage(`subpackages/skins/pets_3f/${petId}_special.png`).catch(() => null) : Promise.resolve(null)
      ])
      if (open) {
        this.frames3f.set(petId, { open, blink, smile, special })
      }
    } finally {
      this.loading3f.delete(petId)
    }
  }

  /** Return 3/4-frame set for upgraded pets (or high-res thumb fallback for others) */
  getPet3Frames(petId: string): PetFrameSet {
    const id = petId || 'cat'
    if (PETS_WITH_3F_SET.has(id)) {
      const cached = this.frames3f.get(id)
      if (cached) return cached
      this.ensurePet3Frames(id)
    }
    return { open: this.getThumb(id) || null }
  }
}
