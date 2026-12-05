import { PET_SKINS } from '@/core/config'
import type { PlatformAdapter } from './platform'

export type PetFrame = 'idle' | 'blink' | 'act'

export class AssetStore {
  private images = new Map<string, HTMLImageElement>()
  private sheets = new Map<string, HTMLImageElement>()
  public ready = false

  async preloadAll(platform: PlatformAdapter): Promise<void> {
    const tasks: Promise<void>[] = []
    for (const skin of PET_SKINS) {
      const entries: [string, string][] = [
        [`${skin.id}_idle`, `pets/pet_${skin.id}.png`],
        [`${skin.id}_act`, `pets/pet_${skin.id}_act.png`]
      ]
      if (skin.hasBlink) {
        entries.push([`${skin.id}_blink`, `pets/pet_${skin.id}_blink.png`])
      }
      for (const [key, path] of entries) {
        tasks.push(
          platform
            .createImage(path)
            .then((img) => {
              this.images.set(key, img)
            })
            .catch(() => {})
        )
      }
      // 8-frame sprite sheet (960x120, 8 frames of 120x120)
      tasks.push(
        platform
          .createImage(`sprites/sheet_${skin.id}.png`)
          .then((img) => {
            this.sheets.set(skin.id, img)
          })
          .catch(() => {})
      )
    }
    await Promise.all(tasks)
    this.ready = true
  }

  getPetImage(petId: string, frame: PetFrame): HTMLImageElement | undefined {
    if (frame === 'blink') {
      return this.images.get(`${petId}_blink`) || this.images.get(`${petId}_idle`)
    }
    return this.images.get(`${petId}_${frame}`) || this.images.get(`${petId}_idle`)
  }

  getPetSheet(petId: string): HTMLImageElement | undefined {
    return this.sheets.get(petId)
  }
}
