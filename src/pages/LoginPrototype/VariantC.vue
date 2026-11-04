<script setup lang="ts">
import AppIcon from '../../components/AppIcon.vue'
import PrototypeLoginForm from './PrototypeLoginForm.vue'
import mascot from './prototype-mascot.png'

defineProps<{ destination: string; dark: boolean }>()
defineEmits<{ toggleTheme: [] }>()
</script>

<template>
  <main class="variant-c">
    <header class="c-header">
      <div class="lp-brand">
        <span class="c-logo"><AppIcon
          name="sparkles"
          :size="26"
        /></span><span>团子<span class="lp-brand-caption">THE EVERYDAY STUDIO</span></span>
      </div><span class="c-header-center">一处空间，几种热爱。</span><button
        class="lp-theme-toggle"
        type="button"
        :aria-label="dark ? '切换浅色' : '切换深色'"
        @click="$emit('toggleTheme')"
      >
        <AppIcon
          :name="dark ? 'sun' : 'moon'"
          :size="20"
        />
      </button>
    </header>
    <section class="c-hero">
      <div class="c-headline">
        <div class="c-edition">
          <span>创作 / 观察 / 生活</span><span>YOUR OWN LITTLE CORNER</span>
        </div><h1>把日常，<br>过成<span>喜欢的样子。</span></h1><div class="c-subtitle">
          <span class="c-dash" /><p>灵感值得被实现，细节值得被留意。<br>给自己一个地方，继续昨天没做完的事。</p>
        </div>
      </div>
      <div class="c-art">
        <div class="c-art-disc" /><div class="c-stamp">
          LITTLE DAYS<br>BIG LITTLE THINGS
        </div><img
          :src="mascot"
          alt="小肥鱼陪你开启今天的日常"
        ><span class="c-handwritten">今天，从这里开始。</span><span class="c-art-index">你的日常搭子 / 小肥鱼</span>
      </div>
    </section>
    <section
      class="c-login-strip"
      aria-label="横向登录表单"
    >
      <div class="c-login-intro">
        <span class="lp-eyebrow">WELCOME BACK</span><h2>接着做点喜欢的事。</h2><p>登录后前往 · {{ destination }}</p>
      </div>
      <PrototypeLoginForm
        :destination="destination"
        action="进入我的空间"
        layout="inline"
      />
    </section>
    <section
      class="c-project-index"
      aria-label="工作空间项目索引"
    >
      <div>
        <span class="c-project-index-number">01 / CREATE</span><h3>
          <AppIcon
            name="sparkles"
            :size="19"
          />团子 AI
        </h3><p>一个念头，也可以成为作品。</p>
      </div>
      <div>
        <span class="c-project-index-number">02 / OBSERVE</span><h3>
          <AppIcon
            name="trending-up"
            :size="19"
          />循势
        </h3><p>市场在变化，观察有自己的节奏。</p>
      </div>
      <div>
        <span class="c-project-index-number">03 / COLLECT</span><h3>
          <AppIcon
            name="newspaper"
            :size="19"
          />小肥鱼
        </h3><p>小小的日子，也值得被记住。</p>
      </div>
      <div>
        <span class="c-project-index-number">04 / EXPLORE</span><h3>
          <AppIcon
            name="code"
            :size="19"
          />dsh
        </h3><p>一起试试，下一件能做成的事。</p>
      </div>
    </section>
    <footer class="c-footer">
      <router-link
        to="/"
        class="lp-back"
      >
        <AppIcon
          name="arrow-left"
          :size="14"
        />返回公开首页
      </router-link><span>给日常，留一个自己的地方。</span>
    </footer>
  </main>
</template>

