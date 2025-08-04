import { defineStore } from 'pinia'

interface User {
  username: string
  role: 'admin' | 'user'
  points?: number
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    isAuthenticated: false,
    user: null as User | null
  }),
  actions: {
    login(username: string, password: string) {
      if (username === 'admin' && password === 'admin123') {
        this.isAuthenticated = true
        this.user = { 
          username, 
          role: 'admin',
          points: Infinity
        }
        return true
      } else if (username === 'user' && password === 'user123') {
        this.isAuthenticated = true
        this.user = { 
          username, 
          role: 'user',
          points: 1000
        }
        return true
      }
      return false
    },
    logout() {
      this.isAuthenticated = false
      this.user = null
    },
    assignPoints(targetUsername: string, points: number) {
      if (this.user?.role === 'admin') {
        console.log(`分配 ${points} 积分给 ${targetUsername}`)
        return true
      }
      return false
    }
  },
  getters: {
    userRole: (state) => state.user?.role,
    userPoints: (state) => state.user?.points
  }
})

// 导出类型供其他组件使用
export type AuthStore = ReturnType<typeof useAuthStore>