<script setup lang="ts">
import { computed, onUnmounted, ref, shallowRef, watch } from 'vue'
import AppIcon from '../AppIcon.vue'
import mascotImg from '../../assets/login-mascot.png'
import type { MascotMood, SeasonConfig } from '../../composables/useLoginSeason'

const props = defineProps<{
  seasonConfig: SeasonConfig
  mood: MascotMood
  pointerX: number
  pointerY: number
}>()

interface BurstParticle {
  id: number
  icon: string
  dx: number
  delay: number
  scale: number
}

const hopping = shallowRef(false)
const tapIndex = shallowRef(-1)
const tapActive = shallowRef(false)
const particles = ref<BurstParticle[]>([])

let tapResetTimer: ReturnType<typeof setTimeout> | null = null
let particleSeq = 0

/** 切换季节时重置临时戳一戳台词，立刻展示新季节问候 */
watch(
  () => props.seasonConfig.id,
  () => {
    tapActive.value = false
    tapIndex.value = -1
    if (tapResetTimer) {
      clearTimeout(tapResetTimer)
      tapResetTimer = null
    }
  },
)

/** 表单交互状态优先于闲置问候，让小肥鱼对登录过程有真实回应 */
const speechText = computed(() => {
  if (props.mood === 'submitting') return '正在帮你开门，马上就好！'
  if (props.mood === 'error') return '咦，好像哪里不太对，再检查一下？'
  if (props.mood === 'password') return '我乖乖转过头，绝不偷看密码～'
  if (props.mood === 'account') return '嗯嗯，我在等你回来呢。'
  if (tapActive.value && tapIndex.value >= 0) {
    const lines = props.seasonConfig.tapLines
    return lines[tapIndex.value % lines.length] ?? props.seasonConfig.greeting
  }
  return props.seasonConfig.greeting
})

const parallaxStyle = computed(() => {
  const tx = (props.pointerX * 5).toFixed(2)
  const ty = (props.pointerY * 4).toFixed(2)
  const rot = (props.pointerX * 2.2).toFixed(2)
  return {
    transform: `translate3d(${tx}px, ${ty}px, 0) rotate(${rot}deg)`,
  }
})

function handlePet() {
  hopping.value = true
  tapActive.value = true
  tapIndex.value += 1

  // 每次轻戳生成 3 枚轻盈上升的 SVG 互动粒子，动画结束后自动回收
  const seasonIcon = props.seasonConfig.icon
  const icons = ['heart', 'sparkles', seasonIcon]
  const batch: BurstParticle[] = icons.map((icon, idx) => ({
    id: ++particleSeq,
    icon,
    dx: (idx - 1) * 34 + (Math.random() * 14 - 7),
    delay: idx * 70,
    scale: idx === 0 ? 1.05 : 0.9,
  }))
  particles.value = [...particles.value.slice(-6), ...batch]

  if (tapResetTimer) clearTimeout(tapResetTimer)
  tapResetTimer = setTimeout(() => {
    tapActive.value = false
    tapResetTimer = null
  }, 4600)
}

function clearParticle(id: number) {
  particles.value = particles.value.filter((item) => item.id !== id)
}

onUnmounted(() => {
  if (tapResetTimer) clearTimeout(tapResetTimer)
})
</script>

<template>
  <div
    class="mascot-stage"
    :class="`mood-${mood}`"
  >
    <div class="mascot-visual">
      <div
        class="mascot-orbit-ring"
        aria-hidden="true"
      />
      <div
        class="mascot-orbit"
        aria-hidden="true"
      />
      <div
        class="mascot-shadow"
        aria-hidden="true"
      />

      <!-- 轻戳互动产生的浮动图标粒子 -->
      <div
        class="mascot-particles"
        aria-hidden="true"
      >
        <span
          v-for="p in particles"
          :key="p.id"
          class="mascot-particle"
          :style="{
            '--dx': `${p.dx}px`,
            '--scale': String(p.scale),
            animationDelay: `${p.delay}ms`,
          }"
          @animationend="clearParticle(p.id)"
        >
          <AppIcon
            :name="p.icon"
            :size="15"
          />
        </span>
      </div>

      <button
        type="button"
        class="mascot-trigger"
        :style="parallaxStyle"
        aria-label="和小肥鱼打招呼"
        title="点一点小肥鱼"
        @click="handlePet"
      >
        <span
          class="mascot-rig"
          :class="{ 'is-hopping': hopping }"
          @animationend="hopping = false"
        >
          <img
            :src="mascotImg"
            alt="小肥鱼，蓝发鲸鱼娘陪伴角色"
            class="mascot-img"
            draggable="false"
          >
        </span>
        <span
          v-if="mood === 'password'"
          class="mascot-shy-badge"
          aria-hidden="true"
        >
          <AppIcon
            name="lock"
            :size="12"
          />
        </span>
      </button>
    </div>

    <div class="mascot-meta">
      <div
        class="mascot-speech"
        aria-live="polite"
      >
        <Transition
          name="speech-fade"
          mode="out-in"
        >
          <span :key="speechText">{{ speechText }}</span>
        </Transition>
      </div>
      <div class="mascot-caption">
        <span>LITTLE FISH, LITTLE DAYS</span>
        <p>小肥鱼一直在这里 · 轻点打个招呼</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mascot-stage {
  position: relative;
  display: flex;
  align-items: flex-end;
  gap: 18px;
  min-height: 215px;
  margin-top: auto;
  padding-top: 20px;
}

