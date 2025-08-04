import type { Router } from 'vue-router'
import { useAuthStore } from '../stores/auth'

export function setupRouterGuards(router: Router) {
  router.beforeEach((to, _from, next) => {  // 使用 _ 前缀表示未使用参数
    const authStore = useAuthStore()
    
    if (to.meta.requiresAuth && !authStore.isAuthenticated) {
      next('/login')
    } else if (to.meta.role && to.meta.role !== authStore.userRole) {
      next(authStore.userRole === 'admin' ? '/admin/analysis' : '/user/order-detail')
    } else {
      next()
    }
  })
}