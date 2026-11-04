<script setup lang="ts">
import { shallowRef } from 'vue'
import AppIcon from '../../components/AppIcon.vue'

const props = withDefaults(defineProps<{
  destination: string
  action?: string
  layout?: 'stack' | 'inline'
}>(), { action: '登录，继续我的日常', layout: 'stack' })
const account = shallowRef('')
const password = shallowRef('')
const visible = shallowRef(false)
const remember = shallowRef(true)
const message = shallowRef('')

function previewLogin() {
  // 用本地提示代替真实 mutation；不保存、记录或发送输入的账号和密码。
  password.value = ''
  message.value = `预览完成 · 正式接入后将前往${props.destination}`
}
</script>

<template>
  <form
    class="lp-form"
    :class="{ 'lp-form-inline': layout === 'inline' }"
    novalidate
    @submit.prevent="previewLogin"
  >
    <div class="lp-field">
      <label for="prototype-account">邮箱或用户名</label>
      <div class="lp-input-wrap">
        <AppIcon
          name="hash"
          :size="18"
        />
        <input
          id="prototype-account"
          v-model="account"
          autocomplete="off"
          name="prototype-account"
          placeholder="输入你的团子账号"
          maxlength="254"
        >
      </div>
    </div>
    <div class="lp-field">
      <label for="prototype-password">密码</label>
      <div class="lp-input-wrap">
        <AppIcon
          name="lock"
          :size="17"
        />
        <input
          id="prototype-password"
          v-model="password"
          :type="visible ? 'text' : 'password'"
          autocomplete="off"
          name="prototype-password"
          placeholder="输入你的密码"
        >
        <button
          type="button"
          class="lp-eye"
          :aria-label="visible ? '隐藏密码' : '显示密码'"
          :aria-pressed="visible"
          @click="visible = !visible"
        >
          <AppIcon
            :name="visible ? 'eye-off' : 'eye'"
            :size="18"
          />
        </button>
      </div>
    </div>
    <label class="lp-remember">
      <input
        v-model="remember"
        type="checkbox"
      ><span>记住此设备 7 天</span>
    </label>
    <button
      type="submit"
      class="lp-submit"
    >
      <span>{{ action }}</span><AppIcon
        name="arrow-right"
        :size="18"
      />
    </button>
    <p
      class="lp-result"
      aria-live="polite"
    >
      {{ message }}
    </p>
  </form>
</template>
