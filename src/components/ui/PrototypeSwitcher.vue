<script setup lang="ts">
import { computed, onMounted, onUnmounted, shallowRef } from 'vue'
import AppIcon from '../AppIcon.vue'

const props = defineProps<{
  variants: readonly { key: string; name: string }[]
  current: string
  state: Record<string, string>
}>()
const emit = defineEmits<{ change: [key: string] }>()
const development = import.meta.env.DEV
const expanded = shallowRef(false)
const index = computed(() => Math.max(0, props.variants.findIndex(item => item.key === props.current)))
const selected = computed(() => props.variants[index.value]!)

function step(offset: number) {
  const target = props.variants[(index.value + offset + props.variants.length) % props.variants.length]
  if (target) emit('change', target.key)
}

function onKey(event: KeyboardEvent) {
  // 输入框中的左右键仍用于移动光标；切换方案不抢占编辑操作或浏览器快捷键。
  if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return
  if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  event.preventDefault()
  step(event.key === 'ArrowLeft' ? -1 : 1)
}
onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <aside
    v-if="development"
    class="prototype-switcher"
    aria-label="原型方案切换器"
  >
    <div
      v-if="expanded"
      class="prototype-details"
    >
      <div class="prototype-choices">
        <button
          v-for="item in variants"
          :key="item.key"
          type="button"
          :aria-pressed="current === item.key"
          @click="emit('change', item.key)"
        >
          {{ item.key }} · {{ item.name }}
        </button>
      </div>
      <dl>
        <div
          v-for="(value, key) in state"
          :key="key"
        >
          <dt>{{ key }}</dt><dd>{{ value }}</dd>
        </div>
      </dl>
      <p>用完即弃的 UI 原型 · 不接真实登录 · ← → 切换方案</p>
    </div>
    <div class="prototype-controls">
      <span class="prototype-mark">原型</span>
      <button
        type="button"
        aria-label="上一个方案"
        @click="step(-1)"
      >
        <AppIcon name="arrow-left" />
      </button>
      <button
        class="prototype-current"
        type="button"
        :aria-expanded="expanded"
        @click="expanded = !expanded"
      >
        <span aria-live="polite">{{ selected.key }} · {{ selected.name }}</span>
        <small>{{ index + 1 }} / {{ variants.length }}</small>
      </button>
      <button
        type="button"
        aria-label="下一个方案"
        @click="step(1)"
      >
        <AppIcon name="arrow-right" />
      </button>
    </div>
  </aside>
</template>

<style scoped>
.prototype-switcher { position:fixed; z-index:1000; bottom:max(20px, env(safe-area-inset-bottom)); left:50%; transform:translateX(-50%); width:max-content; max-width:calc(100% - 24px); color:#f0f3ff; font:13px/1.5 -apple-system,BlinkMacSystemFont,'PingFang SC',sans-serif; }
.prototype-controls { display:flex; align-items:center; gap:5px; background:#172135; padding:6px 10px; border:1px solid #45516b; border-radius:40px; box-shadow:0 8px 35px #101b3430; }
.prototype-mark { margin:0 8px; color:#b1bdd3; font-size:10px; border-right:1px solid #45516b; padding-right:12px; }
.prototype-switcher button { border:0; background:transparent; color:inherit; font:inherit; cursor:pointer; }
.prototype-controls>button { min-height:36px; min-width:36px; display:flex; justify-content:center; align-items:center; border-radius:20px; padding:6px 8px; }
.prototype-controls>button:hover { background:#303e59; }
.prototype-controls .prototype-current { gap:15px; }
.prototype-current small { color:#a8b7d1; font:11px/1.5 ui-monospace,monospace; }
.prototype-switcher button:focus-visible { outline:2px solid #acb8ff; outline-offset:2px; }
.prototype-details { margin-bottom:9px; padding:17px; border-radius:16px; border:1px solid #45516b; background:#172135; box-shadow:0 8px 35px #101b3430; }
.prototype-choices { display:flex; gap:6px; flex-wrap:wrap; }
.prototype-choices button { padding:7px 10px; background:#2a3650; border-radius:6px; font-size:11px; }
.prototype-choices button[aria-pressed=true] { color:#18213c; background:#c5ceff; }
.prototype-details dl { display:grid; gap:7px; margin:15px 0 12px; }
.prototype-details dl>div { display:flex; justify-content:space-between; gap:12px; font-size:11px; }
.prototype-details dt { color:#a8b7d1; }
.prototype-details dd { margin:0; text-align:right; }
.prototype-details p { color:#a8b7d1; font-size:10px; margin:0; }
@media(max-width:420px) { .prototype-mark { margin:0 2px; padding-right:7px; } .prototype-controls { gap:1px; padding:5px 7px; } .prototype-controls .prototype-current { gap:8px; font-size:12px; } }
@media(pointer:coarse) { .prototype-controls>button { min-height:44px; min-width:44px; } }
</style>
