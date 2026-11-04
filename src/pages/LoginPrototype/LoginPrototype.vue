<script setup lang="ts">
// 设计问题：统一登录应该采用深蓝分栏、居中日记，还是横向杂志门厅？
// 三个用完即弃变体位于现有 /login，通过 ?variant=A/B/C 切换，只演示 UI，不调用认证接口。
import { computed, shallowRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PrototypeSwitcher from '../../components/ui/PrototypeSwitcher.vue'
import VariantA from './VariantA.vue'
import VariantB from './VariantB.vue'
import VariantC from './VariantC.vue'
import './login-prototype.css'

const route = useRoute()
const router = useRouter()
const variants = [
  { key: 'A', name: '深蓝工作台' },
  { key: 'B', name: '小肥鱼来信' },
  { key: 'C', name: '日常编辑室' },
] as const
const current = computed(() => variants.find(item => item.key === route.query.variant) ?? variants[0])
const activeComponent = computed(() => ({ A: VariantA, B: VariantB, C: VariantC })[current.value.key])
const appearance = shallowRef<'light' | 'dark'>('light')
const destinations = ['我的工作台', '循势 · 观察池', '小肥鱼 · 日记', 'dsh · 智能助手', '团子 · 管理后台']
const destination = shallowRef(destinations[0]!)
const prototypeState = computed(() => ({
  '设计问题': '统一登录页的布局与气质',
  '当前方案': `${current.value.key} · ${current.value.name}`,
  '登录后前往': destination.value,
  '外观': appearance.value === 'light' ? '浅色' : '深色',
  '数据来源': '静态内容，表单操作仅在内存中演示',
  '真实登录 / 会话写入': '均未执行',
}))
function selectVariant(key: string) {
  // 保留现有 redirect 等参数，仅替换方案，分享和刷新均能回到同一设计。
  void router.replace({ path: route.path, query: { ...route.query, variant: key } })
}
</script>

<template>
  <div
    class="login-prototype-root"
    :data-appearance="appearance"
  >
    <div class="lp-preview-banner">
      <span><b>PROTOTYPE</b> 统一登录页 · 仅界面演示</span>
      <label>
        <span>登录后前往</span>
        <select v-model="destination">
          <option
            v-for="item in destinations"
            :key="item"
          >{{ item }}</option>
        </select>
      </label>
    </div>
    <component
      :is="activeComponent"
      :key="current.key"
      :destination="destination"
      :dark="appearance === 'dark'"
      @toggle-theme="appearance = appearance === 'light' ? 'dark' : 'light'"
    />
    <PrototypeSwitcher
      :variants="variants"
      :current="current.key"
      :state="prototypeState"
      @change="selectVariant"
    />
  </div>
</template>
