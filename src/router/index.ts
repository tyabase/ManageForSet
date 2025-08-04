// src/router/index.ts
import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { requiresAuth: false }
  },
  // 管理员路由
  {
    path: '/admin',
    name: 'Admin',
    component: () => import('../layouts/AdminLayout.vue'),
    meta: { requiresAuth: true, role: 'admin' },
    children: [
      {
        path: 'analysis',
        name: 'Analysis',
        component: () => import('../views/admin/Analysis.vue')
      },
      {
        path: 'agent',
        name: 'Agent',
        component: () => import('../views/admin/Agent.vue')
      },
      {
        path: 'order',
        name: 'Order',
        component: () => import('../views/admin/Order.vue')
      }
    ]
  },
  // 用户路由
  {
    path: '/user',
    name: 'User',
    component: () => import('../layouts/UserLayout.vue'),
    meta: { requiresAuth: true, role: 'user' },
    children: [
      {
        path: 'order-detail',
        name: 'OrderDetail',
        component: () => import('../views/user/OrderDetail.vue')
      }
    ]
  },
  {
    path: '/',
    redirect: '/login'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router