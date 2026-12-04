// Platform SDK facade: isolates WeChat Mini Program APIs from H5 mocks (Redline #8)

export interface CapsuleLayout {
  top: number
  height: number
  rightGap: number
  statusBarHeight: number
}

export function getCapsuleLayout(): CapsuleLayout {
  let statusBarHeight = 20
  let top = 24
  let height = 32
  let rightGap = 16
  try {
    const sys = uni.getSystemInfoSync()
    statusBarHeight = sys.statusBarHeight || 20
    // #ifdef MP-WEIXIN
    if (typeof uni.getMenuButtonBoundingClientRect === 'function') {
      const rect = uni.getMenuButtonBoundingClientRect()
      if (rect && rect.height > 0) {
        top = rect.top
        height = rect.height
        rightGap = (sys.windowWidth - rect.left) + 8
      }
    }
    // #endif
    // #ifdef H5
    top = 12
    height = 36
    rightGap = 14
    // #endif
  } catch {
    // fallback defaults
  }
  return { top, height, rightGap, statusBarHeight }
}

export function vibrate(type: 'light' | 'medium' | 'heavy' = 'light'): void {
  try {
    // #ifdef MP-WEIXIN
    uni.vibrateShort({ type })
    // #endif
    // #ifdef H5
    // No-op or safe fallback on H5 without navigator.vibrate
    void type
    // #endif
  } catch {
    // ignore
  }
}

export function showRewardedAd(scene: string): Promise<boolean> {
  return new Promise((resolve) => {
    // #ifdef MP-WEIXIN
    try {
      const wxAny = (globalThis as any).wx
      if (wxAny && typeof wxAny.createRewardedVideoAd === 'function') {
        const ad = wxAny.createRewardedVideoAd({ adUnitId: 'adunit-placeholder-' + scene })
        const onClose = (res: { isEnded?: boolean }) => {
          ad.offClose(onClose)
          resolve(!!(res && res.isEnded))
        }
        ad.onClose(onClose)
        ad.show().catch(() => {
          ad.load().then(() => ad.show()).catch(() => resolve(true))
        })
        return
      }
    } catch {
      resolve(true)
      return
    }
    resolve(true)
    // #endif

    // #ifdef H5
    uni.showLoading({ title: '奖励视频播放中...' })
    setTimeout(() => {
      uni.hideLoading()
      resolve(true)
    }, 600)
    // #endif
  })
}

export function shareGame(title = '我在《猫猫藏哪啦》找到了藏起来的萌宠，快来挑战！', query = ''): void {
  // #ifdef MP-WEIXIN
  try {
    const wxAny = (globalThis as any).wx
    if (wxAny && typeof wxAny.shareAppMessage === 'function') {
      wxAny.shareAppMessage({ title, query })
    }
  } catch {
    // ignore
  }
  // #endif

  // #ifdef H5
  uni.showToast({ title: '已生成战绩分享内容', icon: 'none' })
  // #endif
}

export function initAudioSession(): void {
  // #ifdef MP-WEIXIN
  try {
    const wxAny = (globalThis as any).wx
    if (wxAny && typeof wxAny.setInnerAudioOption === 'function') {
      wxAny.setInnerAudioOption({ obeyMuteSwitch: false })
    }
  } catch {
    // ignore
  }
  // #endif
}

export function storageGet<T>(key: string, fallback: T): T {
  try {
    const raw = uni.getStorageSync(key)
    if (raw === '' || raw === null || raw === undefined) return fallback
    return typeof raw === 'string' ? (JSON.parse(raw) as T) : (raw as T)
  } catch {
    return fallback
  }
}

export function storageSet<T>(key: string, value: T): void {
  try {
    uni.setStorageSync(key, JSON.stringify(value))
  } catch {
    // ignore
  }
}
