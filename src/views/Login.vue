<template>
  <div class="login-container">
    <a-card title="后台管理系统" style="width: 400px">
      <a-form
        :model="formState"
        name="basic"
        autocomplete="off"
        @finish="onFinish"
        @finishFailed="onFinishFailed"
      >
        <a-form-item
          label="用户名"
          name="username"
          :rules="[{ required: true, message: '请输入用户名!' }]"
        >
          <a-input v-model:value="formState.username" />
        </a-form-item>

        <a-form-item
          label="密码"
          name="password"
          :rules="[{ required: true, message: '请输入密码!' }]"
        >
          <a-input-password v-model:value="formState.password" />
        </a-form-item>

        <a-form-item>
          <a-button type="primary" html-type="submit" :loading="loading">登录</a-button>
        </a-form-item>
      </a-form>
    </a-card>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { useAuthStore } from '../stores/auth'

interface FormState {
  username: string
  password: string
}

const formState = ref<FormState>({
  username: '',
  password: ''
})

const loading = ref(false)
const router = useRouter()
const authStore = useAuthStore()

const onFinish = async () => {
  loading.value = true
  try {
    const success = authStore.login(formState.value.username, formState.value.password)
    if (success) {
      const redirectPath = authStore.userRole === 'admin' ? '/admin/analysis' : '/user/order-detail'
      router.push(redirectPath)
    } else {
      message.error('用户名或密码错误')
    }
  } finally {
    loading.value = false
  }
}

const onFinishFailed = (errorInfo: any) => {
  console.log('Failed:', errorInfo)
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #f0f2f5;
}
</style>