<script setup lang="ts">
// 首页周目标：紧凑入口卡片 + 右侧抽屉承载完整管理（进行中/已完成 Tab + inline 创建 + checkbox 完成）
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import weeklyGoalsApi from '../lib/weekly-goals-api'
import type { WeeklyGoal, WeeklyGoalStatus } from '../types/weekly-goal'
import { useAuthStore } from '../stores/auth'
import AppIcon from './AppIcon.vue'
import EmptyState from './EmptyState.vue'
import ConfirmDeleteModal from './ConfirmDeleteModal.vue'

const router = useRouter()
const auth = useAuthStore()
const queryClient = useQueryClient()

// ---- 抽屉开关 ----
const drawerOpen = ref(false)

// Esc：先关删除确认弹窗，再关抽屉
const onKeydown = (e: KeyboardEvent) => {
  if (e.key !== 'Escape') return
  if (deletingGoal.value) deletingGoal.value = null
  else drawerOpen.value = false
}
onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))

// ---- Tab 与列表数据 ----
const activeTab = ref<WeeklyGoalStatus>('active')

const { data: activeGoals, isLoading: activeLoading } = useQuery({
  queryKey: ['weekly-goals', 'active'],
  queryFn: () => weeklyGoalsApi.getAll('active'),
  enabled: computed(() => auth.isAuthenticated),
})

const { data: completedGoals } = useQuery({
  queryKey: ['weekly-goals', 'completed'],
  queryFn: () => weeklyGoalsApi.getAll('completed'),
  enabled: computed(() => auth.isAuthenticated),
})

const overdueCount = computed(
  () => (activeGoals.value ?? []).filter((g) => isOverdue(g)).length,
)

// ---- 入口卡片派生数据 ----
/** 完成率：已完成 / (进行中 + 已完成)，无数据时为 0 */
const totalCount = computed(
  () => (activeGoals.value?.length ?? 0) + (completedGoals.value?.length ?? 0),
)
const completionPct = computed(() =>
  totalCount.value === 0
    ? 0
    : Math.round(((completedGoals.value?.length ?? 0) / totalCount.value) * 100),
)

/** 预览列表：进行中的按截止时间升序（最紧急在前），最多 3 条 */
const previewGoals = computed(() =>
  [...(activeGoals.value ?? [])]
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 3),
)

const invalidateAll = () =>
  queryClient.invalidateQueries({ queryKey: ['weekly-goals'] })

// ---- inline 创建（回车即提交，备注默认折叠） ----
const newTitle = ref('')
const newNote = ref('')
const noteExpanded = ref(false)
const createError = ref<string | null>(null)

const createMutation = useMutation({
  mutationFn: () =>
    weeklyGoalsApi.create({
      title: newTitle.value.trim(),
      ...(newNote.value.trim() ? { note: newNote.value.trim() } : {}),
    }),
  onSuccess: () => {
    invalidateAll()
    newTitle.value = ''
    newNote.value = ''
    noteExpanded.value = false
    createError.value = null
  },
  onError: (e) => {
    createError.value =
      (e as { response?: { data?: { message?: string | string[] } } }).response?.data
        ?.message?.toString() ?? '创建失败，请稍后重试'
  },
})

const submitCreate = () => {
  if (!newTitle.value.trim() || createMutation.isPending.value) return
  createMutation.mutate()
}

// ---- 完成 / 撤销 ----
const completeMutation = useMutation({
  mutationFn: (id: string) => weeklyGoalsApi.complete(id),
  onSuccess: invalidateAll,
})

const uncompleteMutation = useMutation({
  mutationFn: (id: string) => weeklyGoalsApi.uncomplete(id),
  onSuccess: invalidateAll,
})

// ---- 删除（弹确认） ----
const deletingGoal = ref<WeeklyGoal | null>(null)

const deleteMutation = useMutation({
  mutationFn: (id: string) => weeklyGoalsApi.remove(id),
  onSuccess: () => {
    invalidateAll()
    deletingGoal.value = null
  },
})

const openDelete = (goal: WeeklyGoal) => {
  deleteMutation.reset()
  deletingGoal.value = goal
}

// ---- 时间展示工具（纯展示层格式化，后端只存时间戳） ----
const pad = (n: number) => String(n).padStart(2, '0')

