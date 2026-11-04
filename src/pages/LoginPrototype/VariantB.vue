<script setup lang="ts">
import AppIcon from '../../components/AppIcon.vue'
import PrototypeLoginForm from './PrototypeLoginForm.vue'
import mascot from './prototype-mascot.png'

defineProps<{ destination: string; dark: boolean }>()
defineEmits<{ toggleTheme: [] }>()
</script>

<template>
  <main class="variant-b">
    <header class="b-header">
      <div class="lp-brand">
        <span class="lp-logo"><AppIcon
          name="sparkles"
          :size="22"
        /></span><span>团子<span class="lp-brand-caption">给日常一个小小的家</span></span>
      </div>
      <div class="b-header-actions">
        <router-link
          to="/"
          class="lp-back"
        >
          返回首页<AppIcon
            name="arrow-right"
            :size="15"
          />
        </router-link><button
          class="lp-theme-toggle"
          type="button"
          :aria-label="dark ? '切换浅色' : '切换深色'"
          @click="$emit('toggleTheme')"
        >
          <AppIcon
            :name="dark ? 'sun' : 'moon'"
            :size="19"
          />
        </button>
      </div>
    </header>
    <section class="b-center">
      <div class="b-heading">
        <span class="lp-eyebrow">A LITTLE LETTER FOR YOU</span><h1>喜欢的事，<span>都在这里。</span></h1><p>一些灵感，一点观察，还有她的碎碎念。</p>
      </div>
      <section
        class="b-letter"
        aria-label="小肥鱼来信登录表单"
      >
        <span class="b-letter-tab">JUST BETWEEN US</span>
        <div class="b-character">
          <span>欢迎回家。</span><img
            :src="mascot"
            alt="小肥鱼正坐在日记本旁等你"
          >
        </div>
        <div class="b-letter-heading">
          <span class="b-letter-date">TO: 回来的你</span><h2>好久不见，<br>接着写今天的故事吧。</h2><p>使用现有团子账号登录。</p>
        </div>
        <PrototypeLoginForm
          :destination="destination"
          action="打开我的日常"
        />
        <div class="b-return">
          <AppIcon
            name="arrow-right"
            :size="13"
          /><span>这次要去：{{ destination }}</span>
        </div>
        <div class="b-signature">
          小肥鱼 & 团子
        </div>
      </section>
      <footer class="b-footer">
        <div>
          <span><AppIcon
            name="sparkles"
            :size="14"
          />团子 AI</span><span><AppIcon
            name="trending-up"
            :size="14"
          />循势</span><span><AppIcon
            name="newspaper"
            :size="14"
          />小肥鱼</span><span><AppIcon
            name="code"
            :size="14"
          />dsh</span>
        </div><p>把每一个普通日子，认真收好。</p>
      </footer>
    </section>
  </main>
</template>

<style scoped>
.variant-b { min-height:calc(100svh - 38px); padding:30px 45px 120px; background:var(--lp-canvas); background-image:radial-gradient(var(--lp-dot) .7px,transparent .7px); background-size:21px 21px; }
.b-header { display:flex; justify-content:space-between; gap:20px; align-items:center; }
.b-header-actions { display:flex; align-items:center; gap:28px; }
.b-center { display:flex; flex-direction:column; align-items:center; margin-top:28px; }
.b-heading { text-align:center; }
.b-heading h1 { font-size:39px; font-weight:500; letter-spacing:-1.1px; margin:13px 0 10px; }
.b-heading h1 span { color:var(--lp-accent); }
.b-heading p { color:var(--lp-muted); font-size:13px; }
.b-letter { width:100%; max-width:430px; margin-top:65px; position:relative; padding:35px 38px 25px; background:var(--lp-surface); border:1px solid var(--lp-border); border-radius:7px 23px 23px 23px; box-shadow:0 15px 60px #304b9020; }
.b-letter-tab { position:absolute; left:25px; top:-14px; color:var(--lp-accent); background:var(--lp-soft); letter-spacing:1.6px; padding:7px 13px; font-size:9px; transform:rotate(-3deg); }
.b-character { position:absolute; right:12px; top:-71px; width:151px; height:151px; }
.b-character img { width:100%; height:100%; object-fit:contain; }
.b-character>span { position:absolute; left:-73px; top:43px; font-size:11px; color:var(--lp-muted); transform:rotate(3deg); }
.b-letter-date { display:block; font-size:10px; color:var(--lp-muted); letter-spacing:1px; }
.b-letter-heading h2 { font-family:'Songti SC','STSong','Noto Serif SC',serif; font-size:25px; font-weight:500; line-height:1.65; margin-top:13px; }
.b-letter-heading p { color:var(--lp-muted); font-size:12px; margin-top:10px; }
.b-letter :deep(.lp-form) { margin-top:26px; }
.b-return { border-top:1px dashed var(--lp-border); padding-top:15px; display:flex; align-items:center; justify-content:center; gap:7px; font-size:11px; color:var(--lp-muted); }
.b-signature { text-align:right; font-family:'Songti SC',serif; font-size:13px; color:var(--lp-muted); margin-top:20px; transform:rotate(-4deg); }
.b-footer { margin-top:28px; text-align:center; color:var(--lp-muted); }
.b-footer>div { display:flex; flex-wrap:wrap; justify-content:center; gap:24px; }
.b-footer span { display:flex; align-items:center; gap:6px; font-size:11px; }
.b-footer p { font-size:10px; margin-top:14px; letter-spacing:1px; }
@media(max-width:760px) { .variant-b { padding:23px 24px 115px; } .b-center { margin-top:41px; } .b-heading h1 { font-size:30px; } .b-header-actions { gap:13px; } .b-header-actions .lp-back { font-size:11px; } }
@media(max-width:420px) { .variant-b { padding-left:18px; padding-right:18px; } .b-letter { padding:32px 25px 24px; } .b-letter-heading h2 { font-size:23px; } .b-character { width:127px; height:127px; right:5px; top:-61px; } .b-character>span { left:-60px; } .b-header-actions .lp-back { display:none; } .b-footer>div { gap:18px; } .b-heading h1 { font-size:27px; } .b-heading p { font-size:11px; } }
</style>
