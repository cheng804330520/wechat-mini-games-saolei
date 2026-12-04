<template>
  <view
    class="home-page"
    :class="`bg-pat-${store.bgPattern}`"
    :style="{ backgroundColor: currentBgColor }"
  >
    <!-- Top bar aligned with WeChat menu capsule -->
    <view
      class="top-bar"
      :style="{
        paddingTop: capsule.top + 'px',
        paddingRight: capsule.rightGap + 'px'
      }"
    >
      <view class="top-left" :style="{ height: capsule.height + 'px' }">
        <view class="icon-pill" @tap="openModal('settings')">⚙️</view>
        <view class="stat-pill">
          <text class="stat-icon">🪙</text>
          <text class="stat-val">{{ store.coins }}</text>
        </view>
        <view class="stat-pill energy-pill" @tap="openModal('energy')">
          <text class="stat-icon">⚡</text>
          <text class="stat-val">{{ store.energy }}/{{ MAX_ENERGY }}</text>
          <text class="plus-tag">+</text>
        </view>
      </view>
    </view>

    <!-- Floating side jelly buttons -->
    <view class="side-dock left-dock">
      <view class="jelly-btn btn-pink" @tap="openModal('skins')">
        <text class="j-ico">🎨</text>
        <text class="j-txt">皮肤</text>
        <view class="j-badge">8</view>
      </view>
      <view class="jelly-btn btn-orange" @tap="onEntryReward">
        <text class="j-ico">🎁</text>
        <text class="j-txt">入口有奖</text>
        <view v-if="!store.claimedEntryReward" class="j-dot" />
      </view>
    </view>

    <view class="side-dock right-dock">
      <view class="jelly-btn btn-yellow" @tap="openModal('rank')">
        <text class="j-ico">🏆</text>
        <text class="j-txt">排行榜</text>
      </view>
      <view class="jelly-btn btn-blue" @tap="openModal('online')">
        <text class="j-ico">⏳</text>
        <text class="j-txt">在线奖励</text>
      </view>
      <view class="jelly-btn btn-purple" @tap="startDaily">
        <text class="j-ico">📅</text>
        <text class="j-txt">每日挑战</text>
      </view>
    </view>

    <!-- Center hero focus -->
    <view class="hero-center">
      <view class="streak-badge">
        <text>🔥 连胜 {{ store.streak }}/3 送体力 ⚡+2</text>
      </view>

      <view class="game-title">
        <text class="t-c1">猫猫</text>
        <text class="t-c2">藏哪</text>
        <text class="t-c3">啦</text>
      </view>

      <view class="hero-pet-stage">
        <view class="pet-halo" />
        <PetAvatar
          :pet-id="store.equippedPet"
          :size-rpx="300"
          :breathing="true"
          :interactive="true"
          @poke="onPokePet"
        />
      </view>

      <view class="cta-wrap">
        <view class="play-btn" @tap="startMainLevel">
          <view class="play-gloss" />
          <text class="play-text">第 {{ store.currentLevel }} 关 (⚡-2)</text>
        </view>
        <view class="progress-pill">
          <text>已通关 {{ store.clearedCount }} / 100 关</text>
        </view>
      </view>
    </view>

    <!-- Modals -->
    <view v-if="activeModal" class="modal-mask" @tap="activeModal = ''">
      <!-- Skins & Theme Modal -->
      <view v-if="activeModal === 'skins'" class="modal-card wide-card" @tap.stop>
        <view class="modal-header">
          <text class="modal-title">🎨 萌宠与主题装扮</text>
          <text class="modal-close" @tap="activeModal = ''">×</text>
        </view>
        <scroll-view scroll-y class="skin-scroll">
          <view class="section-lbl">8 款 3D 动态萌宠（余额 🪙 {{ store.coins }}）</view>
          <view class="skin-grid">
            <view
              v-for="pet in PET_SKINS"
              :key="pet.id"
              class="skin-item"
              :class="{ equipped: store.equippedPet === pet.id }"
              @tap="selectPet(pet.id, pet.price)"
            >
              <image class="skin-thumb" :src="staticAsset(`pets/pet_${pet.id}.png`)" mode="aspectFit" />
              <text class="skin-name">{{ pet.name }}</text>
              <text class="skin-tag">
                {{ store.equippedPet === pet.id ? '使用中' : store.ownedPets.includes(pet.id) ? '已拥有' : `🪙 ${pet.price}` }}
              </text>
            </view>
          </view>

          <view class="section-lbl">6 套奶油底色</view>
          <view class="theme-row">
            <view
              v-for="t in BG_THEMES"
              :key="t.id"
              class="theme-dot"
              :class="{ active: store.bgTheme === t.id }"
              :style="{ backgroundColor: t.color }"
              @tap="store.setBgTheme(t.id)"
            />
          </view>

          <view class="section-lbl">3 套柔和底纹</view>
          <view class="pat-row">
            <view
              v-for="p in BG_PATTERNS"
              :key="p.id"
              class="pat-chip"
              :class="{ active: store.bgPattern === p.id }"
              @tap="store.setBgPattern(p.id)"
            >
              {{ p.name }}
            </view>
          </view>
        </scroll-view>
      </view>

      <!-- Online Rewards Modal -->
      <view v-if="activeModal === 'online'" class="modal-card" @tap.stop>
        <view class="modal-header">
          <text class="modal-title">⏳ 在线时长奖励</text>
          <text class="modal-close" @tap="activeModal = ''">×</text>
        </view>
        <view class="online-list">
          <view v-for="item in ONLINE_REWARDS" :key="item.minutes" class="online-row">
            <view>
              <text class="ol-title">在线满 {{ item.label }}</text>
              <text class="ol-sub">🪙+{{ item.coins }}  ⚡+{{ item.energy }}</text>
            </view>
            <view
              class="ol-btn"
              :class="{
                claimed: store.claimedOnlineMins.includes(item.minutes),
                ready: !store.claimedOnlineMins.includes(item.minutes) && store.onlineMinutes >= item.minutes
              }"
              @tap="claimOnline(item.minutes, item.coins, item.energy)"
            >
              {{ store.claimedOnlineMins.includes(item.minutes) ? '已领' : store.onlineMinutes >= item.minutes ? '领取' : '未满' }}
            </view>
          </view>
        </view>
      </view>

      <!-- Leaderboard Modal -->
      <view v-if="activeModal === 'rank'" class="modal-card" @tap.stop>
        <view class="modal-header">
          <text class="modal-title">🏆 萌宠推理榜</text>
          <text class="modal-close" @tap="activeModal = ''">×</text>
        </view>
        <view class="rank-list">
          <view class="rank-row me">
            <text class="r-no">我</text>
            <text class="r-name">当前进度</text>
            <text class="r-val">第 {{ store.clearedCount }} 关</text>
          </view>
          <view class="rank-row"><text class="r-no">1</text><text class="r-name">橘猫大侦探</text><text class="r-val">128 关</text></view>
          <view class="rank-row"><text class="r-no">2</text><text class="r-name">柴犬不迷路</text><text class="r-val">96 关</text></view>
          <view class="rank-row"><text class="r-no">3</text><text class="r-name">奶糖兔兔</text><text class="r-val">74 关</text></view>
        </view>
      </view>

      <!-- Settings Modal -->
      <view v-if="activeModal === 'settings'" class="modal-card" @tap.stop>
        <view class="modal-header">
          <text class="modal-title">⚙️ 游戏设置</text>
          <text class="modal-close" @tap="activeModal = ''">×</text>
        </view>
        <view class="set-row">
          <text>背景音乐</text>
          <switch :checked="store.bgmOn" color="#62DF35" @change="toggleBgm" />
        </view>
        <view class="set-row">
          <text>游戏音效</text>
          <switch :checked="store.sfxOn" color="#62DF35" @change="toggleSfx" />
        </view>
        <view class="set-row">
          <text>色盲几何纹路模式</text>
          <switch :checked="store.colorblind" color="#62DF35" @change="store.toggleColorblind()" />
        </view>
      </view>

      <!-- Energy Top-up Modal -->
      <view v-if="activeModal === 'energy'" class="modal-card" @tap.stop>
        <view class="modal-header">
          <text class="modal-title">⚡ 补充体力</text>
          <text class="modal-close" @tap="activeModal = ''">×</text>
        </view>
        <view class="energy-desc">每 5 分钟自然恢复 1 点体力，连胜 3 关额外送 ⚡+2！</view>
        <view class="ad-btn" @tap="watchAdForEnergy">🎬 看视频领体力 ⚡+6</view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { usePlayerStore } from '@/stores/playerStore'
