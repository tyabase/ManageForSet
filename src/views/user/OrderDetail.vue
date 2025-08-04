<template>
  <div>
    <a-page-header title="订单管理">
      <template #extra>
        <a-tag color="green">当前积分：{{ currentPoints.toLocaleString() }}</a-tag>
        <span style="margin: 0 8px">|</span>
        <span>费率：{{ agentRate }}%</span>
      </template>
    </a-page-header>

    <div class="content">
      <a-card>
        <div class="table-header">
          <a-input-search
            v-model:value="searchText"
            placeholder="输入订单编号/姓名/电话搜索"
            style="width: 300px"
            @search="handleSearch"
            enter-button
          />
          <a-button 
            type="primary" 
            @click="showCreateModal"
            :disabled="currentPoints < calculateCost()"
          >
            <template #icon><plus-outlined /></template>
            新建订单
          </a-button>
        </div>

        <a-table
          :columns="columns"
          :dataSource="filteredOrders"
          :pagination="{ pageSize: 8 }"
          rowKey="orderId"
          bordered
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'status'">
              <a-tag :color="getStatusColor(record.status)">
                {{ statusText[record.status] }}
              </a-tag>
            </template>
            <template v-else-if="column.key === 'enterprise' && !record.enterprise">
              <span style="color: #999">个人订单</span>
            </template>
            <template v-else-if="column.key === 'action'">
              <a-button type="link" size="small" @click="showDetailModal(record)">查看</a-button>
              <a-divider type="vertical" />
              <a-button 
                type="link" 
                size="small" 
                @click="showEditModal(record)"
                :disabled="!canEdit(record)"
              >
                修改
              </a-button>
              <a-divider type="vertical" />
              <a-button 
                type="link" 
                size="small" 
                danger 
                @click="handleDelete(record)"
                :disabled="!canDelete(record)"
              >
                删除
              </a-button>
            </template>
          </template>
        </a-table>
      </a-card>
    </div>

    <!-- 订单编辑/创建模态框 -->
    <a-modal
      v-model:visible="orderModal.visible"
      :title="orderModal.title"
      width="800px"
      :confirm-loading="orderModal.loading"
      @ok="handleOrderSubmit"
      @cancel="closeOrderModal"
    >
      <a-form
        ref="formRef"
        :model="orderForm"
        :label-col="{ span: 4 }"
        :wrapper-col="{ span: 18 }"
        :rules="orderRules"
      >
        <a-form-item label="订单编号" name="orderId">
          <a-input v-model:value="orderForm.orderId" disabled />
        </a-form-item>
        <a-form-item label="快递单号" name="trackingNumber">
          <a-input v-model:value="orderForm.trackingNumber" />
        </a-form-item>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="姓名" name="name">
              <a-input v-model:value="orderForm.name" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="电话" name="phone">
              <a-input v-model:value="orderForm.phone" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="收件地址" name="address">
          <a-textarea v-model:value="orderForm.address" :rows="2" />
        </a-form-item>
        <a-form-item label="企业名称" name="enterprise">
          <a-input v-model:value="orderForm.enterprise" />
        </a-form-item>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="账号">
              <a-input v-model:value="orderForm.supplementAccount" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="密码">
              <a-input-password v-model:value="orderForm.supplementPassword" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="物流状态" name="status">
          <a-select v-model:value="orderForm.status">
            <a-select-option :value="1">待发货</a-select-option>
            <a-select-option :value="2">已发货</a-select-option>
            <a-select-option :value="3">运输中</a-select-option>
          </a-select>
        </a-form-item>
        <a-alert
          v-if="orderModal.mode === 'edit'"
          message="修改订单将消耗积分"
          type="warning"
          show-icon
        />
      </a-form>
    </a-modal>

    <!-- 订单详情模态框 -->
    <a-modal
      v-model:visible="detailModal.visible"
      title="订单详情"
      width="700px"
      :footer="null"
    >
      <a-descriptions bordered :column="2">
        <a-descriptions-item label="订单编号">{{ detailData.orderId }}</a-descriptions-item>
        <a-descriptions-item label="快递单号">{{ detailData.trackingNumber }}</a-descriptions-item>
        <a-descriptions-item label="姓名">{{ detailData.name }}</a-descriptions-item>
        <a-descriptions-item label="电话">{{ detailData.phone }}</a-descriptions-item>
        <a-descriptions-item label="收件地址" :span="2">{{ detailData.address }}</a-descriptions-item>
        <a-descriptions-item label="企业名称">
          {{ detailData.enterprise || '个人订单' }}
        </a-descriptions-item>
        <a-descriptions-item label="物流状态">
          <a-tag :color="getStatusColor(detailData.status)">
            {{ statusText[detailData.status] }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="账号">
          {{ detailData.supplementAccount || '无' }}
        </a-descriptions-item>
        <a-descriptions-item label="密码">
          {{ detailData.supplementPassword || '无' }}
        </a-descriptions-item>
        <a-descriptions-item label="创建时间">{{ detailData.createTime }}</a-descriptions-item>
        <a-descriptions-item label="代理编号">{{ detailData.agentId }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { PlusOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import type { Rule } from 'ant-design-vue/es/form'
import type { FormInstance } from 'ant-design-vue'
import dayjs from 'dayjs'
import { useAuthStore } from '../../stores/auth'

interface Order {
  orderId: string
  trackingNumber: string
  name: string
  phone: string
  address: string
  enterprise: string
  supplementAccount?: string
  supplementPassword?: string
  status: number
  createTime: string
  agentId: string
}

// 表单引用
const formRef = ref<FormInstance>()

// 代理信息
const authStore = useAuthStore()
const agentRate = ref(30)
const currentPoints = ref(1000)

// 计算操作成本
const calculateCost = () => {
  return Math.floor(1000 * (agentRate.value / 100))
}

// 表格列定义
const columns = [
  {
    title: '订单编号',
    dataIndex: 'orderId',
    key: 'orderId',
    width: 180,
    fixed: 'left'
  },
  {
    title: '姓名',
    dataIndex: 'name',
    key: 'name',
    width: 120
  },
  {
    title: '电话',
    dataIndex: 'phone',
    key: 'phone',
    width: 150
  },
  {
    title: '企业名称',
    dataIndex: 'enterprise',
    key: 'enterprise',
    width: 180
  },
  {
    title: '物流状态',
    dataIndex: 'status',
    key: 'status',
    width: 120
  },
  {
    title: '操作',
    key: 'action',
    width: 200,
    fixed: 'right'
  }
]

// 状态文本映射
const statusText: Record<number, string> = {
  1: '待发货',
  2: '已发货',
  3: '运输中',
  4: '已签收',
  5: '已取消'
}

// 状态颜色
const getStatusColor = (status: number) => {
  const colors: Record<number, string> = {
    1: 'orange',
    2: 'blue',
    3: 'purple',
    4: 'green',
    5: 'red'
  }
  return colors[status] || 'gray'
}

// 订单数据
const orders = ref<Order[]>([])
const searchText = ref('')

// 获取当前代理的订单
const fetchOrders = () => {
  orders.value = [
    {
      orderId: 'ORD-' + dayjs().valueOf().toString().slice(-8),
      trackingNumber: 'SF' + Math.random().toString(36).slice(2, 10).toUpperCase(),
      name: '张客户',
      phone: '13800138001',
      address: '北京市朝阳区建国路88号',
      enterprise: '北京测试有限公司',
      supplementAccount: 'test123',
      supplementPassword: 'password123',
      status: 2,
      createTime: dayjs().subtract(2, 'days').format('YYYY-MM-DD HH:mm'),
      agentId: authStore.user?.username || ''
    }
  ]
}

// 过滤订单
const filteredOrders = computed(() => {
  return orders.value.filter(order => {
    const keyword = searchText.value.toLowerCase()
    return (
      !keyword ||
      order.orderId.includes(keyword) ||
      order.name.includes(keyword) ||
      order.phone.includes(keyword) ||
      (order.enterprise && order.enterprise.toLowerCase().includes(keyword))
    )
  })
})

// 订单表单
const orderForm = reactive({
  orderId: '',
  trackingNumber: '',
  name: '',
  phone: '',
  address: '',
  enterprise: '',
  supplementAccount: '',
  supplementPassword: '',
  status: 1
})

// 表单验证规则
const orderRules: Record<string, Rule[]> = {
  trackingNumber: [
    { required: true, message: '请输入快递单号' },
    { pattern: /^[A-Za-z0-9]{8,20}$/, message: '8-20位字母或数字' }
  ],
  name: [
    { required: true, message: '请输入客户姓名' },
    { pattern: /^[\u4e00-\u9fa5]{2,10}$/, message: '2-10位中文姓名' }
  ],
  phone: [
    { required: true, message: '请输入联系电话' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确手机号' }
  ],
  address: [
    { required: true, message: '请输入收件地址' },
    { min: 5, message: '地址至少5个字符' }
  ],
  status: [
    { required: true, message: '请选择物流状态' }
  ]
}

// 订单模态框控制
const orderModal = reactive({
  visible: false,
  loading: false,
  title: '',
  mode: 'create' as 'create' | 'edit',
  currentOrderId: ''
})

// 详情模态框
const detailModal = reactive({
  visible: false,
})
const detailData = reactive<Order>({
  orderId: '',
  trackingNumber: '',
  name: '',
  phone: '',
  address: '',
  enterprise: '',
  status: 1,
  createTime: '',
  agentId: ''
})

// 显示详情模态框
const showDetailModal = (order: Order) => {
  Object.assign(detailData, order)
  detailModal.visible = true
}

// 显示创建订单模态框
const showCreateModal = () => {
  if (currentPoints.value < calculateCost()) {
    message.warning(`积分不足，需要 ${calculateCost()} 积分`)
    return
  }

  orderModal.mode = 'create'
  orderModal.title = '新建订单'
  orderModal.currentOrderId = ''
  Object.assign(orderForm, {
    orderId: 'ORD-' + dayjs().valueOf().toString().slice(-8),
    trackingNumber: '',
    name: '',
    phone: '',
    address: '',
    enterprise: '',
    supplementAccount: '',
    supplementPassword: '',
    status: 1
  })
  orderModal.visible = true
}

// 显示编辑订单模态框
const showEditModal = (order: Order) => {
  if (currentPoints.value < calculateCost()) {
    message.warning(`积分不足，需要 ${calculateCost()} 积分`)
    return
  }

  orderModal.mode = 'edit'
  orderModal.title = '修改订单'
  orderModal.currentOrderId = order.orderId
  Object.assign(orderForm, {
    ...order
  })
  orderModal.visible = true
}

// 关闭订单模态框
const closeOrderModal = () => {
  orderModal.visible = false
  formRef.value?.resetFields()
}

// 提交订单
const handleOrderSubmit = async () => {
  try {
    // 验证表单
    await formRef.value?.validate()
    
    orderModal.loading = true

    if (orderModal.mode === 'create') {
      // 新增订单
      orders.value.unshift({
        ...orderForm,
        createTime: dayjs().format('YYYY-MM-DD HH:mm'),
        agentId: authStore.user?.username || ''
      })
      message.success('订单创建成功')
    } else {
      // 修改订单
      const index = orders.value.findIndex(o => o.orderId === orderModal.currentOrderId)
      if (index !== -1) {
        orders.value[index] = {
          ...orders.value[index],
          ...orderForm
        }
      }
      // 扣除积分
      currentPoints.value -= calculateCost()
      message.success(`订单修改成功，已扣除 ${calculateCost()} 积分`)
    }
    closeOrderModal()
  } catch (error) {
    console.error('表单验证失败:', error)
  } finally {
    orderModal.loading = false
  }
}

// 删除订单
const handleDelete = (order: Order) => {
  if (order.status > 2) {
    message.warning('已发货订单不能删除')
    return
  }

  orders.value = orders.value.filter(o => o.orderId !== order.orderId)
  message.success('订单删除成功')
}

// 检查编辑权限
const canEdit = (order: Order) => {
  return order.status < 4 && currentPoints.value >= calculateCost()
}

// 检查删除权限
const canDelete = (order: Order) => {
  return order.status < 3
}

// 搜索
const handleSearch = () => {
  // 已在 computed 中实现
}

// 初始化
onMounted(() => {
  fetchOrders()
  agentRate.value = 30
  currentPoints.value = 1000
})
</script>

<style scoped>
.content {
  margin-top: 20px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 16px;
}

@media (max-width: 768px) {
  .table-header {
    flex-direction: column;
  }
}

.ant-descriptions-item {
  padding-bottom: 12px;
}
</style>