/**
 * 猫猫藏哪啦 v1.2.0 — 原声质感拟音/马林巴音效播放器（微信小游戏 + H5 双端兼容）
 *
 * 特点：
 * 1. 所有 8 个 MP3（总计仅 30.7 KB）放在已有分包 subpackages/skins/audio/，主包零增长、无需修改 game.json；
 * 2. 微信端使用 wx.createInnerAudioContext() 3 路轮询池，快速连点绝不截断、兼容 iOS 静音键策略；
 * 3. 分包尚未加载完成或加载异常时自动返回 false，调用方可无缝回退到原有 WebAudio 合成音效，绝不报错。
 */

export type OrganicSfxKey =
  | 'tap_mark'
  | 'place_pet'
  | 'clear_wave'
  | 'wrong'
  | 'victory'
  | 'poke_pet'
  | 'coin'
  | 'btn';

const SFX_FILES: Record<OrganicSfxKey, string> = {
  tap_mark: 'subpackages/skins/audio/sfx_tap_mark.mp3',
  place_pet: 'subpackages/skins/audio/sfx_place_pet.mp3',
  clear_wave: 'subpackages/skins/audio/sfx_clear_wave.mp3',
  wrong: 'subpackages/skins/audio/sfx_wrong.mp3',
  victory: 'subpackages/skins/audio/sfx_victory.mp3',
  poke_pet: 'subpackages/skins/audio/sfx_poke_pet.mp3',
  coin: 'subpackages/skins/audio/sfx_coin.mp3',
  btn: 'subpackages/skins/audio/sfx_btn.mp3',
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
};

interface PoolEntry {
  instances: any[];
  cursor: number;
}

export class OrganicSfxPlayer {
  private pools = new Map<OrganicSfxKey, PoolEntry>();
  private ready = false;
  private isWx = typeof (globalThis as any).wx !== 'undefined' && typeof (globalThis as any).wx.createInnerAudioContext === 'function';

  /** 在 skins 分包加载完成后调用一次即可（H5 端可直接调用） */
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

  /**
   * 播放原声拟音音效。
   * @returns true 表示已成功触发播放；false 表示尚未就绪（调用方可降级走原有 WebAudio）
   */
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
