<script setup lang="ts">
import { shallowRef, watch } from 'vue'
import { useAuthStore } from '../../stores/auth'
import AppIcon from '../AppIcon.vue'
import type { MascotMood } from '../../composables/useLoginSeason'

const props = defineProps<{ notice?: string }>()
const emit = defineEmits<{
  authenticated: []
  moodChange: [mood: MascotMood]
}>()

const auth = useAuthStore()
const name = shallowRef('')
const password = shallowRef('')
const remember = shallowRef(false)
const visible = shallowRef(false)
const busy = shallowRef(false)
const error = shallowRef('')

/** 向外同步当前表单互动状态，让左侧小肥鱼做出对应姿态与台词反馈 */
function setMood(mood: MascotMood) {
  emit('moodChange', mood)
}

watch(
  () => props.notice,
  (val) => {
    if (val) setMood('error')
  },
  { immediate: true },
)

async function submit() {
  if (busy.value) return
  if (!name.value.trim() || !password.value) {
    error.value = '请输入账号和密码'
    setMood('error')
    return
  }
  busy.value = true
  error.value = ''
  setMood('submitting')
  try {
    await auth.login(name.value, password.value, remember.value)
    emit('authenticated')
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : '登录失败，请稍后重试'
    setMood('error')
  } finally {
    password.value = ''
    busy.value = false
  }
}
</script>

<template>
  <form
    class="unified-login-form"
    @submit.prevent="submit"
  >
    <p
      v-if="error || notice"
      class="login-error"
      role="alert"
    >
      {{ error || notice }}
    </p>
    <label for="unified-account">邮箱或用户名</label>
    <input
      id="unified-account"
      v-model="name"
      name="username"
      autocomplete="username"
      placeholder="输入你的团子账号"
      maxlength="254"
      required
      :disabled="busy"
      @focus="setMood('account')"
      @blur="!busy && setMood('idle')"
    >
    <label for="unified-password">密码</label>
    <div class="login-password">
      <input
        id="unified-password"
        v-model="password"
        name="password"
        :type="visible ? 'text' : 'password'"
        autocomplete="current-password"
        placeholder="输入你的密码"
        maxlength="1024"
        required
        :disabled="busy"
        @focus="setMood('password')"
        @blur="!busy && setMood('idle')"
      >
      <button
        type="button"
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
    <label class="login-remember">
      <input
        v-model="remember"
        type="checkbox"
        :disabled="busy"
      >记住此设备 7 天
    </label>
    <button
      class="login-submit"
      type="submit"
      :disabled="busy"
    >
      {{ busy ? '正在登录…' : '登录并继续' }}
      <AppIcon
        name="arrow-right"
        :size="18"
      />
    </button>
  </form>
</template>

<style scoped>
.unified-login-form {
  margin-top: 28px;
  display: flex;
  flex-direction: column;
}

.unified-login-form > label:not(.login-remember) {
  font-size: 12.5px;
  font-weight: 500;
  margin-bottom: 9px;
}

.unified-login-form > label:not(:first-child):not(.login-remember) {
  margin-top: 18px;
}

.unified-login-form input:not([type=checkbox]) {
  width: 100%;
  height: 49px;
  min-width: 0;
  border: 1px solid var(--login-border);
  border-radius: 11px;
  background: var(--login-paper);
  padding: 0 14px;
  font: inherit;
  color: var(--login-ink);
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.unified-login-form input:not([type=checkbox]):focus-visible {
  outline: none;
  border-color: var(--login-blue);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--login-blue) 18%, transparent);
}

.unified-login-form input::placeholder {
  color: var(--login-muted);
}

.login-password {
  position: relative;
}

.login-password input {
  padding-right: 50px !important;
}

.login-password button {
  position: absolute;
  top: 3px;
  right: 5px;
  background: transparent;
  color: var(--login-muted);
  border: 0;
  width: 40px;
  height: 43px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: color 0.18s ease, background-color 0.18s ease;
}

.login-password button:hover {
  color: var(--login-ink);
}

.login-password button:focus-visible {
  outline: 2px solid var(--login-blue);
  outline-offset: 1px;
}

.login-remember {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-top: 18px;
  font-size: 12.5px;
  color: var(--login-muted);
  min-height: 28px;
  cursor: pointer;
}

.login-remember input {
  accent-color: var(--login-blue);
  cursor: pointer;
}

.login-submit {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 11px;
  width: 100%;
  min-height: 49px;
  border: 0;
  border-radius: 11px;
  padding: 12px 17px;
  background: var(--login-blue);
  color: var(--login-on-blue);
  font: inherit;
  font-weight: 500;
  cursor: pointer;
  margin-top: 20px;
  box-shadow: 0 8px 20px color-mix(in srgb, var(--login-blue) 26%, transparent);
  transition: transform 0.18s ease, box-shadow 0.18s ease, opacity 0.18s ease;
}

.login-submit:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 12px 24px color-mix(in srgb, var(--login-blue) 34%, transparent);
}

.login-submit:active:not(:disabled) {
  transform: translateY(0);
}

.login-submit:focus-visible {
  outline: 2px solid var(--login-blue);
  outline-offset: 2px;
}

.login-submit:disabled {
  opacity: 0.65;
  cursor: wait;
}

.login-error {
  background: var(--login-soft);
  padding: 12px 14px;
  border-radius: 10px;
  font-size: 12.5px;
  line-height: 1.65;
  margin-bottom: 10px;
}

@media (max-width: 760px) {
  .unified-login-form input:not([type=checkbox]) {
    font-size: 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .login-submit {
    transition: opacity 0.18s ease;
  }

  .login-submit:hover:not(:disabled) {
    transform: none;
  }
}
</style>
