import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', component: () => import('../pages/LoginPage.vue') },
    { path: '/register', component: () => import('../pages/RegisterPage.vue') },
    { path: '/', component: () => import('../pages/HomePage.vue') },
    { path: '/ai-news', component: () => import('../pages/DailyReports/AIReportsPage.vue') },
    { path: '/stock-news', component: () => import('../pages/DailyReports/StockReportsPage.vue') },
    { path: '/dev-tools', component: () => import('../pages/DevTools/DevToolsPage.vue') },
    { path: '/agents', component: () => import('../pages/Agents/AgentsPage.vue') },
    { path: '/agents/:id', component: () => import('../pages/Agents/AgentChatPage.vue') },
    { path: '/mcp-servers', component: () => import('../pages/McpServers/McpServersPage.vue') },
    { path: '/skills', component: () => import('../pages/Skills/SkillsPage.vue') },
    { path: '/canvas', component: () => import('../pages/Canvas/CanvasListPage.vue') },
    { path: '/canvas/:id', component: () => import('../pages/Canvas/CanvasEditorPage.vue') },
    { path: '/channels', component: () => import('../pages/Channels/ChannelsPage.vue') },
    { path: '/prompts', redirect: '/studio' },
    { path: '/assets', component: () => import('../pages/Assets/AssetsPage.vue') },
    // 生成台：全站首条需登录路由（meta.requiresAuth，守卫硬拦）
    { path: '/studio', redirect: '/studio/image' },
    // 必须写在 :tab 前面，否则 history 会被当成 tab 参数。
    { path: '/studio/history', redirect: '/studio/image' },
    {
      path: '/studio/:tab',
      component: () => import('../pages/Studio/StudioPage.vue'),
      meta: { requiresAuth: true },
    },
    { path: '/daily-reports', redirect: '/ai-news' },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

// 全局前置守卫：首次导航尝试拉取用户资料（有 token 才发请求）。
// 绝大多数页面公开访问；仅 meta.requiresAuth 的路由（如 /studio/*）需登录，
// 未登录重定向登录页并带 redirect 回跳。
router.beforeEach(async (to) => {
  // 用完即弃原型不恢复真实登录态，避免已有本地 token 触发资料请求或自动刷新。
  if (import.meta.env.DEV && to.path === '/login' && ['A', 'B', 'C'].includes(String(to.query.variant))) {
    // 旧方案链接统一回到已选定的 A，避免预览旧书签误进入真实登录。
    if (to.query.variant !== 'A') return { path: to.path, query: { ...to.query, variant: 'A' } }
    return true
  }
  const auth = useAuthStore()
  if (auth.isLoading) {
    await auth.fetchProfile()
  }
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
  return true
})

export default router