<style scoped>
.variant-c { --lp-surface:#fffcf7; --lp-canvas:#f7f3eb; --lp-ink:#2d3644; --lp-muted:#7a7c7f; --lp-border:#dcdedc; --lp-soft:#e9eef8; background:var(--lp-canvas); min-height:calc(100svh - 38px); padding:32px max(35px,7vw) 125px; }
[data-appearance=dark] .variant-c { --lp-surface:#20252c; --lp-canvas:#181d25; --lp-ink:#e4e8ef; --lp-muted:#a6acb7; --lp-border:#3d444e; --lp-soft:#263247; }
.c-header { display:flex; align-items:center; justify-content:space-between; padding-bottom:26px; border-bottom:1px solid var(--lp-border); gap:20px; }
.c-logo { color:var(--lp-accent); display:flex; }
.c-header-center { font-family:'Songti SC','STSong',serif; color:var(--lp-muted); font-size:13px; letter-spacing:3px; }
.c-hero { display:grid; grid-template-columns:1.3fr 1fr; min-height:400px; align-items:center; gap:30px; padding:40px 0 36px; }
.c-edition { display:flex; flex-wrap:wrap; align-items:center; gap:18px; font-size:10px; color:var(--lp-muted); letter-spacing:1.4px; }
.c-edition>span:first-child { color:var(--lp-accent); }
.c-headline h1 { font-family:'Songti SC','STSong','Noto Serif SC',serif; font-size:clamp(43px,5vw,76px); line-height:1.35; font-weight:500; letter-spacing:-2px; margin:20px 0 22px; }
.c-headline h1 span { color:var(--lp-accent); }
.c-subtitle { display:flex; align-items:flex-start; gap:15px; }
.c-dash { width:27px; height:1px; background:var(--lp-accent); margin-top:11px; flex-shrink:0; }
.c-subtitle p { font-size:12px; color:var(--lp-muted); line-height:1.9; }
.c-art { height:335px; position:relative; display:flex; justify-content:center; align-items:center; }
.c-art img { width:285px; height:285px; object-fit:contain; position:relative; z-index:1; transform:rotate(-5deg); }
.c-art-disc { position:absolute; width:248px; height:248px; background:var(--lp-soft); border-radius:50%; }
.c-stamp { position:absolute; top:6px; right:0; font:9px/1.8 ui-monospace,monospace; letter-spacing:1.7px; color:var(--lp-muted); transform:rotate(8deg); }
.c-handwritten { position:absolute; left:0; bottom:29px; font-family:'Songti SC','STSong',serif; font-size:17px; transform:rotate(-8deg); z-index:2; color:var(--lp-accent); }
.c-art-index { position:absolute; right:0; bottom:0; font-size:10px; color:var(--lp-muted); letter-spacing:1px; }
.c-login-strip { display:flex; align-items:center; gap:40px; border-top:1px solid var(--lp-border); border-bottom:1px solid var(--lp-border); padding:28px 0 22px; }
.c-login-intro { flex-shrink:0; max-width:215px; }
.c-login-intro h2 { font-size:20px; font-weight:500; margin:9px 0; }
.c-login-intro>p { font-size:11px; color:var(--lp-muted); }
.c-login-strip :deep(.lp-form) { flex:1; }
.c-project-index { display:grid; grid-template-columns:repeat(4,1fr); gap:27px; padding:31px 0; }
.c-project-index>div { min-width:0; }
.c-project-index-number { font:9px/1.6 ui-monospace,monospace; color:var(--lp-muted); letter-spacing:1px; }
.c-project-index h3 { display:flex; align-items:center; gap:9px; font-size:16px; font-weight:500; margin:11px 0 8px; }
.c-project-index h3 :deep(svg) { color:var(--lp-accent); }
.c-project-index p { font-size:11px; color:var(--lp-muted); }
.c-footer { display:flex; justify-content:space-between; gap:12px; border-top:1px solid var(--lp-border); padding-top:20px; align-items:center; color:var(--lp-muted); font-size:10px; }
@media(min-width:1600px) { .variant-c { padding-left:max(9vw,calc((100vw - 1350px)/2)); padding-right:max(9vw,calc((100vw - 1350px)/2)); } }
@media(max-width:1150px) { .c-login-strip { gap:25px; } .c-login-intro { max-width:175px; } .c-login-intro h2 { font-size:18px; } .c-login-strip :deep(.lp-form-inline) { grid-template-columns:1fr 1fr; } .c-login-strip :deep(.lp-form-inline .lp-submit) { grid-column:2; grid-row:2; margin:0; align-self:center; } .c-login-strip :deep(.lp-form-inline .lp-result) { grid-column:1/-1; grid-row:3; } .c-hero { min-height:370px; } }
@media(max-width:760px) { .variant-c { padding:24px 25px 120px; } .c-header-center { display:none; } .c-hero { grid-template-columns:1fr; gap:0; padding:32px 0 25px; } .c-headline h1 { font-size:45px; } .c-art { height:200px; justify-content:flex-end; } .c-art img { width:190px; height:190px; margin-right:20px; } .c-art-disc { width:165px; height:165px; right:30px; } .c-handwritten { left:5px; font-size:16px; } .c-stamp { left:0; right:auto; top:15px; } .c-art-index { right:2px; bottom:-6px; font-size:9px; } .c-login-strip { display:block; padding:25px 0 20px; } .c-login-intro { max-width:none; } .c-login-intro h2 { font-size:23px; } .c-login-strip :deep(.lp-form-inline) { display:flex; align-items:stretch; margin-top:25px; gap:0; } .c-login-strip :deep(.lp-form-inline .lp-submit) { margin-top:18px; align-self:stretch; width:100%; } .c-project-index { grid-template-columns:1fr 1fr; gap:25px 20px; } .c-footer>span { display:none; } }
@media(max-width:380px) { .c-headline h1 { font-size:38px; } .c-edition { font-size:9px; gap:8px; } .c-project-index p { font-size:10px; } }
</style>
