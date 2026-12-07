/**
 * 猫猫藏哪啦 v1.2.0 — 双场景无缝交叉淡入淡出 BGM 播放器
 *
 * - 首页 / 图鉴（scene = 'home'）：方案 B「动森风午后木吉他 + 钢片琴轻爵士」（bgm_home.mp3）
 * - 局内对局（scene = 'game'）：方案 A「治愈原木卡林巴 + 马林巴」（bgm_game.mp3，与拟音音效 100% 同源）
 * - 全部放在已有分包 subpackages/skins/audio/，主包零增长、不改 game.json；
 * - 完整兼容微信小游戏（wx.createInnerAudioContext + 切后台暂停/回前台恢复）与 H5（首次交互自动解锁）。
 */

export type BgmScene = 'home' | 'game';

const BGM_SRC: Record<BgmScene, string> = {
  home: 'subpackages/skins/audio/bgm_home.mp3',
  game: 'subpackages/skins/audio/bgm_game.mp3',
};

const BGM_TARGET_VOL: Record<BgmScene, number> = {
  home: 0.36,
  game: 0.32,
};

export class DualBgmPlayer {
  private tracks: Partial<Record<BgmScene, any>> = {};
  private currentScene: BgmScene | null = null;
  private enabled = false;
  private ready = false;
  private fadeTimer: any = null;
  private isWx = typeof (globalThis as any).wx !== 'undefined' && typeof (globalThis as any).wx.createInnerAudioContext === 'function';

  constructor() {
    if (this.isWx) {
      const wxApi = (globalThis as any).wx;
      if (typeof wxApi.onHide === 'function') {
        wxApi.onHide(() => this.pauseAll());
      }
      if (typeof wxApi.onShow === 'function') {
        wxApi.onShow(() => {
          if (this.enabled && this.currentScene) {
            this.playSceneNow(this.currentScene);
          }
        });
      }
      if (typeof wxApi.onAudioInterruptionEnd === 'function') {
        wxApi.onAudioInterruptionEnd(() => {
          if (this.enabled && this.currentScene) {
            this.playSceneNow(this.currentScene);
          }
        });
      }
    }
  }

  /** 在 skins 分包加载完成后调用一次（H5 初始化时可直接调用） */
  public markReady(): void {
    this.ready = true;
    if (this.enabled && this.currentScene) {
      this.playSceneNow(this.currentScene);
    }
  }

  private getTrack(scene: BgmScene): any {
    if (this.tracks[scene]) return this.tracks[scene];
    if (this.isWx) {
      const ctx = (globalThis as any).wx.createInnerAudioContext();
      ctx.src = BGM_SRC[scene];
      ctx.loop = true;
      ctx.volume = 0;
      ctx.obeyMuteSwitch = true;
      this.tracks[scene] = ctx;
      return ctx;
    }
    if (typeof Audio !== 'undefined') {
      const el = new Audio(BGM_SRC[scene]);
      el.loop = true;
      el.preload = 'auto';
      el.volume = 0;
      this.tracks[scene] = el;
      return el;
    }
    return null;
  }

  /** 切换背景音乐总开关（与现有设置弹窗「背景音乐」开关同步） */
  public setEnabled(on: boolean): void {
    this.enabled = on;
    if (!on) {
      this.pauseAll();
      return;
    }
    if (this.currentScene && (this.ready || !this.isWx)) {
      this.playSceneNow(this.currentScene);
    }
  }

  /** 切换场景（'home' 首页/图鉴 <-> 'game' 对局），自动做 600ms 丝滑交叉淡入淡出 */
  public setScene(scene: BgmScene, enabled: boolean): void {
    this.enabled = enabled;
    const prev = this.currentScene;
    this.currentScene = scene;

    if (!enabled) {
      this.pauseAll();
      return;
    }
    if (!this.ready && this.isWx) return;
    if (prev === scene) {
      // 确保未因浏览器自动播放策略暂停
      const cur = this.getTrack(scene);
      if (cur && cur.paused) this.playSceneNow(scene);
      return;
    }
    this.crossfade(prev, scene);
  }

  private playSceneNow(scene: BgmScene): void {
    const other: BgmScene = scene === 'home' ? 'game' : 'home';
    const otherTrack = this.tracks[other];
    if (otherTrack) {
      try { otherTrack.pause(); } catch {}
    }
    const t = this.getTrack(scene);
    if (!t) return;
    try {
      t.volume = BGM_TARGET_VOL[scene];
      const p = t.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch {}
  }

  private crossfade(from: BgmScene | null, to: BgmScene): void {
    if (this.fadeTimer) {
      clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    const toTrack = this.getTrack(to);
    const fromTrack = from ? this.tracks[from] : null;
    if (!toTrack) return;

    const toMax = BGM_TARGET_VOL[to];
    const fromStart = fromTrack ? (Number(fromTrack.volume) || 0) : 0;

    try {
      toTrack.volume = 0;
      const p = toTrack.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch {}

    const steps = 12;
    let step = 0;
    this.fadeTimer = setInterval(() => {
      step++;
      const k = Math.min(1, step / steps);
      try {
        toTrack.volume = +(toMax * k).toFixed(3);
        if (fromTrack) {
          fromTrack.volume = +(fromStart * (1 - k)).toFixed(3);
        }
      } catch {}
      if (step >= steps) {
        clearInterval(this.fadeTimer);
        this.fadeTimer = null;
        if (fromTrack) {
          try { fromTrack.pause(); } catch {}
        }
      }
    }, 50); // 12 * 50ms = 600ms 丝滑切歌
  }

  public pauseAll(): void {
    if (this.fadeTimer) {
      clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    (['home', 'game'] as BgmScene[]).forEach((s) => {
      const t = this.tracks[s];
      if (t) {
        try { t.pause(); } catch {}
      }
    });
  }
}

export const dualBgm = new DualBgmPlayer();
