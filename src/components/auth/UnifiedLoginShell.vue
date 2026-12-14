<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import AppIcon from '../AppIcon.vue'
import SeasonalCanvas from './SeasonalCanvas.vue'
import MascotCompanion from './MascotCompanion.vue'
import { useTheme } from '../../composables/useTheme'
import { useLoginSeason } from '../../composables/useLoginSeason'
import type { MascotMood } from '../../composables/useLoginSeason'

// 统一登录页展示外壳：左侧承载四季氛围舞台与小肥鱼互动，右侧保持干净高对比的登录表单区。
withDefaults(defineProps<{
  destination: string
  mood?: MascotMood
}>(), {
  mood: 'idle',
})

const { theme, toggleTheme } = useTheme()
const dark = computed(() => theme.value === 'dark')
const { season, config, seasons, setSeason } = useLoginSeason()
const seasonIndex = computed(() => seasons.findIndex(item => item.id === season.value))

const pointerX = shallowRef(0)
const pointerY = shallowRef(0)

function handlePointerMove(e: PointerEvent) {
  if (e.pointerType !== 'mouse') return
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return
  pointerX.value = ((e.clientX - rect.left) / rect.width - 0.5) * 2
  pointerY.value = ((e.clientY - rect.top) / rect.height - 0.5) * 2
}

function resetPointer() {
  pointerX.value = 0
  pointerY.value = 0
}
</script>

<template>
  <main
    class="unified-login-shell"
    :class="[{ 'login-dark': dark }, `season-${season}`]"
    :style="config.vars"
    @pointermove="handlePointerMove"
    @pointerleave="resetPointer"
  >
    <section class="a-story">
      <div
        class="a-aurora a-aurora-a"
        aria-hidden="true"
      />
      <div
        class="a-aurora a-aurora-b"
        aria-hidden="true"
      />
      <SeasonalCanvas :season="season" />

      <div class="a-story-inner">
        <header class="a-story-top">
          <div class="lp-brand a-brand">
            <span class="lp-logo"><AppIcon
              name="sparkles"
              :size="22"
            /></span>
            <span>团子<span class="lp-brand-caption">PERSONAL WORKSPACE</span></span>
          </div>

          <div
            class="season-switcher"
            :style="{ '--season-index': seasonIndex }"
            role="group"
            aria-label="切换四季氛围"
          >
            <button
              v-for="item in seasons"
              :key="item.id"
              type="button"
              class="season-btn"
              :class="{ 'is-active': season === item.id }"
              :aria-pressed="season === item.id"
              :title="item.poeticNote"
              @click="setSeason(item.id)"
            >
              <AppIcon
                :name="item.icon"
                :size="13"
              />
              <span>{{ item.label }}</span>
            </button>
          </div>
        </header>

        <div class="a-intro">
          <p class="lp-eyebrow">
            ONE SPACE · <span
              :key="season"
              class="season-tag"
            >{{ config.englishTag }}</span>
          </p>
          <h1>灵感、观察、<br>还有你的<span>碎碎念。</span></h1>
          <p class="a-lede">
            从一个想法，到一点日常。<br>那些你在意的事，都在这里慢慢发生。
          </p>
        </div>

        <div class="a-projects">
          <div class="a-project-tile">
            <span class="a-project-icon"><AppIcon
              name="sparkles"
              :size="18"
            /></span>
            <span>团子 AI<small>把想法变成作品</small></span>
          </div>
          <div class="a-project-tile">
            <span class="a-project-icon"><AppIcon
              name="trending-up"
              :size="18"
            /></span>
            <span>循势<small>保持自己的观察节奏</small></span>
          </div>
          <div class="a-project-tile">
            <span class="a-project-icon"><AppIcon
              name="newspaper"
              :size="18"
            /></span>
            <span>小肥鱼<small>收藏日常的小小瞬间</small></span>
          </div>
          <div class="a-project-tile">
            <span class="a-project-icon"><AppIcon
              name="code"
              :size="18"
            /></span>
            <span>dsh<small>一起完成下一件事</small></span>
          </div>
        </div>

        <MascotCompanion
          :season-config="config"
          :mood="mood"
          :pointer-x="pointerX"
          :pointer-y="pointerY"
        />

        <footer class="a-story-footer">
          <span
            :key="season"
            class="a-season-note"
          >
            <AppIcon
              :name="config.icon"
              :size="13"
            />
            {{ config.poeticNote }}
          </span>
          <span>一个账号，连接你的世界。</span>
        </footer>
      </div>
    </section>

    <section class="a-signin">
      <div
        class="a-signin-glow"
        aria-hidden="true"
      />
      <header class="a-signin-nav">
        <router-link
          to="/"
          class="lp-back"
        >
          <AppIcon
            name="arrow-left"
            :size="15"
          />返回首页
        </router-link>
        <button
          class="lp-theme-toggle"
          type="button"
          :aria-label="dark ? '切换浅色' : '切换深色'"
          @click="toggleTheme"
        >
          <AppIcon
            :name="dark ? 'sun' : 'moon'"
            :size="19"
          />
        </button>
      </header>

      <div class="a-form-content">
        <span class="lp-eyebrow">WELCOME BACK</span>
        <h2>欢迎回到你的空间</h2>
        <p class="lp-secondary">
          登录一次，接着做你喜欢的事。
        </p>
        <div class="a-destination">
          <AppIcon
            name="group"
            :size="20"
          />
          <div>
            <small>登录后前往</small>
            <span>{{ destination }}</span>
          </div>
          <AppIcon
            name="arrow-right"
            :size="16"
          />
        </div>
        <slot />
        <div class="a-form-note">
          <AppIcon
            name="shield-check"
            :size="15"
          /><span>使用现有团子账号，访问已授权的项目。</span>
        </div>
      </div>

      <footer class="a-footer">
        团子个人工作空间<span>为日常，留一个自己的地方。</span>
      </footer>
    </section>
  </main>