import { BG_PATTERNS, BG_THEMES, MAX_ENERGY, ONLINE_REWARDS, PET_SKINS } from '@/core/config'
import { getCapsuleLayout, showRewardedAd, vibrate } from '@/platform/platformSdk'
import { audioManager } from '@/core/audioManager'
import { staticAsset } from '@/core/assetPath'
import PetAvatar from '@/components/PetAvatar.vue'

const store = usePlayerStore()
const capsule = ref(getCapsuleLayout())
const activeModal = ref('')

const currentBgColor = computed(() => {
  return BG_THEMES.find((t) => t.id === store.bgTheme)?.color || '#EEF9F2'
})

function openModal(name: string) {
  vibrate('light')
  activeModal.value = name
}

function onPokePet() {
  vibrate('light')
  const skin = PET_SKINS.find((p) => p.id === store.equippedPet)
  audioManager.playSfx(skin?.sfx || 'sfx_pet_cat')
}

function startMainLevel() {
  store.syncEnergy()
  if (!store.consumeEnergyForLevel()) {
    activeModal.value = 'energy'
    return
  }
  vibrate('medium')
  uni.navigateTo({ url: `/pages/game/game?level=${store.currentLevel}` })
}

function startDaily() {
  vibrate('medium')
  uni.navigateTo({ url: '/pages/game/game?mode=daily' })
}

