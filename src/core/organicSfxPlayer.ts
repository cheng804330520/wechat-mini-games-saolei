/**
 * 猫猫藏哪啦 v1.4.3 — 原声质感拟音/马林巴音效播放器（新增通关拉开 + 碰撞爽点双音效）
 * 10 个 MP3 全部放在 subpackages/skins/audio/，主包零增长、无需改 game.json。
 */

export type OrganicSfxKey =
  | 'tap_mark'
  | 'place_pet'
  | 'clear_wave'
  | 'wrong'
  | 'victory'
  | 'poke_pet'
  | 'coin'
  | 'btn'
  | 'board_expand'
  | 'board_collide';

const SFX_FILES: Record<OrganicSfxKey, string> = {
  tap_mark: 'subpackages/skins/audio/sfx_tap_mark.mp3',
  place_pet: 'subpackages/skins/audio/sfx_place_pet.mp3',
  clear_wave: 'subpackages/skins/audio/sfx_clear_wave.mp3',
  wrong: 'subpackages/skins/audio/sfx_wrong.mp3',
  victory: 'subpackages/skins/audio/sfx_victory.mp3',
  poke_pet: 'subpackages/skins/audio/sfx_poke_pet.mp3',
  coin: 'subpackages/skins/audio/sfx_coin.mp3',
  btn: 'subpackages/skins/audio/sfx_btn.mp3',
  board_expand: 'subpackages/skins/audio/sfx_board_expand.mp3',
  board_collide: 'subpackages/skins/audio/sfx_board_collide.mp3',
};

const SFX_VOLUMES: Record<OrganicSfxKey, number> = {
  tap_mark: 0.65,
  place_pet: 0.85,
  clear_wave: 0.72,
  wrong: 0.78,
  victory: 0.90,
  poke_pet: 0.80,
  coin: 0.82,
  btn: 0.55,
  board_expand: 0.75,
  board_collide: 0.92,
};

interface PoolEntry {
  instances: any[];
  cursor: number;
}

export class OrganicSfxPlayer {
  private pools = new Map<OrganicSfxKey, PoolEntry>();
  private ready = false;
  private isWx =
    typeof (globalThis as any).wx !== 'undefined' &&
    typeof (globalThis as any).wx.createInnerAudioContext === 'function';

  public markReady(): void {
    this.ready = true;
  }

  private getOrCreatePool(key: OrganicSfxKey): PoolEntry {
    let entry = this.pools.get(key);
    if (entry) return entry;

    const src = SFX_FILES[key];
    const vol = SFX_VOLUMES[key] ?? 0.8;
    const poolSize = key === 'tap_mark' || key === 'btn' ? 3 : 2;
    const instances: any[] = [];

    for (let i = 0; i < poolSize; i++) {
      if (this.isWx) {
        const ctx = (globalThis as any).wx.createInnerAudioContext();
        ctx.src = src;
        ctx.volume = vol;
        ctx.obeyMuteSwitch = true;
        instances.push(ctx);
      } else if (typeof Audio !== 'undefined') {
        const el = new Audio(src);
        el.preload = 'auto';
        el.volume = vol;
        instances.push(el);
      }
    }

    entry = { instances, cursor: 0 };
    this.pools.set(key, entry);
    return entry;
  }

  public play(key: OrganicSfxKey, enabled: boolean): boolean {
    if (!enabled) return true;
    if (!this.ready && this.isWx) return false;

    try {
      const pool = this.getOrCreatePool(key);
      if (pool.instances.length === 0) return false;
      const inst = pool.instances[pool.cursor];
      pool.cursor = (pool.cursor + 1) % pool.instances.length;

      if (this.isWx) {
        inst.stop();
        inst.seek(0);
        inst.play();
      } else {
        inst.currentTime = 0;
        const p = inst.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
      return true;
    } catch {
      return false;
    }
  }
}

export const organicSfx = new OrganicSfxPlayer();
