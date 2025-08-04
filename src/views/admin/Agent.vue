<template>
  <div>
    <a-page-header title="代理管理" />
    <div class="content">
      <a-card>
        <div class="table-operations">
          <a-input-search
            v-model:value="searchText"
            placeholder="输入代理名称/编号搜索"
            style="width: 300px"
            @search="handleSearch"
          />
          <a-button type="primary" @click="showModal" style="margin-left: 16px">
            <template #icon><plus-outlined /></template>
            新增代理
          </a-button>
        </div>

        <a-table
          :columns="columns"
          :dataSource="filteredData"
          :pagination="{ pageSize: 8 }"
          bordered
          style="margin-top: 16px"
          row-key="agentId"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'region'">
              {{ record.region.join('-') }}
            </template>
            <template v-else-if="column.key === 'rate'">
              {{ record.rate }}%
            </template>
            <template v-else-if="column.key === 'points'">
              <a-tag :color="getPointsColor(record.points)">
                {{ record.points.toLocaleString() }}
              </a-tag>
            </template>
            <template v-else-if="column.key === 'action'">
              <a-button type="link" size="small" @click="showPointsModal(record)">积分管理</a-button>
              <a-divider type="vertical" />
              <a-button type="link" size="small" @click="handleEdit(record)">编辑</a-button>
              <a-divider type="vertical" />
              <a-button type="link" size="small" danger @click="handleDelete(record)">删除</a-button>
            </template>
          </template>
        </a-table>
      </a-card>
    </div>

    <!-- 新增/编辑代理模态框 -->
    <a-modal
      v-model:visible="visible"
      :title="modalTitle"
      width="600px"
      @ok="handleOk"
      @cancel="handleCancel"
      :confirm-loading="confirmLoading"
    >
      <a-form
        :model="formState"
        :label-col="{ span: 6 }"
        :wrapper-col="{ span: 16 }"
        :rules="rules"
      >
        <a-form-item label="代理编号" name="agentId">
          <a-input 
            v-model:value="formState.agentId" 
            :disabled="!!currentId"
            placeholder="系统自动生成"
          />
        </a-form-item>
        <a-form-item label="用户名" name="username" required>
          <a-input v-model:value="formState.username" />
        </a-form-item>
        <a-form-item label="所在地区" name="region" required>
          <a-cascader
            v-model:value="formState.region"
            :options="regionOptions"
            placeholder="请选择省市区"
            :field-names="{ label: 'name', value: 'name', children: 'children' }"
          />
        </a-form-item>
        <a-form-item label="费率(%)" name="rate" required>
          <a-slider
            v-model:value="formState.rate"
            :min="10"
            :max="90"
            :step="5"
            :marks="{ 10: '10%', 50: '50%', 90: '90%' }"
          />
        </a-form-item>
        <a-form-item label="初始积分" name="points">
          <a-input-number 
            v-model:value="formState.points" 
            :min="0"
            :max="100000"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="累计订单数" name="totalOrders">
          <a-input-number 
            v-model:value="formState.totalOrders" 
            :min="0"
            style="width: 100%"
          />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 积分管理模态框 -->
    <a-modal
      v-model:visible="pointsVisible"
      :title="`积分管理 - ${currentAgent.username}`"
      width="500px"
      @ok="handlePointsOk"
      @cancel="pointsVisible = false"
    >
      <a-form layout="vertical">
        <a-form-item label="当前积分">
          <a-input-number 
            :value="currentAgent.points" 
            disabled
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="操作类型" required>
          <a-radio-group v-model:value="pointsOperation" button-style="solid">
            <a-radio-button value="add">增加</a-radio-button>
            <a-radio-button value="subtract">扣除</a-radio-button>
            <a-radio-button value="set">设置</a-radio-button>
          </a-radio-group>
        </a-form-item>
        <a-form-item label="积分数量" required>
          <a-input-number 
            v-model:value="pointsAmount" 
            :min="1"
            :max="pointsOperation === 'add' ? 100000 : currentAgent.points"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="操作备注">
          <a-textarea 
            v-model:value="pointsRemark" 
            placeholder="请输入操作原因（如：业绩奖励、违规扣除等）" 
            :rows="3"
          />
        </a-form-item>
        <a-alert
          v-if="pointsOperation === 'subtract' && pointsAmount > currentAgent.points"
          message="扣除积分不能超过当前积分"
          type="error"
          show-icon
        />
      </a-form>
    </a-modal>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, computed } from 'vue'
import { PlusOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import type { Rule } from 'ant-design-vue/es/form'
import dayjs from 'dayjs'
import { useAuthStore } from '../../stores/auth'

interface Agent {
  key: string
  agentId: string
  username: string
  region: string[]
  rate: number
  points: number
  totalOrders: number
  registerTime: string
}

// 表格列定义
const columns = [
  {
    title: '代理编号',
    dataIndex: 'agentId',
    key: 'agentId',
    width: 150,
    fixed: 'left'
  },
  {
    title: '用户名',
    dataIndex: 'username',
    key: 'username',
    width: 120
  },
  {
    title: '所在地区',
    dataIndex: 'region',
    key: 'region',
    width: 150
  },
  {
    title: '费率(%)',
    dataIndex: 'rate',
    key: 'rate',
    width: 100
  },
  {
    title: '当前积分',
    dataIndex: 'points',
    key: 'points',
    width: 120
  },
  {
    title: '累计订单',
    dataIndex: 'totalOrders',
    key: 'totalOrders',
    width: 100
  },
  {
    title: '注册时间',
    dataIndex: 'registerTime',
    key: 'registerTime',
    width: 180
  },
  {
    title: '操作',
    key: 'action',
    width: 200,
    fixed: 'right'
  }
]

// 地区选择数据
const regionOptions = [
  {
    name: '山西',
    children: [
      { name: '太原' },
      { name: '临汾' },
      { name: '大同' }
    ]
  },
  {
    name: '山东',
    children: [
      { name: '济南' },
      { name: '青岛' },
      { name: '烟台' }
    ]
  }
]

// 表单验证规则
const rules: Record<string, Rule[]> = {
  username: [
    { required: true, message: '请输入用户名' },
    { pattern: /^[\u4e00-\u9fa5a-zA-Z0-9_]{2,20}$/, message: '2-20位中文/英文/数字/下划线' }
  ],
  region: [
    { required: true, type: 'array', message: '请选择完整地区' }
  ],
  rate: [
    { required: true, message: '请设置费率' }
  ],
  points: [
    { required: true, message: '请设置初始积分' }
  ]
}

// 生成代理编号
const generateAgentId = () => {
  return 'AG' + dayjs().valueOf().toString().slice(-6)
}

// 表单状态
const formState = reactive({
  agentId: generateAgentId(),
  username: '',
  region: [] as string[],
  rate: 30,
  points: 1000, // 默认初始积分
  totalOrders: 0,
  registerTime: dayjs().format()
})

// 模拟数据
const data = ref<Agent[]>([
  {
    key: '1',
    agentId: 'AG394831',
    username: '山西代理01',
    region: ['山西', '临汾'],
    rate: 30,
    points: 5000,
    totalOrders: 42,
    registerTime: dayjs().subtract(1, 'month').format()
  },
  {
    key: '2',
    agentId: 'AG394832',
    username: '山东代理01',
    region: ['山东', '青岛'],
    rate: 25,
    points: 3200,
    totalOrders: 35,
    registerTime: dayjs().subtract(2, 'month').format()
  }
])

// 搜索功能
const searchText = ref('')
const filteredData = computed(() => {
  return searchText.value
    ? data.value.filter(item => 
        item.username.includes(searchText.value) || 
        item.agentId.includes(searchText.value))
    : data.value
})

// 积分颜色
const getPointsColor = (points: number) => {
  if (points > 8000) return 'green'
  if (points > 3000) return 'blue'
  if (points > 1000) return 'orange'
  return 'red'
}

// 代理操作模态框
const visible = ref(false)
const confirmLoading = ref(false)
const modalTitle = ref('新增代理')
const currentId = ref<string | null>(null)

const showModal = () => {
  modalTitle.value = '新增代理'
  currentId.value = null
  Object.assign(formState, {
    agentId: generateAgentId(),
    username: '',
    region: [],
    rate: 30,
    points: 1000,
    totalOrders: 0,
    registerTime: dayjs().format()
  })
  visible.value = true
}

const handleEdit = (record: Agent) => {
  modalTitle.value = '编辑代理'
  currentId.value = record.key
  Object.assign(formState, {
    ...record,
    region: [...record.region]
  })
  visible.value = true
}

const handleOk = () => {
  confirmLoading.value = true
  
  setTimeout(() => {
    if (currentId.value) {
      // 更新
      const index = data.value.findIndex(item => item.key === currentId.value)
      if (index !== -1) {
        data.value[index] = {
          ...data.value[index],
          ...formState
        }
      }
    } else {
      // 新增
      data.value.push({
        key: dayjs().valueOf().toString(),
        ...formState
      })
    }
    
    message.success(modalTitle.value + '成功')
    confirmLoading.value = false
    visible.value = false
  }, 800)
}

const handleCancel = () => {
  visible.value = false
}

const handleDelete = (record: Agent) => {
  data.value = data.value.filter(item => item.key !== record.key)
  message.success('删除成功')
}

const handleSearch = () => {
  // 搜索逻辑已在 computed 中实现
}

// 积分管理相关
const pointsVisible = ref(false)
const currentAgent = ref<Agent>({
  key: '',
  agentId: '',
  username: '',
  region: [],
  rate: 0,
  points: 0,
  totalOrders: 0,
  registerTime: ''
})
const pointsOperation = ref<'add' | 'subtract' | 'set'>('add')
const pointsAmount = ref(100)
const pointsRemark = ref('')

const showPointsModal = (agent: Agent) => {
  currentAgent.value = { ...agent }
  pointsOperation.value = 'add'
  pointsAmount.value = 100
  pointsRemark.value = ''
  pointsVisible.value = true
}

const handlePointsOk = () => {
  if (pointsOperation.value === 'subtract' && pointsAmount.value > currentAgent.value.points) {
    message.error('扣除积分不能超过当前积分')
    return
  }

  const authStore = useAuthStore()
  let newPoints = currentAgent.value.points

  switch (pointsOperation.value) {
    case 'add':
      newPoints += pointsAmount.value
      break
    case 'subtract':
      newPoints = Math.max(0, newPoints - pointsAmount.value)
      break
    case 'set':
      newPoints = pointsAmount.value
      break
  }

  // 更新本地数据
  const index = data.value.findIndex(a => a.key === currentAgent.value.key)
  if (index !== -1) {
    data.value[index].points = newPoints
  }

  // 记录操作日志
  const log = {
    time: dayjs().format('YYYY-MM-DD HH:mm:ss'),
    operator: authStore.user?.username || '系统',
    agent: currentAgent.value.username,
    type: pointsOperation.value,
    amount: pointsAmount.value,
    newPoints,
    remark: pointsRemark.value
  }
  console.log('积分操作记录:', log)

  message.success(`成功${ 
    pointsOperation.value === 'add' ? '增加' : 
    pointsOperation.value === 'subtract' ? '扣除' : '设置'
  } ${pointsAmount.value}积分`)
  pointsVisible.value = false
}
</script>

<style scoped>
.content {
  margin-top: 20px;
}

.table-operations {
  display: flex;
  margin-bottom: 16px;
}

.table-operations > * {
  margin-right: 8px;
}

.ant-slider {
  margin-top: 10px;
}
</style>