<script setup lang="ts">
// 用户已选定深蓝工作台；本地预览只保留该设计，不调用认证接口。
// 原始三版保存在原型分支提交 d1366c4 中，供后续正式实现参考。
import { shallowRef } from 'vue'
import SelectedLoginPrototype from './SelectedLoginPrototype.vue'
import './login-prototype.css'

const appearance = shallowRef<'light' | 'dark'>('light')
const destinations = ['我的工作台', '循势 · 观察池', '小肥鱼 · 日记', 'dsh · 智能助手', '团子 · 管理后台']
const destination = shallowRef(destinations[0]!)
</script>

<template>
  <div
    class="login-prototype-root"
    :data-appearance="appearance"
  >
    <div class="lp-preview-banner">
      <span><b>PROTOTYPE</b> 已选定：深蓝工作台 · 仅界面演示</span>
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
    <SelectedLoginPrototype
      :destination="destination"
      :dark="appearance === 'dark'"
      @toggle-theme="appearance = appearance === 'light' ? 'dark' : 'light'"
    />
  </div>
</template>