.mascot-visual {
  position: relative;
  width: 204px;
  height: 204px;
  flex-shrink: 0;
}

.mascot-orbit {
  position: absolute;
  left: 16px;
  bottom: 12px;
  width: 168px;
  height: 168px;
  border-radius: 50%;
  background: radial-gradient(circle at 38% 32%, var(--season-orbit, rgba(154, 188, 255, 0.22)), rgba(28, 46, 74, 0.38) 72%);
  transition: background 0.6s ease;
}

.mascot-orbit-ring {
  position: absolute;
  left: 4px;
  bottom: 0;
  width: 192px;
  height: 192px;
  border-radius: 50%;
  border: 1px dashed var(--season-orbit-ring, rgba(198, 218, 255, 0.34));
  animation: orbit-spin 34s linear infinite;
  transition: border-color 0.6s ease;
}

.mascot-shadow {
  position: absolute;
  left: 48px;
  bottom: 8px;
  width: 106px;
  height: 16px;
  border-radius: 50%;
  background: rgba(6, 13, 25, 0.42);
  filter: blur(7px);
  animation: shadow-breathe 4.4s ease-in-out infinite;
}

.mascot-trigger {
  position: relative;
  z-index: 2;
  display: block;
  width: 204px;
  height: 204px;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

.mascot-trigger:focus-visible {
  outline: 2px solid var(--season-accent, #c4d8ff);
  outline-offset: 4px;
  border-radius: 28px;
}

.mascot-rig {
  display: block;
  width: 100%;
  height: 100%;
  transform-origin: 50% 88%;
  animation: mascot-breathe 4.4s ease-in-out infinite;
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), filter 0.35s ease;
}

.mascot-img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  user-select: none;
  filter: drop-shadow(0 12px 18px rgba(7, 15, 29, 0.32));
  transition: filter 0.25s ease;
}

.mascot-trigger:hover .mascot-img {
  filter: drop-shadow(0 16px 24px rgba(7, 15, 29, 0.42)) brightness(1.04);
}

/* 表单互动姿态 */
.mood-account .mascot-rig {
  animation: mascot-attentive 3.6s ease-in-out infinite;
}

.mood-password .mascot-rig {
  animation: mascot-shy 3.8s ease-in-out infinite;
}

.mood-submitting .mascot-rig {
  animation: mascot-busy 0.9s ease-in-out infinite;
}

.mood-error .mascot-rig {
  animation: mascot-wiggle 0.56s ease-in-out 1;
}

/* 轻戳回弹动画优先触发 */
.mascot-rig.is-hopping {
  animation: mascot-hop 0.62s cubic-bezier(0.28, 0.84, 0.42, 1) 1;
}