function selectPet(id: string, price: number) {
  if (store.buyOrEquipPet(id, price)) {
    vibrate('light')
    audioManager.playSfx('sfx_coin')
  } else {
    uni.showToast({ title: '金币不足，通关可赚取金币哦~', icon: 'none' })
  }
}

function claimOnline(mins: number, coins: number, energy: number) {
  if (store.claimedOnlineMins.includes(mins)) return
  if (store.onlineMinutes < mins) {
    uni.showToast({ title: `还差 ${mins - store.onlineMinutes} 分钟即可领取`, icon: 'none' })
    return
  }
  store.claimOnlineReward(mins, coins, energy)
  audioManager.playSfx('sfx_coin')
  uni.showToast({ title: `领取成功 🪙+${coins} ⚡+${energy}`, icon: 'none' })
}

function onEntryReward() {
  if (store.claimEntryReward()) {
    audioManager.playSfx('sfx_coin')
    uni.showToast({ title: '入口有奖 🪙+30 ⚡+4 已到账！', icon: 'none' })
  } else {
    uni.showToast({ title: '今日入口奖励已领取，明天再来吧~', icon: 'none' })
  }
}

async function watchAdForEnergy() {
  const ok = await showRewardedAd('energy')
  if (ok) {
    store.addEnergy(6)
    audioManager.playSfx('sfx_coin')
    activeModal.value = ''
    uni.showToast({ title: '体力 +6 已到账！', icon: 'none' })
  }
}

function toggleBgm(e: any) {
  store.bgmOn = !!e.detail.value
  audioManager.bgmEnabled = store.bgmOn
  if (store.bgmOn) audioManager.playBgm('bgm_home')
  else audioManager.stopBgm()
  store.save()
}

function toggleSfx(e: any) {
  store.sfxOn = !!e.detail.value
  audioManager.sfxEnabled = store.sfxOn
  store.save()
}

onShow(() => {
  store.syncEnergy()
  audioManager.bgmEnabled = store.bgmOn
  audioManager.sfxEnabled = store.sfxOn
})