</template>

<style scoped>
.unified-login-shell {
  --lp-ink: #24324a;
  --lp-muted: #5f6f8a;
  --lp-surface: #ffffff;
  --lp-canvas: #f4f6fc;
  --lp-border: #dde4f0;
  --lp-soft: #f0f3ff;
  --lp-accent: #4d6bfe;
  --lp-on-accent: #ffffff;
  --login-ink: var(--lp-ink);
  --login-paper: var(--lp-surface);
  --login-border: var(--lp-border);
  --login-blue: var(--lp-accent);
  --login-muted: var(--lp-muted);
  --login-soft: var(--lp-soft);
  --login-on-blue: var(--lp-on-accent);
  color: var(--lp-ink);
  font: 14px/1.6 -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
  min-height: 100svh;
  display: grid;
  grid-template-columns: 1.08fr 1fr;
}

.unified-login-shell.login-dark {
  --lp-ink: #eaf0fc;
  --lp-muted: #a3b1ca;
  --lp-surface: #18253a;
  --lp-border: #334561;
  --lp-soft: #243552;
  --lp-accent: #8a9cff;
  --lp-on-accent: #13203d;
}

.unified-login-shell * { box-sizing: border-box; }
.unified-login-shell :is(h1, h2, p) { margin: 0; }

.lp-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 21px;
  font-weight: 600;
}

.lp-logo {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  background: var(--lp-accent);
  color: var(--lp-on-accent);
  border-radius: 13px;
  box-shadow: 0 8px 20px rgba(77, 107, 254, 0.28);
}

.lp-brand-caption {
  display: block;
  font-size: 9px;
  font-weight: 400;
  letter-spacing: 1.5px;
}

.lp-eyebrow {
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 1.8px;
  color: var(--lp-accent);
}

.lp-secondary {
  font-size: 13px;
  color: var(--lp-muted);
}

.lp-back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 38px;
  padding: 0 10px 0 4px;
  border-radius: 10px;
  font-size: 12.5px;
  color: var(--lp-muted);
  text-decoration: none;
  transition: color 0.18s ease, background-color 0.18s ease;
}

.lp-back:hover {
  color: var(--lp-ink);
  background: var(--lp-soft);
}

.lp-back:focus-visible,
.lp-theme-toggle:focus-visible,
.season-btn:focus-visible {
  outline: 2px solid var(--lp-accent);
  outline-offset: 2px;
}

.lp-theme-toggle {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 1px solid var(--lp-border);
  border-radius: 50%;
  background: transparent;
  color: var(--lp-muted);
  cursor: pointer;
  transition: color 0.18s ease, border-color 0.18s ease, background-color 0.18s ease;
}

.lp-theme-toggle:hover {
  color: var(--lp-ink);
  border-color: var(--lp-accent);
  background: var(--lp-soft);
}

/* 左侧四季故事舞台 */
.a-story {
  position: relative;
  overflow: hidden;
  color: #f3f6ff;
  background-color: var(--season-bg-top);
  padding: 38px 7.5% 28px;
  display: flex;
  flex-direction: column;
  transition: background-color 0.8s ease-in-out;
}