const formatDateTime = (iso: string) => {
  const d = new Date(iso)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const isOverdue = (goal: WeeklyGoal) =>
  !goal.completedAt && new Date(goal.dueDate).getTime() < Date.now()

/** 剩余/逾期文案：剩 X 天 Y 小时 / 已逾期 X 天 */
const dueText = (goal: WeeklyGoal) => {
  const diffMs = new Date(goal.dueDate).getTime() - Date.now()
  const absMs = Math.abs(diffMs)
  const days = Math.floor(absMs / 86_400_000)
  const hours = Math.floor((absMs % 86_400_000) / 3_600_000)
  if (diffMs < 0) return days > 0 ? `已逾期 ${days} 天` : `已逾期 ${hours} 小时`
  if (days > 0) return `剩 ${days} 天 ${hours} 小时`
  if (hours > 0) return `剩 ${hours} 小时`
  return '剩不到 1 小时'
}

/** 耗时文案：<1h 显示 N 分钟，<1d 显示 N 小时 M 分钟，否则 N 天 M 小时 */
const durationText = (goal: WeeklyGoal) => {
  if (!goal.completedAt) return ''
  const ms = new Date(goal.completedAt).getTime() - new Date(goal.createdAt).getTime()
  const minutes = Math.floor(ms / 60_000)
  if (minutes < 60) return `${Math.max(minutes, 1)} 分钟`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} 小时 ${minutes % 60} 分钟`
  return `${Math.floor(hours / 24)} 天 ${hours % 24} 小时`
}
</script>

<template>
  <!-- 入口卡片：进度概览 + 最紧急目标预览，点击展开抽屉（布局位置由父级决定） -->
  <button
    class="od-card group w-full text-left p-5 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift"
    @click="drawerOpen = true"
  >
    <!-- 头部：图标 + 标题 + 逾期徽标 -->
    <span class="flex items-center gap-2.5">
      <span class="w-9 h-9 rounded-[11px] grid place-items-center text-white bg-gradient-to-br from-accent to-[oklch(46%_0.13_285)] shrink-0">
        <AppIcon
          name="target"
          :size="17"
        />
      </span>
      <span class="font-display text-[16px] font-bold text-fg">本周目标</span>
      <span
        v-if="overdueCount > 0"
        class="ml-auto text-[12px] font-medium text-danger bg-danger/10 rounded-full px-2.5 py-0.5"
      >
        {{ overdueCount }} 项已逾期
      </span>
    </span>

    <!-- 未登录：引导态 -->
    <span
      v-if="!auth.isAuthenticated"
      class="block mt-4 text-[13px] text-muted leading-relaxed"
    >
      登录后规划本周目标，完成后自动归档复盘
    </span>

    <template v-else>
      <!-- 完成进度条 -->
      <span
        v-if="totalCount > 0"
        class="block mt-5"
      >
        <span class="flex items-baseline justify-between text-[12px]">
          <span class="text-muted font-medium">本周完成</span>
          <span class="font-display font-bold text-fg text-[14px]">{{ completionPct }}%</span>
        </span>
        <span class="block h-1.5 mt-2 rounded-full bg-bg overflow-hidden">
          <span
            class="block h-full rounded-full bg-gradient-to-r from-accent to-[oklch(46%_0.13_285)] transition-all duration-500"
            :style="{ width: `${completionPct}%` }"
          />
        </span>
        <span class="block mt-2 text-[12px] text-muted">
          {{ activeGoals?.length ?? 0 }} 进行中 · {{ completedGoals?.length ?? 0 }} 已完成
        </span>
      </span>

      <!-- 最紧急目标预览 -->
      <span
        v-if="previewGoals.length"
        class="block mt-4 pt-4 border-t border-border"
      >
        <span
          v-for="goal in previewGoals"
          :key="goal.id"
          class="flex items-start gap-2.5 py-1.5"
        >
          <span
            class="mt-[3px] w-3.5 h-3.5 rounded-full border-2 shrink-0"
            :class="isOverdue(goal) ? 'border-danger/60' : 'border-border'"
          />
          <span class="min-w-0">
            <span
              class="block text-[13.5px] font-medium leading-snug truncate"
              :class="isOverdue(goal) ? 'text-danger' : 'text-fg'"
            >{{ goal.title }}</span>
            <span
              class="block text-[12px] mt-0.5"
              :class="isOverdue(goal) ? 'text-danger' : 'text-muted'"
            >{{ dueText(goal) }}</span>
          </span>
        </span>
      </span>

      <!-- 无目标时的引导 -->
      <span
        v-else
        class="block mt-4 pt-4 border-t border-border text-[13px] text-muted"
      >
        暂无进行中的目标，点我立一个
      </span>
    </template>

    <!-- 底部 CTA -->
    <span class="flex items-center justify-between mt-4 pt-4 border-t border-border text-[13px] font-medium text-muted">
      {{ auth.isAuthenticated ? '管理目标' : '去登录' }}
      <AppIcon
        name="arrow-right"
        :size="15"
        class="transition-all duration-200 group-hover:translate-x-1 group-hover:text-accent-strong"
      />
    </span>
  </button>

  <!-- 右侧抽屉：完整目标管理 -->
  <template v-if="drawerOpen">
    <div
      class="od-drawer-overlay"
      @click.self="drawerOpen = false"
    />

    <aside class="od-drawer">
      <!-- 抽屉头部：标题 + Tab + 关闭 -->
      <div class="flex items-center justify-between gap-3 px-6 py-4 border-b border-border shrink-0">
        <h2 class="font-display font-bold text-[17px] text-fg flex items-center gap-2">
          本周目标
          <span
            v-if="overdueCount > 0"
            class="text-[12px] font-medium text-danger bg-danger/10 rounded-full px-2.5 py-0.5"
          >
            {{ overdueCount }} 项已逾期
          </span>
        </h2>
        <button
          class="od-icon-btn !w-9 !h-9"
          aria-label="关闭"
          @click="drawerOpen = false"
        >
          <AppIcon
            name="x"
            :size="16"
          />
        </button>
      </div>

      <div class="px-6 pt-4 shrink-0">
        <div class="flex gap-1 bg-bg rounded-[10px] p-1">
          <button
            class="flex-1 px-3.5 py-1.5 rounded-[8px] text-[13px] font-medium transition-colors"
            :class="activeTab === 'active' ? 'bg-surface text-fg shadow-card' : 'text-muted hover:text-fg'"
            @click="activeTab = 'active'"
          >
            进行中{{ activeGoals ? ` ${activeGoals.length}` : '' }}
          </button>
          <button
            class="flex-1 px-3.5 py-1.5 rounded-[8px] text-[13px] font-medium transition-colors"
            :class="activeTab === 'completed' ? 'bg-surface text-fg shadow-card' : 'text-muted hover:text-fg'"
            @click="activeTab = 'completed'"
          >
            已完成{{ completedGoals ? ` ${completedGoals.length}` : '' }}
          </button>
        </div>
      </div>

      <!-- 抽屉主体（可滚动） -->
      <div class="flex-1 overflow-y-auto px-6 py-5">
        <!-- 未登录引导 -->
        <EmptyState
          v-if="!auth.isAuthenticated"
          icon="target"
          title="登录后开始规划本周目标"
          description="周目标会保存到你的账号，完成后自动归档，随时回顾耗时"
          action-text="去登录"
          @action="router.push('/login')"
        />

        <template v-else>
          <!-- inline 创建 -->
          <div class="mb-5">
            <div class="flex gap-2">
              <input
                v-model="newTitle"
                class="od-input flex-1"
                placeholder="这周要搞定什么事？回车直接创建，7 天后截止"
                maxlength="100"
                @keydown.enter="submitCreate"
              >
              <button
                class="od-btn od-btn-ghost !px-3"
                :class="{ 'text-accent': noteExpanded }"
                title="添加备注"
                @click="noteExpanded = !noteExpanded"
              >
                <AppIcon
                  name="chevron-down"
                  :size="15"
                  :class="{ 'rotate-180': noteExpanded }"
                  class="transition-transform"
                />
              </button>
              <button
                class="od-btn od-btn-primary"
                :disabled="!newTitle.trim() || createMutation.isPending.value"
                @click="submitCreate"
              >
                <AppIcon
                  name="plus"
                  :size="15"
                />
                添加
              </button>
            </div>
            <textarea
              v-if="noteExpanded"
              v-model="newNote"
              class="od-input w-full mt-2 min-h-[64px] resize-y"
              placeholder="备注（可选）：给未来的自己留点上下文"
              maxlength="500"
            />
            <p
              v-if="createError"
              class="od-error mt-2"
            >
              {{ createError }}
            </p>
          </div>

          <!-- 加载中 -->
          <p
            v-if="activeTab === 'active' && activeLoading"
            class="text-muted text-sm py-8 text-center"
          >
            加载中...
          </p>

          <!-- 进行中列表 -->
          <template v-else-if="activeTab === 'active'">
            <EmptyState
              v-if="!activeGoals?.length"
              icon="inbox"
              title="暂无进行中的目标"
              description="在上面输入框立一个，7 天后截止"
            />
            <ul
              v-else
              class="flex flex-col gap-2"
            >
              <li
                v-for="goal in activeGoals"
                :key="goal.id"
                class="group flex items-start gap-3 rounded-[12px] border border-border px-4 py-3 transition-colors hover:border-accent/40"
                :class="{ '!border-danger/40 bg-danger/5': isOverdue(goal) }"
              >
                <!-- 完成 checkbox -->
                <button
                  class="mt-0.5 w-5 h-5 rounded-full border-2 border-border grid place-items-center text-transparent transition-all hover:border-success hover:text-success shrink-0"
                  :class="{ 'opacity-50 pointer-events-none': completeMutation.isPending.value }"
                  title="标记完成"
                  @click="completeMutation.mutate(goal.id)"
                >
                  <AppIcon
                    name="check"
                    :size="12"
                  />
                </button>

                <div class="flex-1 min-w-0">
                  <p
                    class="text-fg font-medium leading-snug break-words"
                    :class="{ 'text-danger': isOverdue(goal) }"
                  >
                    {{ goal.title }}
                  </p>
                  <p
                    v-if="goal.note"
                    class="text-muted text-[13px] mt-1 break-words whitespace-pre-wrap"
                  >
                    {{ goal.note }}
                  </p>
                  <p
                    class="flex items-center gap-1 text-[12px] mt-1.5"
                    :class="isOverdue(goal) ? 'text-danger' : 'text-muted'"
                  >
                    <AppIcon
                      name="clock"
                      :size="12"
                    />
                    {{ dueText(goal) }} · 截止 {{ formatDateTime(goal.dueDate) }}
                  </p>
                </div>

                <button
                  class="od-icon-btn opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                  title="删除"
                  @click="openDelete(goal)"
                >
                  <AppIcon
                    name="trash-2"
                    :size="15"
                  />
                </button>
              </li>
            </ul>
          </template>

          <!-- 已完成列表 -->
          <template v-else>
            <EmptyState
              v-if="!completedGoals?.length"
              icon="inbox"
              title="还没有完成记录"
              description="完成的目标会归档到这里，方便复盘"
            />
            <ul
              v-else
              class="flex flex-col gap-2"
            >
              <li
                v-for="goal in completedGoals"
                :key="goal.id"
                class="group flex items-start gap-3 rounded-[12px] border border-border px-4 py-3 transition-colors hover:border-accent/40"
              >
                <span class="mt-0.5 w-5 h-5 rounded-full bg-success grid place-items-center text-white shrink-0">
                  <AppIcon
                    name="check"
                    :size="12"
                  />
                </span>

                <div class="flex-1 min-w-0">
                  <p class="text-fg font-medium leading-snug break-words">
                    {{ goal.title }}
                  </p>
                  <p
                    v-if="goal.note"
                    class="text-muted text-[13px] mt-1 break-words whitespace-pre-wrap"
                  >
                    {{ goal.note }}
                  </p>
                  <p class="text-[12px] text-muted mt-1.5">
                    {{ formatDateTime(goal.createdAt) }} → {{ formatDateTime(goal.completedAt!) }}
                    <span class="text-success font-medium"> · 耗时 {{ durationText(goal) }}</span>
                  </p>
                </div>

                <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <button
                    class="od-icon-btn"
                    title="撤销完成"
                    :class="{ 'opacity-50 pointer-events-none': uncompleteMutation.isPending.value }"
                    @click="uncompleteMutation.mutate(goal.id)"
                  >
                    <AppIcon
                      name="undo-2"
                      :size="15"
                    />
                  </button>
                  <button
                    class="od-icon-btn"
                    title="删除"
                    @click="openDelete(goal)"
                  >
                    <AppIcon
                      name="trash-2"
                      :size="15"
                    />
                  </button>
                </div>
              </li>
            </ul>
          </template>
        </template>
      </div>
    </aside>
  </template>

  <!-- 删除确认（抽屉 z-index 51，弹窗要盖在它上面） -->
  <ConfirmDeleteModal
    v-if="deletingGoal"
    class="z-[60]"
    title="删除周目标"
    :message="`确定删除「${deletingGoal.title}」吗？删除后无法恢复。`"
    :deleting="deleteMutation.isPending.value"
    :error="deleteMutation.isError.value"
    @cancel="deletingGoal = null"
    @confirm="deleteMutation.mutate(deletingGoal!.id)"
  />
</template>
