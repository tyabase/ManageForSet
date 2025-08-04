<template>
  <a-layout style="min-height: 100vh">
    <a-layout-sider v-model:collapsed="collapsed" collapsible>
      <div class="logo" />
      <a-menu v-model:selectedKeys="selectedKeys" theme="dark" mode="inline">
        <a-menu-item key="analysis">
          <pie-chart-outlined />
          <span>数据分析</span>
          <router-link to="/admin/analysis"></router-link>
        </a-menu-item>
        <a-menu-item key="agent">
          <user-outlined />
          <span>代理管理</span>
          <router-link to="/admin/agent"></router-link>
        </a-menu-item>
        <a-menu-item key="order">
          <file-outlined />
          <span>订单总览</span>
          <router-link to="/admin/order"></router-link>
        </a-menu-item>
      </a-menu>
    </a-layout-sider>
    <a-layout>
      <a-layout-header style="background: #fff; padding: 0">
        <div style="float: right; margin-right: 20px">
          <a-button @click="logout">退出登录</a-button>
        </div>
      </a-layout-header>
      <a-layout-content style="margin: 0 16px">
        <router-view />
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { PieChartOutlined, UserOutlined, FileOutlined } from '@ant-design/icons-vue'
import type { AuthStore } from '../stores/auth' // 导入类型
const collapsed = ref(false)
const selectedKeys = ref(['analysis'])
const router = useRouter()
const authStore = useAuthStore() as AuthStore // 类型断言

const logout = () => {
  authStore.logout()
  router.push('/login')
}
</script>