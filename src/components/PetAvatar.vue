<template>
  <view
    class="pet-avatar"
    :class="{
      'is-breathing': breathing && !acting,
      'is-acting': acting
    }"
    :style="{ width: sizeRpx + 'rpx', height: sizeRpx + 'rpx' }"
    @tap="onTap"
  >
    <image
      class="pet-layer pet-idle"
      :class="{ hidden: activeFrame !== 'idle' }"
      :src="staticAsset(`pets/pet_${petId}.png`)"
      mode="aspectFit"
    />
    <image
      v-if="hasBlinkFrame"
      class="pet-layer"
      :class="{ visible: activeFrame === 'blink' }"
      :src="staticAsset(`pets/pet_${petId}_blink.png`)"
      mode="aspectFit"
    />
    <image
      class="pet-layer"
      :class="{ visible: activeFrame === 'act' }"
      :src="staticAsset(`pets/pet_${petId}_act.png`)"
      mode="aspectFit"
    />
    <!-- Pure CSS sparkle/heart particles on interact -->
    <view v-if="showParticles" class="pet-particles">
      <text v-for="i in 6" :key="i" class="p-star" :class="`p-${i}`">✦</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { staticAsset } from '@/core/assetPath'
import { PET_SKINS } from '@/core/config'

const props = withDefaults(
  defineProps<{
    petId: string
    sizeRpx?: number
    breathing?: boolean
    interactive?: boolean
    forceAct?: boolean
  }>(),
  {
    sizeRpx: 140,
    breathing: true,
    interactive: false,
    forceAct: false
  }
)

const emit = defineEmits<{ (e: 'poke'): void }>()

const activeFrame = ref<'idle' | 'blink' | 'act'>('idle')
const acting = ref(false)
const showParticles = ref(false)

const hasBlinkFrame = computed(() => {
  return !!PET_SKINS.find((p) => p.id === props.petId)?.hasBlink
})

let blinkTimer: ReturnType<typeof setTimeout> | null = null
let innerTimer: ReturnType<typeof setTimeout> | null = null
let actTimer: ReturnType<typeof setTimeout> | null = null

function clearTimers() {
  if (blinkTimer) clearTimeout(blinkTimer)
  if (innerTimer) clearTimeout(innerTimer)
  if (actTimer) clearTimeout(actTimer)
}

function scheduleBlink() {
  const delay = 2200 + Math.floor(Math.random() * 2200) // 2.2s ~ 4.4s
  blinkTimer = setTimeout(() => {
    if (!acting.value && hasBlinkFrame.value) {
      activeFrame.value = 'blink'
      const doubleBlink = Math.random() < 0.3
      innerTimer = setTimeout(() => {
        if (acting.value) return
        activeFrame.value = 'idle'
        if (doubleBlink) {
          innerTimer = setTimeout(() => {
            if (acting.value) return
            activeFrame.value = 'blink'
            innerTimer = setTimeout(() => {
              if (!acting.value) activeFrame.value = 'idle'
              scheduleBlink()
            }, 130)
          }, 110)
        } else {
          scheduleBlink()
        }
      }, 145)
    } else {
      scheduleBlink()
    }
  }, delay)
}

function triggerAct() {
  if (actTimer) clearTimeout(actTimer)
  acting.value = true
  activeFrame.value = 'act'
  showParticles.value = true
  actTimer = setTimeout(() => {
    acting.value = false
    activeFrame.value = 'idle'
    showParticles.value = false
  }, 900)
}

function onTap() {
  if (!props.interactive) return
  triggerAct()
  emit('poke')
}

watch(
  () => props.forceAct,
  (val) => {
    if (val) triggerAct()
  }
)

defineExpose({ triggerAct })

onMounted(() => {
  scheduleBlink()
})

onBeforeUnmount(() => {
  clearTimers()
})
</script>

<style lang="scss" scoped>
.pet-avatar {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  transform-origin: center bottom;
}

.pet-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  transition: opacity 160ms ease;
  pointer-events: none;

  &.pet-idle {
    opacity: 1;
  }

  &.pet-idle.hidden {
    opacity: 0;
  }

  &.visible {
    opacity: 1;
  }
}

.is-breathing {
  animation: pet-breathe 2.6s ease-in-out infinite;
}

.is-acting {
  animation: pet-act-bounce 0.9s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes pet-breathe {
  0%, 100% {
    transform: translateY(0) scale(1, 1);
  }
  50% {
    transform: translateY(-6rpx) scale(1.02, 0.98);
  }
}

@keyframes pet-act-bounce {
  0% {
    transform: scale(1, 1) rotate(0deg);
  }
  20% {
    transform: scale(1.12, 0.88) rotate(-4deg);
  }
  45% {
    transform: scale(0.95, 1.08) translateY(-14rpx) rotate(-4deg);
  }
  75% {
    transform: scale(1.03, 0.97) rotate(-2deg);
  }
  100% {
    transform: scale(1, 1) rotate(0deg);
  }
}

.pet-particles {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.p-star {
  position: absolute;
  left: 50%;
  top: 40%;
  font-size: 24rpx;
  color: #ffd426;
  text-shadow: 0 2rpx 6rpx rgba(255, 138, 43, 0.6);
  opacity: 0;
  animation: star-burst 0.85s ease-out forwards;
}

.p-1 { --dx: -60rpx; --dy: -65rpx; }
.p-2 { --dx: 62rpx; --dy: -60rpx; }
.p-3 { --dx: -75rpx; --dy: -10rpx; }
.p-4 { --dx: 75rpx; --dy: -15rpx; }
.p-5 { --dx: -30rpx; --dy: -85rpx; color: #ff5d8f; }
.p-6 { --dx: 34rpx; --dy: -82rpx; color: #ff5d8f; }

@keyframes star-burst {
  0% {
    transform: translate(-50%, -50%) scale(0.4);
    opacity: 1;
  }
  100% {
    transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(1.15);
    opacity: 0;
  }
}
</style>
