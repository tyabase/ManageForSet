import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    isAuthenticated: false,
    user: null as {
      username: string
      role: 'admin' | 'user'
      points?: number // 添加积分字段
    } | null
  }),
  actions: {
    login(username: string, password: string) {
      if (username === 'admin' && password === 'admin123') {
        this.isAuthenticated = true
        this.user = { 
          username, 
          role: 'admin',
          points: Infinity // 管理员无限积分
        }
        return true
      } else if (username === 'user' && password === 'user123') {
        this.isAuthenticated = true
        this.user = { 
          username, 
          role: 'user',
          points: 1000 // 默认用户积分
        }
        return true
      }
      return false
    },
    // 添加积分操作方法
    assignPoints(targetUsername: string, points: number) {
      if (this.user?.role === 'admin') {
        // 实际项目中这里应该调用API
        console.log(`分配 ${points} 积分给 ${targetUsername}`)
        return true
      }
      return false
    }
  },
  getters: {
    userRole: (state) => state.user?.role,
    // 添加积分getter
    userPoints: (state) => state.user?.points
  }
})