/* 分开过渡渐变的两端，连续切换时从当前颜色接着走。 */
.a-story::before {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-color: var(--season-bg-bottom);
  mask-image: linear-gradient(155deg, transparent, black);
  transition: background-color 0.8s ease-in-out;
}

.a-aurora {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
  /* 让渐变本身形成柔边，换色时无需逐帧模糊整块光斑。 */
  mask-image: radial-gradient(closest-side, black 20%, #000e 42%, #0007 63%, #0002 82%, transparent);
  z-index: 0;
  transition: background-color 0.8s ease-in-out;
}

.a-aurora-a {
  width: 680px;
  height: 680px;
  top: -240px;
  right: -230px;
  background: var(--season-glow-a, rgba(164, 198, 255, 0.22));
  animation: aurora-drift 16s ease-in-out infinite alternate;
}

.a-aurora-b {
  width: 620px;
  height: 620px;
  bottom: -230px;
  left: -210px;
  background: var(--season-glow-b, rgba(196, 178, 255, 0.14));
  animation: aurora-drift 20s ease-in-out infinite alternate-reverse;
}

.a-story-inner {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.a-story-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.a-brand { color: #f4f7ff; }
.a-brand .lp-brand-caption { color: rgba(202, 217, 240, 0.78); }

.season-switcher {
  --season-gap: 3px;
  position: relative;
  display: inline-grid;
  grid-template-columns: repeat(4, 1fr);
  align-items: center;
  gap: var(--season-gap);
  padding: 4px;
  border-radius: 999px;
  background: rgba(11, 20, 36, 0.42);
  border: 1px solid rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(12px);
}

.season-switcher::before {
  content: '';
  position: absolute;
  grid-area: 1 / 1 / 2 / 2;
  inset: 0;
  pointer-events: none;
  border-radius: inherit;
  background-color: var(--season-accent-soft);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.2), 0 2px 8px #08152720;
  transform: translateX(calc(var(--season-index) * (100% + var(--season-gap))));
  transition: transform 0.44s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.5s ease;
}

.season-btn {
  position: relative;
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: 5px;
  height: 30px;
  padding: 0 11px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: rgba(224, 234, 252, 0.74);
  font: inherit;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.season-btn:hover:not(.is-active) {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.08);
}

.season-btn.is-active {
  color: #ffffff;
}

.season-btn svg {
  transition: color 0.32s ease, transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
}

.season-btn.is-active svg {
  color: var(--season-accent);
  transform: scale(1.14);
}

.season-tag {
  display: inline-block;
}

.season-tag,
.a-season-note {
  animation: season-reveal 0.44s ease-out;
}

.a-intro {
  margin-top: 52px;
  animation: stage-rise 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.a-intro .lp-eyebrow {
  color: var(--season-accent, #c4d8ff);
  transition: color 0.5s ease;
}

.a-intro h1 {
  font-size: clamp(34px, 3.4vw, 54px);
  line-height: 1.42;
  font-weight: 560;
  letter-spacing: -1.6px;
  margin: 18px 0 16px;
}

.a-intro h1 span {
  color: var(--season-accent, #c4d8ff);
  transition: color 0.5s ease;
}

.a-lede {
  color: rgba(214, 226, 245, 0.82);
  font-size: 14px;
  line-height: 1.9;
}

.a-projects {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 32px;
}

.a-project-tile {
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 13px 15px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.045);
  border: 1px solid rgba(255, 255, 255, 0.09);
  backdrop-filter: blur(12px);
  font-size: 13.5px;
  transition: background-color 0.22s ease, border-color 0.22s ease;
  animation: stage-rise 0.55s 0.08s cubic-bezier(0.22, 1, 0.36, 1) backwards;
}

.a-project-tile:nth-child(2) { animation-delay: 0.13s; }
.a-project-tile:nth-child(3) { animation-delay: 0.18s; }
.a-project-tile:nth-child(4) { animation-delay: 0.23s; }

.a-project-tile:hover {
  background: rgba(255, 255, 255, 0.085);
  border-color: rgba(255, 255, 255, 0.18);
}

.a-project-icon {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  color: var(--season-accent, #c4d8ff);
  background: var(--season-accent-soft, rgba(196, 216, 255, 0.14));
  transition: color 0.5s ease, background-color 0.5s ease;
}

.a-project-tile small {
  display: block;
  color: rgba(204, 218, 242, 0.74);
  font-size: 11px;
  margin-top: 2px;
}

.a-story-footer {
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  padding-top: 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  color: rgba(206, 219, 242, 0.78);
  font-size: 11px;
}

.a-season-note {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--season-accent, #c4d8ff);
  transition: color 0.5s ease;
}

/* 右侧登录表单区 */
.a-signin {
  position: relative;
  overflow: hidden;
  background: var(--lp-surface);
  padding: 34px 7% 32px;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.a-signin-glow {
  position: absolute;
  top: -120px;
  right: -120px;
  width: 340px;
  height: 340px;
  border-radius: 50%;
  background-color: var(--season-right-glow);
  mask-image: radial-gradient(circle, black, transparent 72%);
  pointer-events: none;
  transition: background-color 0.8s ease-in-out;
}

.a-signin-nav {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.a-form-content {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 380px;
  margin: auto;
  padding: 54px 0 42px;
  animation: stage-rise 0.5s 0.04s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.a-form-content h2 {
  font-size: 31px;
  font-weight: 600;
  letter-spacing: -0.8px;
  margin-top: 12px;
  margin-bottom: 10px;
}

.a-destination {
  margin-top: 28px;
  display: flex;
  align-items: center;
  gap: 13px;
  border-radius: 13px;
  background: var(--lp-soft);
  border: 1px solid var(--lp-border);
  padding: 13px 16px;
  color: var(--lp-accent);
}

.a-destination > div {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}

.a-destination small {
  color: var(--lp-muted);
  font-size: 11px;
}

.a-destination span {
  color: var(--lp-ink);
  font-size: 13px;
  font-weight: 500;
  margin-top: 2px;
}

.a-form-note {
  display: flex;
  align-items: center;
  gap: 7px;
  justify-content: center;
  color: var(--lp-muted);
  font-size: 11.5px;
  margin-top: 22px;
}

.a-footer {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  color: var(--lp-muted);
  font-size: 11px;
}

@keyframes aurora-drift {
  from { transform: translate3d(0, 0, 0) scale(1, 0.9); }
  48% { transform: translate3d(-34px, 24px, 0) scale(1.16, 1.03); }
  to { transform: translate3d(-52px, -18px, 0) scale(1.04, 1.12); }
}

@keyframes season-reveal {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes stage-rise {
  from {
    opacity: 0;
    transform: translate3d(0, 12px, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

@media (min-width: 1700px) {
  .a-story {
    padding-left: 11%;
    padding-right: 11%;
  }
}

@media (max-width: 1050px) {
  .a-story {
    padding: 30px 28px 24px;
  }

  .a-signin {
    padding: 28px 28px 32px;
  }

  .a-intro {
    margin-top: 38px;
  }
}

@media (max-width: 760px) {
  .unified-login-shell {
    grid-template-columns: 1fr;
  }

  .a-story {
    padding: 22px 22px 24px;
    min-height: 256px;
  }

  .a-story-top {
    gap: 10px;
  }

  .season-btn {
    padding: 0 9px;
    height: 28px;
    font-size: 11.5px;
  }

  .a-intro {
    margin-top: 22px;
    max-width: calc(100% - 122px);
  }

  .a-intro .lp-eyebrow {
    font-size: 9px;
  }

  .a-intro h1 {
    font-size: clamp(19px, 10vw - 13px, 30px);
    margin: 10px 0 10px;
    line-height: 1.38;
    letter-spacing: -1px;
  }

  .a-lede {
    font-size: 12px;
    line-height: 1.7;
  }

  .a-projects,
  .a-story-footer,
  .a-footer {
    display: none;
  }

  .a-signin {
    padding: 22px 22px 34px;
  }

  .a-form-content {
    max-width: 430px;
    padding: 30px 0;
  }

  .a-form-content h2 {
    font-size: 27px;
  }
}

@media (max-width: 390px) {
  .a-form-content h2 {
    font-size: 24px;
  }
}

@media (max-width: 359px) {
  .a-intro .lp-eyebrow {
    letter-spacing: 0.5px;
    white-space: nowrap;
  }
}

@media (prefers-reduced-motion: reduce) {
  .a-story,
  .a-story::before,
  .a-signin-glow,
  .season-switcher::before,
  .season-btn svg {
    transition: none;
  }

  .a-aurora,
  .a-intro,
  .season-tag,
  .a-season-note,
  .a-project-tile,
  .a-form-content {
    animation: none !important;
  }
}
</style>