.mascot-shy-badge {
  position: absolute;
  top: 28px;
  right: 18px;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: #102136;
  background: var(--season-accent, #c4d8ff);
  box-shadow: 0 6px 16px rgba(8, 16, 30, 0.35);
  animation: badge-pop 0.26s cubic-bezier(0.22, 1, 0.36, 1);
}

.mascot-particles {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 3;
}

.mascot-particle {
  position: absolute;
  left: 50%;
  top: 38%;
  color: var(--season-accent, #c4d8ff);
  animation: particle-rise 0.95s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.mascot-meta {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding-bottom: 24px;
  min-width: 0;
}

.mascot-speech {
  position: relative;
  display: inline-flex;
  align-items: center;
  min-height: 40px;
  max-width: 270px;
  padding: 10px 15px;
  color: #e6eeff;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(10px);
  border-radius: 16px 16px 16px 4px;
  font-size: 12px;
  line-height: 1.5;
  box-shadow: 0 10px 26px rgba(7, 15, 30, 0.22);
}

.mascot-caption > span {
  display: block;
  font-size: 9px;
  letter-spacing: 1.7px;
  color: rgba(214, 226, 248, 0.72);
}

.mascot-caption p {
  margin: 6px 0 0;
  font-size: 12.5px;
  color: rgba(240, 245, 255, 0.92);
}

.speech-fade-enter-active,
.speech-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.speech-fade-enter-from {
  opacity: 0;
  transform: translateY(4px);
}

.speech-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

@keyframes orbit-spin {
  to { transform: rotate(360deg); }
}

@keyframes mascot-breathe {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1, 1) rotate(-0.8deg); }
  50% { transform: translate3d(0, -6px, 0) scale(0.99, 1.018) rotate(1.1deg); }
}

@keyframes mascot-attentive {
  0%, 100% { transform: translate3d(2px, -2px, 0) rotate(-2.2deg) scale(1.01); }
  50% { transform: translate3d(4px, -6px, 0) rotate(-3.2deg) scale(1.02); }
}

@keyframes mascot-shy {
  0%, 100% { transform: translate3d(-4px, 2px, 0) rotate(5.2deg) scale(0.975); }
  50% { transform: translate3d(-6px, -2px, 0) rotate(6.4deg) scale(0.985); }
}

@keyframes mascot-busy {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1.03, 0.96); }
  45% { transform: translate3d(0, -10px, 0) scale(0.97, 1.04) rotate(-1.5deg); }
}

@keyframes mascot-wiggle {
  0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
  20% { transform: translate3d(-5px, -2px, 0) rotate(-4deg); }
  45% { transform: translate3d(5px, -2px, 0) rotate(4deg); }
  70% { transform: translate3d(-3px, 0, 0) rotate(-2deg); }
}

@keyframes mascot-hop {
  0% { transform: translate3d(0, 0, 0) scale(1, 1); }
  18% { transform: translate3d(0, 4px, 0) scale(1.07, 0.91); }
  48% { transform: translate3d(0, -16px, 0) scale(0.95, 1.06) rotate(-3deg); }
  74% { transform: translate3d(0, 2px, 0) scale(1.03, 0.97) rotate(1.5deg); }
  100% { transform: translate3d(0, 0, 0) scale(1, 1); }
}

@keyframes shadow-breathe {
  0%, 100% { transform: scaleX(1); opacity: 0.42; }
  50% { transform: scaleX(0.88); opacity: 0.28; }
}

@keyframes badge-pop {
  from { opacity: 0; transform: scale(0.5); }
  to { opacity: 1; transform: scale(1); }
}

@keyframes particle-rise {
  0% {
    opacity: 0;
    transform: translate3d(0, 0, 0) scale(0.4);
  }
  22% {
    opacity: 1;
    transform: translate3d(calc(var(--dx) * 0.4), -18px, 0) scale(var(--scale));
  }
  100% {
    opacity: 0;
    transform: translate3d(var(--dx), -66px, 0) scale(calc(var(--scale) * 0.72));
  }
}

@media (max-width: 1050px) {
  .mascot-visual,
  .mascot-trigger {
    width: 176px;
    height: 176px;
  }

  .mascot-orbit {
    width: 146px;
    height: 146px;
    left: 12px;
  }

  .mascot-orbit-ring {
    width: 168px;
    height: 168px;
    left: 1px;
  }

  .mascot-shadow {
    left: 38px;
    width: 94px;
  }
}

@media (max-width: 760px) {
  .mascot-stage {
    position: absolute;
    right: 14px;
    bottom: 8px;
    min-height: 0;
    padding-top: 0;
    gap: 0;
  }

  .mascot-visual,
  .mascot-trigger {
    width: 126px;
    height: 126px;
  }

  .mascot-orbit {
    width: 102px;
    height: 102px;
    left: 12px;
    bottom: 8px;
  }

  .mascot-orbit-ring {
    width: 118px;
    height: 118px;
    left: 4px;
    bottom: 0;
  }

  .mascot-shadow {
    left: 28px;
    width: 68px;
    bottom: 6px;
  }

  .mascot-meta {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mascot-orbit-ring,
  .mascot-rig,
  .mascot-shadow {
    animation: none !important;
  }

  .mascot-trigger {
    transition: none;
  }
}
</style>
