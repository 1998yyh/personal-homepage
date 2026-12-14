<script setup lang="ts">
import { onMounted, onUnmounted, useTemplateRef, watch } from 'vue'
import type { LoginSeason } from '../../composables/useLoginSeason'
import { createFoliage, createSnow, type Scene } from './seasonal/motion'
import { createRain } from './seasonal/rain'

const props = defineProps<{ season: LoginSeason }>()
const canvasRef = useTemplateRef<HTMLCanvasElement>('canvas')

const scenes: Record<LoginSeason, () => Scene> = {
  spring: () => createFoliage('spring'),
  summer: createRain,
  autumn: () => createFoliage('autumn'),
  winter: createSnow,
}

const layers = new Map<LoginSeason, { draw: Scene, from: number, opacity: number }>()
const fadeSeconds = 0.8
let fade = 1
let time = 0
let width = 0
let height = 0
let dpr = 1
let ctx: CanvasRenderingContext2D | null = null
let rafId = 0
let lastTime = 0
let resizeObserver: ResizeObserver | undefined
let motionQuery: MediaQueryList | undefined

function renderFrame(elapsed: number) {
  if (!ctx || !width || !height) return
  // 偶尔丢帧时只限制位移步长，淡入淡出仍与背景色同步。
  const dt = Math.min(0.05, elapsed)
  time += dt
  fade = Math.min(1, fade + elapsed / fadeSeconds)
  const mix = fade * fade * (3 - 2 * fade)
  const density = Math.min(1, Math.max(0.28, (width * height / 800000) ** 0.75))
  ctx.clearRect(0, 0, width, height)
  for (const [season, layer] of layers) {
    const active = season === props.season
    if (fade === 1 && !active) {
      layers.delete(season)
      continue
    }
    layer.opacity = layer.from * (1 - mix) + (active ? mix : 0)
    if (layer.opacity === 0) continue
    ctx.save()
    layer.draw(ctx, { width, height, density, time, dt, opacity: layer.opacity })
    ctx.restore()
  }
}

function tick(now: number) {
  const elapsed = lastTime ? (now - lastTime) / 1000 : 0
  lastTime = now
  renderFrame(elapsed)
  rafId = requestAnimationFrame(tick)
}

function stopLoop() {
  cancelAnimationFrame(rafId)
  lastTime = 0
}

function syncPlayback() {
  stopLoop()
  if (document.hidden) return
  if (motionQuery?.matches) {
    fade = 1
    renderFrame(0)
    return
  }
  rafId = requestAnimationFrame(tick)
}

function syncCanvasSize() {
  const canvas = canvasRef.value
  if (!canvas || !ctx) return
  const rect = canvas.getBoundingClientRect()
  const ratio = Math.min(window.devicePixelRatio || 1, 2)
  if (!rect.width || !rect.height) return
  if (width === rect.width && height === rect.height && dpr === ratio) return
  width = rect.width
  height = rect.height
  dpr = ratio
  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.imageSmoothingQuality = 'medium'
  renderFrame(0)
}

function selectSeason(season: LoginSeason) {
  // 快速连点时沿用未消失的场景，保持位置、透明度连续。四季共用一次绘制循环。
  fade = !layers.size || motionQuery?.matches || document.hidden ? 1 : 0
  for (const layer of layers.values()) layer.from = layer.opacity
  if (!layers.has(season)) {
    layers.set(season, { draw: scenes[season](), from: 0, opacity: 0 })
  }
  renderFrame(0)
}

watch(() => props.season, selectSeason)

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return
  ctx = canvas.getContext('2d')
  if (!ctx) return

  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  motionQuery.addEventListener('change', syncPlayback)
  document.addEventListener('visibilitychange', syncPlayback)
  selectSeason(props.season)
  syncCanvasSize()
  resizeObserver = new ResizeObserver(syncCanvasSize)
  resizeObserver.observe(canvas)
  syncPlayback()
})

onUnmounted(() => {
  stopLoop()
  resizeObserver?.disconnect()
  motionQuery?.removeEventListener('change', syncPlayback)
  document.removeEventListener('visibilitychange', syncPlayback)
})
</script>

<template>
  <canvas
    ref="canvas"
    class="seasonal-canvas"
    aria-hidden="true"
  />
</template>

<style scoped>
.seasonal-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 1;
  /* 让标题附近的亮点渐隐，保留边缘和空白处的景深。 */
  mask-image:
    radial-gradient(ellipse 59% 338px at 26% 196px, #0002 46%, black 85%),
    linear-gradient(#0007, black 12%, black calc(100% - 74px), #0004 calc(100% - 32px));
  mask-composite: intersect;
}

@media (max-width: 760px) {
  .seasonal-canvas {
    mask-image: radial-gradient(ellipse 58% 50% at 30% 69%, #0002 28%, black 96%);
  }
}
</style>
