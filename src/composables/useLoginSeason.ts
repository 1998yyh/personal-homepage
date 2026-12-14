import { computed, shallowRef } from 'vue'

export type LoginSeason = 'spring' | 'summer' | 'autumn' | 'winter'

export type MascotMood = 'idle' | 'account' | 'password' | 'submitting' | 'error'

export interface SeasonConfig {
  id: LoginSeason
  label: string
  englishTag: string
  icon: string
  poeticNote: string
  greeting: string
  tapLines: readonly string[]
  /** 左侧故事舞台的四季氛围配色变量，保持深色高对比以衬托文字与小肥鱼 */
  vars: Record<string, string>
}

export const SEASON_ORDER: readonly LoginSeason[] = ['spring', 'summer', 'autumn', 'winter']

export const SEASON_CONFIGS: Record<LoginSeason, SeasonConfig> = {
  spring: {
    id: 'spring',
    label: '春',
    englishTag: 'SPRING BREEZE',
    icon: 'wind',
    poeticNote: '春风轻拂 · 万物生长',
    greeting: '风好轻呀，今天也会冒出好灵感吧。',
    tapLines: [
      '花瓣飘到头发上啦，帮我拍拍～',
      '春天适合开一个新想法，小肥鱼陪你！',
      '唔…别戳啦，快登录进去写点什么吧。',
      '收到你的春风能量啦，今天也要顺顺利利！',
    ],
    vars: {
      '--season-bg-top': '#142b3b',
      '--season-bg-bottom': '#1c3b4c',
      '--season-glow-a': 'rgba(130, 224, 196, 0.20)',
      '--season-glow-b': 'rgba(248, 189, 212, 0.16)',
      '--season-accent': '#b8f0dc',
      '--season-accent-soft': 'rgba(184, 240, 220, 0.16)',
      '--season-orbit': 'rgba(148, 226, 204, 0.18)',
      '--season-orbit-ring': 'rgba(248, 198, 218, 0.34)',
      '--season-right-glow': 'rgba(116, 206, 180, 0.08)',
    },
  },
  summer: {
    id: 'summer',
    label: '夏',
    englishTag: 'SUMMER RAIN',
    icon: 'cloud-rain',
    poeticNote: '夏雨清凉 · 静听滴答',
    greeting: '外面在下雨呢，进来安心慢慢写吧。',
    tapLines: [
      '雨声滴答滴答的，很适合专心做事哦。',
      '小肥鱼是鲸鱼娘，其实很喜欢淋雨呢！',
      '别忘了喝口水，我在这里陪你听雨。',
      '唔…再戳就要溅起小水花啦！',
    ],
    vars: {
      '--season-bg-top': '#102136',
      '--season-bg-bottom': '#17314e',
      '--season-glow-a': 'rgba(96, 192, 255, 0.22)',
      '--season-glow-b': 'rgba(125, 146, 255, 0.16)',
      '--season-accent': '#9dd6ff',
      '--season-accent-soft': 'rgba(157, 214, 255, 0.16)',
      '--season-orbit': 'rgba(98, 184, 255, 0.18)',
      '--season-orbit-ring': 'rgba(157, 214, 255, 0.34)',
      '--season-right-glow': 'rgba(90, 172, 255, 0.08)',
    },
  },
  autumn: {
    id: 'autumn',
    label: '秋',
    englishTag: 'AUTUMN LEAVES',
    icon: 'leaf',
    poeticNote: '晚秋落叶 · 拾起余温',
    greeting: '落叶飘过来啦，记得给自己留杯热茶。',
    tapLines: [
      '接住一片金黄的银杏叶，送给你！',
      '秋风有点凉，窝在工作台里刚好暖暖的。',
      '唔…头上的蝴蝶结都被你戳歪啦。',
      '慢慢来，把今天在意的小事都收好。',
    ],
    vars: {
      '--season-bg-top': '#211f34',
      '--season-bg-bottom': '#322638',
      '--season-glow-a': 'rgba(244, 184, 118, 0.20)',
      '--season-glow-b': 'rgba(226, 132, 108, 0.16)',
      '--season-accent': '#f7cfa0',
      '--season-accent-soft': 'rgba(247, 207, 160, 0.16)',
      '--season-orbit': 'rgba(244, 184, 118, 0.17)',
      '--season-orbit-ring': 'rgba(247, 207, 160, 0.34)',
      '--season-right-glow': 'rgba(232, 164, 102, 0.08)',
    },
  },
  winter: {
    id: 'winter',
    label: '冬',
    englishTag: 'WINTER SNOW',
    icon: 'snowflake',
    poeticNote: '静夜初雪 · 围炉小憩',
    greeting: '下雪啦，窝在暖暖的空间里一起加油。',
    tapLines: [
      '雪花落下来亮晶晶的，你看到没？',
      '手冷的话，先歇一会再输入密码吧。',
      '唔…小肥鱼才没有怕冷呢，只是想靠你近一点。',
      '冬夜很安静，今天也一起完成想做的事！',
    ],
    vars: {
      '--season-bg-top': '#13223a',
      '--season-bg-bottom': '#1d3252',
      '--season-glow-a': 'rgba(164, 198, 255, 0.22)',
      '--season-glow-b': 'rgba(196, 178, 255, 0.14)',
      '--season-accent': '#c4d8ff',
      '--season-accent-soft': 'rgba(196, 216, 255, 0.16)',
      '--season-orbit': 'rgba(154, 188, 255, 0.18)',
      '--season-orbit-ring': 'rgba(198, 218, 255, 0.36)',
      '--season-right-glow': 'rgba(138, 166, 255, 0.08)',
    },
  },
}

const STORAGE_KEY = 'tuanzi-login-season'

/** 根据当前月份推导自然季节：3-5 春、6-8 夏、9-11 秋、12-2 冬 */
export function detectCurrentSeason(date: Date = new Date()): LoginSeason {
  const month = date.getMonth() + 1
  if (month >= 3 && month <= 5) return 'spring'
  if (month >= 6 && month <= 8) return 'summer'
  if (month >= 9 && month <= 11) return 'autumn'
  return 'winter'
}

function readSavedSeason(): LoginSeason | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (raw === 'spring' || raw === 'summer' || raw === 'autumn' || raw === 'winter') {
      return raw
    }
  } catch {
    // 隐私模式或存储受限时直接回退到自然季节
  }
  return null
}

/** 管理登录页当前展示季节：默认按真实月份自动匹配，允许访客在本次会话手动切换预览 */
export function useLoginSeason() {
  const season = shallowRef<LoginSeason>(readSavedSeason() ?? detectCurrentSeason())
  const config = computed(() => SEASON_CONFIGS[season.value])

  function setSeason(next: LoginSeason) {
    season.value = next
    try {
      sessionStorage.setItem(STORAGE_KEY, next)
    } catch {
      // 忽略存储不可用错误
    }
  }

  return {
    season,
    config,
    seasons: SEASON_ORDER.map((id) => SEASON_CONFIGS[id]),
    setSeason,
  }
}
