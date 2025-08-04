<template>
  <a-layout style="min-height: 100vh">
    <a-layout-sider v-model:collapsed="collapsed" collapsible>
      <div class="logo" />
      <a-menu v-model:selectedKeys="selectedKeys" theme="dark" mode="inline">
        <a-menu-item key="orderDetail">
          <file-outlined />
          <span>订单详情</span>
          <router-link to="/user/order-detail"></router-link>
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
import { FileOutlined } from '@ant-design/icons-vue'
import type { AuthStore } from '../stores/auth' // 导入类型
const collapsed = ref(false)
const selectedKeys = ref(['orderDetail'])
const router = useRouter()
const authStore = useAuthStore() as AuthStore // 类型断言

const logout = () => {
  authStore.logout()
  router.push('/login')
}
</script>