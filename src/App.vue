<template>
  <router-view />
</template>

<script lang="ts" setup>
import { onMounted } from 'vue'
//import { useAuthStore } from './stores/auth'

//const authStore = useAuthStore()

// 初始化时检查本地存储中的登录状态
onMounted(() => {
  // 这里可以添加从本地存储恢复登录状态的逻辑
})
</script>

<style>
#app {
  height: 100vh;
}
</style>