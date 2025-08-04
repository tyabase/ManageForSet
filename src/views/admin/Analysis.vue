<template>
  <div>
    <a-page-header title="数据分析" />
    <div class="content">
      <!-- 时间筛选 -->
      <a-card title="筛选条件" style="margin-bottom: 16px">
        <a-space>
          <a-radio-group v-model:value="timeRange" button-style="solid">
            <a-radio-button value="day">日</a-radio-button>
            <a-radio-button value="month">月</a-radio-button>
            <a-radio-button value="year">年</a-radio-button>
          </a-radio-group>
          <a-date-picker v-if="timeRange === 'day'" v-model:value="selectedDate" />
          <a-month-picker v-if="timeRange === 'month'" v-model:value="selectedDate" />
          <a-year-picker v-if="timeRange === 'year'" v-model:value="selectedDate" />
        </a-space>
      </a-card>

      <!-- 流水变化图表 -->
      <a-card title="流水变化" style="margin-bottom: 16px">
        <a-spin :spinning="chartLoading.flow">
          <div id="flowChart" class="chart-container"></div>
        </a-spin>
      </a-card>

      <!-- 代理业绩排名 -->
      <a-card title="代理业绩排名">
        <a-spin :spinning="chartLoading.ranking">
          <div id="rankingChart" class="chart-container"></div>
        </a-spin>
      </a-card>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, watch, nextTick, onBeforeUnmount } from 'vue'
import { Chart } from '@antv/g2'
import dayjs from 'dayjs'
import { message } from 'ant-design-vue'

// 时间筛选
const timeRange = ref<'day' | 'month' | 'year'>('month')
const selectedDate = ref(dayjs())

// 图表实例
let flowChart: Chart | null = null
let rankingChart: Chart | null = null

// 加载状态
const chartLoading = ref({
  flow: false,
  ranking: false
})

// 模拟数据 - 流水变化
const generateFlowData = () => {
  const range = timeRange.value
  const date = selectedDate.value
  const data = []

  if (range === 'day') {
    // 按小时生成数据
    for (let i = 0; i < 24; i++) {
      data.push({
        time: `${i}:00`,
        value: Math.floor(Math.random() * 10000) + 5000,
        type: '流水'
      })
    }
  } else if (range === 'month') {
    // 按天生成数据
    const daysInMonth = date.daysInMonth()
    for (let i = 1; i <= daysInMonth; i++) {
      data.push({
        time: `${i}日`,
        value: Math.floor(Math.random() * 30000) + 20000,
        type: '流水'
      })
    }
  } else {
    // 按月生成数据
    const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
    months.forEach(month => {
      data.push({
        time: month,
        value: Math.floor(Math.random() * 150000) + 100000,
        type: '流水'
      })
    })
  }

  return data
}

// 模拟数据 - 代理业绩排名
const generateRankingData = () => {
  const agents = ['华东代理', '华南代理', '华北代理', '西南代理', '东北代理', '西北代理']
  return agents.map(agent => ({
    agent,
    performance: Math.floor(Math.random() * 500000) + 200000
  })).sort((a, b) => b.performance - a.performance)
}

// 初始化流水变化图表
const initFlowChart = async () => {
  chartLoading.value.flow = true
  try {
    // 销毁旧图表
    if (flowChart) {
      flowChart.destroy()
    }

    // 确保容器存在
    await nextTick()
    const container = document.getElementById('flowChart')
    if (!container) {
      throw new Error('找不到图表容器 #flowChart')
    }

    // 创建新图表
    flowChart = new Chart({
      container: 'flowChart',
      autoFit: true,
      height: 400,
    })

    const data = generateFlowData()
    console.log('流水数据:', data)

    flowChart
      .line()
      .data(data)
      .encode('x', 'time')
      .encode('y', 'value')
      .encode('color', 'type')
      .axis('x', {
        title: timeRange.value === 'day' ? '小时' : timeRange.value === 'month' ? '日期' : '月份',
        labelAutoRotate: false
      })
      .axis('y', { title: '金额 (元)' })
      .tooltip({
        items: [{ channel: 'y', valueFormatter: '~s' }]
      })
      .animate('enter', { type: 'pathIn', duration: 1000 })

    flowChart.render()
  } catch (error) {
    console.error('初始化流水图表失败:', error)
    message.error('加载流水图表失败')
  } finally {
    chartLoading.value.flow = false
  }
}

// 初始化代理业绩排名图表
const initRankingChart = async () => {
  chartLoading.value.ranking = true
  try {
    // 销毁旧图表
    if (rankingChart) {
      rankingChart.destroy()
    }

    // 确保容器存在
    await nextTick()
    const container = document.getElementById('rankingChart')
    if (!container) {
      throw new Error('找不到图表容器 #rankingChart')
    }

    // 创建新图表
    rankingChart = new Chart({
      container: 'rankingChart',
      autoFit: true,
      height: 400,
    })

    const data = generateRankingData()
    console.log('排名数据:', data)

    rankingChart
      .interval()
      .data(data)
      .encode('x', 'agent')
      .encode('y', 'performance')
      .encode('color', 'agent')
      .axis('x', { 
        title: '代理名称',
        labelAutoHide: true
      })
      .axis('y', { title: '业绩 (元)' })
      .tooltip({
        items: [{ channel: 'y', valueFormatter: '~s' }]
      })
      .animate('enter', { type: 'fadeIn' })

    rankingChart.render()
  } catch (error) {
    console.error('初始化排名图表失败:', error)
    message.error('加载排名图表失败')
  } finally {
    chartLoading.value.ranking = false
  }
}

// 监听时间范围变化
watch([timeRange, selectedDate], () => {
  initFlowChart()
}, { deep: true })

// 初始化图表
onMounted(() => {
  // 添加延迟确保DOM完全加载
  setTimeout(() => {
    initFlowChart()
    initRankingChart()
  }, 100)
})

// 组件卸载时销毁图表
onBeforeUnmount(() => {
  if (flowChart) {
    flowChart.destroy()
    flowChart = null
  }
  if (rankingChart) {
    rankingChart.destroy()
    rankingChart = null
  }
})
</script>

<style scoped>
.content {
  margin-top: 20px;
}

.chart-container {
  width: 100%;
  height: 400px;
  position: relative;
}

/* 确保AntV图表能够正常渲染 */
canvas {
  display: block;
}
</style>