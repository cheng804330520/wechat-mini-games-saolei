<script setup lang="ts">
import { onLaunch, onShow } from '@dcloudio/uni-app'
import { audioManager } from '@/core/audioManager'

onLaunch(() => {
  audioManager.init()
})

onShow(() => {
  // Audio resumes safely on user interaction
})
</script>

<style lang="scss">
page {
  width: 100%;
  height: 100%;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue', sans-serif;
  color: #2c3e50;
  background-color: #eef9f2;
  user-select: none;
}

/* #ifdef H5 */
body {
  background-color: #dfece5;
}
uni-app,
#app {
  max-width: 430px;
  margin: 0 auto;
  min-height: 100vh;
  box-shadow: 0 0 36px rgba(32, 68, 52, 0.14);
  overflow: hidden;
}
/* #endif */

.bg-pat-dots {
  background-image: radial-gradient(rgba(62, 178, 24, 0.12) 4rpx, transparent 4rpx);
  background-size: 36rpx 36rpx;
}

.bg-pat-paws {
  background-image:
    radial-gradient(rgba(255, 138, 43, 0.13) 6rpx, transparent 6rpx),
    radial-gradient(rgba(255, 138, 43, 0.1) 3rpx, transparent 3rpx);
  background-size: 56rpx 56rpx;
  background-position: 0 0, 14rpx -12rpx;
}

.bg-pat-clean {
  background-image: none;
}
</style>