function preloadAllPetImages() {
  // #ifdef H5
  const files: string[] = []
  for (const p of PET_SKINS) {
    files.push(`pets/pet_${p.id}.png`, `pets/pet_${p.id}_act.png`)
    if (p.hasBlink) files.push(`pets/pet_${p.id}_blink.png`)
  }
  for (const f of files) {
    const img = new Image()
    img.src = staticAsset(f)
  }
  // #endif
}

onMounted(() => {
  capsule.value = getCapsuleLayout()
  preloadAllPetImages()
})
</script>

<style lang="scss" scoped>
.home-page {
  position: relative;
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding-bottom: env(safe-area-inset-bottom);
  box-sizing: border-box;
}

.top-bar {
  padding-left: 24rpx;
  z-index: 10;
}

.top-left {
  display: flex;
  align-items: center;
  gap: 14rpx;
}

.icon-pill,
.stat-pill {
  height: 60rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 6rpx 14rpx rgba(42, 92, 68, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 20rpx;
  font-size: 26rpx;
  font-weight: 700;
}

.icon-pill {
  width: 60rpx;
  padding: 0;
  font-size: 32rpx;
}

.stat-icon {
  margin-right: 6rpx;
}

.plus-tag {
  margin-left: 8rpx;
  width: 34rpx;
  height: 34rpx;
  border-radius: 50%;
  background: #62df35;
  color: #fff;
  font-size: 26rpx;
  line-height: 34rpx;
  text-align: center;
}

.side-dock {
  position: absolute;
  top: 230rpx;
  display: flex;
  flex-direction: column;
  gap: 22rpx;
  z-index: 9;
}

.left-dock { left: 22rpx; }
.right-dock { right: 22rpx; }

.jelly-btn {
  position: relative;
  width: 106rpx;
  height: 106rpx;
  border-radius: 28rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #fff;
  box-shadow: 0 10rpx 18rpx rgba(0, 0, 0, 0.12), inset 0 6rpx 8rpx rgba(255, 255, 255, 0.45);
  border-bottom: 8rpx solid rgba(0, 0, 0, 0.18);

  .j-ico { font-size: 38rpx; line-height: 1.1; }
  .j-txt { font-size: 20rpx; font-weight: 700; margin-top: 4rpx; }
}

.btn-pink { background: #ff5d8f; border-bottom-color: #db2763; }
.btn-orange { background: #ff8a2b; border-bottom-color: #d95b00; }
.btn-yellow { background: #ffd426; border-bottom-color: #df9f00; color: #5c3a00; }
.btn-blue { background: #38bdf8; border-bottom-color: #0284c7; }
.btn-purple { background: #a86bff; border-bottom-color: #7c3aed; }

.j-badge {
  position: absolute;
  top: -10rpx;
  right: -10rpx;
  min-width: 36rpx;
  height: 36rpx;
  border-radius: 999rpx;
  background: #ff3b30;
  color: #fff;
  font-size: 20rpx;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 3rpx solid #fff;
}

.j-dot {
  position: absolute;
  top: -4rpx;
  right: -4rpx;
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
  background: #ff3b30;
  border: 3rpx solid #fff;
}

.hero-center {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-bottom: 40rpx;
}

.streak-badge {
  padding: 10rpx 28rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.9);
  color: #d95b00;
  font-size: 24rpx;
  font-weight: 700;
  box-shadow: 0 6rpx 16rpx rgba(217, 91, 0, 0.14);
  margin-bottom: 20rpx;
}

.game-title {
  font-size: 76rpx;
  font-weight: 900;
  letter-spacing: 6rpx;
  text-shadow: 0 6rpx 0 #ffffff, 0 12rpx 20rpx rgba(42, 92, 68, 0.16);
  margin-bottom: 24rpx;

  .t-c1 { color: #ff8a2b; }
  .t-c2 { color: #3eb218; }
  .t-c3 { color: #ff5d8f; }
}

.hero-pet-stage {
  position: relative;
  width: 340rpx;
  height: 340rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 36rpx;
}

.pet-halo {
  position: absolute;
  width: 280rpx;
  height: 280rpx;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0));
}

.cta-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20rpx;
}

.play-btn {
  position: relative;
  width: 440rpx;
  height: 112rpx;
  border-radius: 999rpx;
  background: linear-gradient(180deg, #74eb48, #4ec924);
  border-bottom: 10rpx solid #349812;
  box-shadow: 0 14rpx 28rpx rgba(62, 178, 24, 0.34);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;

  &:active {
    transform: translateY(4rpx);
  }
}

.play-gloss {
  position: absolute;
  top: 8rpx;
  left: 36rpx;
  right: 36rpx;
  height: 34rpx;
  border-radius: 999rpx;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.55), rgba(255, 255, 255, 0));
}

.play-text {
  color: #ffffff;
  font-size: 38rpx;
  font-weight: 900;
  text-shadow: 0 3rpx 6rpx rgba(28, 102, 8, 0.4);
}

.progress-pill {
  padding: 10rpx 30rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.78);
  font-size: 24rpx;
  font-weight: 600;
  color: #4f6b5c;
}

/* Modal styles */
.modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(20, 32, 26, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 99;
}

.modal-card {
  width: 620rpx;
  background: #ffffff;
  border-radius: 36rpx;
  padding: 32rpx;
  box-shadow: 0 20rpx 48rpx rgba(0, 0, 0, 0.22);
  box-sizing: border-box;
}

.wide-card {
  width: 670rpx;
  max-height: 78vh;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.modal-title { font-size: 34rpx; font-weight: 800; }
.modal-close { font-size: 36rpx; color: #8c9ba5; padding: 8rpx; }

.skin-scroll { max-height: 62vh; }
.section-lbl { font-size: 26rpx; font-weight: 700; color: #5c7066; margin: 18rpx 0 12rpx; }

.skin-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14rpx;
}

.skin-item {
  border-radius: 22rpx;
  padding: 12rpx 6rpx;
  background: #f5f9f7;
  border: 4rpx solid transparent;
  display: flex;
  flex-direction: column;
  align-items: center;

  &.equipped {
    border-color: #62df35;
    background: #eefbe9;
  }
}

.skin-thumb { width: 96rpx; height: 96rpx; }
.skin-name { font-size: 22rpx; font-weight: 700; margin-top: 4rpx; }
.skin-tag { font-size: 20rpx; color: #d95b00; font-weight: 700; margin-top: 2rpx; }

.theme-row { display: flex; gap: 20rpx; }
.theme-dot {
  width: 68rpx;
  height: 68rpx;
  border-radius: 50%;
  border: 6rpx solid #e2ece7;
  &.active { border-color: #62df35; transform: scale(1.1); }
}

.pat-row { display: flex; gap: 16rpx; }
.pat-chip {
  padding: 12rpx 24rpx;
  border-radius: 999rpx;
  background: #f2f6f4;
  font-size: 24rpx;
  font-weight: 600;
  &.active { background: #62df35; color: #fff; }
}

.online-list, .rank-list { display: flex; flex-direction: column; gap: 16rpx; }
.online-row, .rank-row, .set-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18rpx 22rpx;
  border-radius: 22rpx;
  background: #f6faf8;
}

.ol-title { font-size: 28rpx; font-weight: 700; display: block; }
.ol-sub { font-size: 22rpx; color: #d95b00; font-weight: 600; }
.ol-btn {
  padding: 10rpx 26rpx;
  border-radius: 999rpx;
  background: #d9e4df;
  color: #6c7d75;
  font-size: 24rpx;
  font-weight: 700;
  &.ready { background: #62df35; color: #fff; }
  &.claimed { background: #eef2f0; color: #9aa8a1; }
}

.rank-row.me { background: #eefbe9; border: 2rpx solid #62df35; }
.r-no { font-weight: 900; width: 60rpx; color: #ff8a2b; }
.r-name { flex: 1; font-weight: 700; }
.r-val { font-weight: 800; color: #3eb218; }

.energy-desc { font-size: 26rpx; color: #5c7066; line-height: 1.6; margin-bottom: 26rpx; }
.ad-btn {
  height: 88rpx;
  border-radius: 999rpx;
  background: linear-gradient(180deg, #ff9d3b, #ff7a14);
  border-bottom: 6rpx solid #c95200;
  color: #fff;
  font-size: 30rpx;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
