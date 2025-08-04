<template>
  <div>
    <a-page-header title="订单总览" />
    <div class="content">
      <a-card>
        <div class="table-header">
          <a-input-search
            v-model:value="searchText"
            placeholder="输入订单编号/姓名/电话搜索"
            style="width: 400px"
            @search="handleSearch"
            enter-button
          />
          <div class="table-extra">
            <a-range-picker v-model:value="dateRange" style="margin-right: 16px" />
            <a-button type="primary">
              <template #icon><export-outlined /></template>
              导出
            </a-button>
          </div>
        </div>

        <a-table
          :columns="columns"
          :dataSource="filteredOrders"
          :pagination="{ pageSize: 10, showSizeChanger: true }"
          bordered
          row-key="orderId"
          style="margin-top: 16px"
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
          </template>
        </a-table>
      </a-card>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { ExportOutlined } from '@ant-design/icons-vue'
import dayjs from 'dayjs'
import type { Dayjs } from 'dayjs'

interface Order {
  orderId: string
  trackingNumber: string
  name: string
  phone: string
  address: string
  enterprise: string
  status: number
  createTime: string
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
    title: '快递单号',
    dataIndex: 'trackingNumber',
    key: 'trackingNumber',
    width: 180
  },
  {
    title: '姓名',
    dataIndex: 'name',
    key: 'name',
    width: 120
  },
  {
    title: '联系电话',
    dataIndex: 'phone',
    key: 'phone',
    width: 150
  },
  {
    title: '收件地址',
    dataIndex: 'address',
    key: 'address',
    width: 250,
    ellipsis: true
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
    width: 120,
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

// 模拟订单数据
const orders = ref<Order[]>([
  {
    orderId: 'ORD' + dayjs().valueOf().toString().slice(-8),
    trackingNumber: 'YT' + Math.random().toString(36).slice(2, 12).toUpperCase(),
    name: '张三',
    phone: '13800138001',
    address: '山西省临汾市尧都区解放路58号',
    enterprise: '临汾贸易有限公司',
    status: 2,
    createTime: dayjs().subtract(2, 'days').format()
  },
  {
    orderId: 'ORD' + dayjs().valueOf().toString().slice(-9, -1),
    trackingNumber: 'SF' + Math.random().toString(36).slice(2, 12).toUpperCase(),
    name: '李四',
    phone: '13900139002',
    address: '山东省青岛市市南区香港中路12号',
    enterprise: '',
    status: 3,
    createTime: dayjs().subtract(1, 'week').format()
  },
  {
    orderId: 'ORD' + dayjs().valueOf().toString().slice(-7, -1),
    trackingNumber: 'JD' + Math.random().toString(36).slice(2, 12).toUpperCase(),
    name: '王五',
    phone: '13700137003',
    address: '北京市朝阳区建国门外大街1号国贸大厦A座',
    enterprise: '北京国际贸易有限公司',
    status: 4,
    createTime: dayjs().subtract(3, 'days').format()
  }
])

// 搜索功能
const searchText = ref('')
const dateRange = ref<[Dayjs, Dayjs]>([
  dayjs().subtract(1, 'month'),
  dayjs()
])

const filteredOrders = computed(() => {
  return orders.value.filter(order => {
    // 日期筛选
    const [start, end] = dateRange.value
    const orderDate = dayjs(order.createTime)
    const dateMatch = orderDate.isAfter(start) && orderDate.isBefore(end)
    
    // 关键词筛选
    const keyword = searchText.value.toLowerCase()
    const keywordMatch = 
      !keyword || 
      order.orderId.includes(keyword) || 
      order.name.includes(keyword) || 
      order.phone.includes(keyword) ||
      (order.enterprise && order.enterprise.toLowerCase().includes(keyword))
    
    return dateMatch && keywordMatch
  })
})

// 状态标签颜色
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

const handleSearch = () => {
  // 搜索逻辑已在 computed 中实现
}

// 模拟加载数据
onMounted(() => {
  // 实际项目中这里应该是API调用
  // fetchOrders().then(data => orders.value = data)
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

.table-extra {
  display: flex;
  align-items: center;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .table-header {
    flex-direction: column;
  }
  
  .table-extra {
    margin-top: 12px;
    justify-content: flex-end;
  }
}
</style>