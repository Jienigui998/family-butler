<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTaskStore, type DailyInstance } from '../../stores/task'
import { useDictStore } from '../../stores/dict'
import CreateBottomSheet from '../../components/h5/CreateBottomSheet.vue'
import { formatScheduleLabel } from '../../utils/schedule-label'

const route = useRoute()
const router = useRouter()
const taskStore = useTaskStore()
const dictStore = useDictStore()

const currentPage = ref(1)
const pageSize = 100
const totalItems = ref(0)
const editingTemplateId = ref<string | null>(null)
const creatingNew = ref(false)
const hasMoreData = ref(true)
const jumpDate = ref('')
const dateMode = ref(false)
const currentFilterDate = ref('')
const listStatus = ref<'pending' | 'all'>('pending')
const loading = ref(false)

const groupedByDate = computed(() => {
  const groups: Record<string, DailyInstance[]> = {}
  for (const inst of taskStore.instances) {
    if (!groups[inst.instance_date]) groups[inst.instance_date] = []
    groups[inst.instance_date].push(inst)
  }
  return groups
})

const dateKeys = computed(() => Object.keys(groupedByDate.value).sort())

const totalPages = computed(() => Math.max(1, Math.ceil(totalItems.value / pageSize)))

function getCategoryLabel(cat: string): string {
  const found = dictStore.categories.find(c => c.dict_id === cat)
  return found ? found.dict_name : cat
}

function getAssigneeLabel(ass: string): string {
  const found = dictStore.assignees.find(a => a.dict_id === ass)
  return found ? found.dict_name : ass
}

const weekDayNames = ['日','一','二','三','四','五','六']

function formatDateDisplay(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00')
  return `${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日 周${weekDayNames[d.getDay()]}`
}

function formatCompletedTime(val: string | null): string {
  if (!val) return ''
  if (val.length <= 5) return val
  try {
    return new Date(val).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })
  } catch { return val.slice(11, 16) }
}

function getDateProgress(dateStr: string) {
  const stats = taskStore.dateStats[dateStr]
  if (stats) return { total: stats.total, done: stats.done }
  const items = groupedByDate.value[dateStr] || []
  return { total: items.length, done: items.filter(i => i.is_completed).length }
}

async function loadPage(page: number) {
  if (page < 1 || page > totalPages.value) return
  loading.value = true
  dateMode.value = false
  currentFilterDate.value = ''
  currentPage.value = page
  const res = await taskStore.loadInstancesPage(page, pageSize, listStatus.value)
  totalItems.value = res.total
  hasMoreData.value = res.has_more
  loading.value = false
}

async function toggleComplete(inst: DailyInstance) {
  const res = await taskStore.toggleInstance(inst.id)
  inst.is_completed = res.is_completed
  inst.completed_at = res.completed_at
}

function openEdit(inst: DailyInstance) {
  editingTemplateId.value = inst.template_id
}

function onEditSaved() {
  editingTemplateId.value = null
  if (dateMode.value && currentFilterDate.value) {
    taskStore.loadInstancesByDate(currentFilterDate.value, listStatus.value)
  } else {
    loadPage(currentPage.value)
  }
}

async function jumpToDate() {
  if (!jumpDate.value) return
  dateMode.value = true
  currentFilterDate.value = jumpDate.value
  await taskStore.loadInstancesByDate(jumpDate.value, listStatus.value)
}

function goToday() {
  jumpDate.value = ''
  dateMode.value = false
  currentFilterDate.value = ''
  loadPage(1)
}

function switchStatus(s: 'pending' | 'all') {
  listStatus.value = s
  if (dateMode.value && currentFilterDate.value) {
    taskStore.loadInstancesByDate(currentFilterDate.value, s)
  } else {
    loadPage(1)
  }
}

onMounted(async () => {
  await dictStore.loadDicts()
  await taskStore.loadTemplates()
  const queryDate = route.query.date as string | undefined
  if (queryDate) {
    jumpDate.value = queryDate
    dateMode.value = true
    currentFilterDate.value = queryDate
    await taskStore.loadInstancesByDate(queryDate, listStatus.value)
  } else {
    await loadPage(1)
  }
})
</script>

<template>
  <div class="flex flex-col h-full bg-[#f8f4e8]">
    <!-- 顶栏 -->
    <div class="bg-white border-b border-gray-200 px-3 py-2.5">
      <div class="flex items-center gap-2 mb-2">
        <div class="flex bg-gray-100 rounded-md p-0.5 gap-0.5">
          <div class="px-3 py-1 rounded text-xs font-medium cursor-pointer min-h-[32px] flex items-center" :class="listStatus === 'pending' ? 'bg-amber-400 text-white shadow-sm' : 'bg-white border border-gray-200 text-gray-400'" @click="switchStatus('pending')">待办 ({{ totalItems }})</div>
          <div class="px-3 py-1 rounded text-xs font-medium cursor-pointer min-h-[32px] flex items-center" :class="listStatus === 'all' ? 'bg-amber-400 text-white shadow-sm' : 'bg-white border border-gray-200 text-gray-400'" @click="switchStatus('all')">全部</div>
        </div>
      </div>
      <div class="flex items-center gap-1.5 flex-wrap">
        <input v-model="jumpDate" type="date"
          class="bg-[#f8f4e8] border border-gray-200 rounded-lg px-2 py-1.5 text-xs text-[#57534e] outline-none focus:border-amber-400 shrink-0 max-w-[140px]"
          @change="jumpToDate()" />
        <div class="shrink-0 px-2.5 py-1.5 bg-amber-400 rounded-md text-xs text-white font-medium cursor-pointer select-none" @click="jumpToDate()">跳转</div>
        <div class="shrink-0 px-2.5 py-1.5 bg-white border border-amber-400 rounded-md text-xs text-amber-600 font-medium cursor-pointer select-none" @click="goToday()">今天</div>
        <div class="text-[10px] text-gray-400 ml-auto">{{ dateMode ? `📅 ${currentFilterDate}` : `页 ${currentPage}/${totalPages}` }}</div>
      </div>
    </div>

    <!-- 列表 -->
    <div class="flex-1 overflow-y-auto px-3 py-2">
      <div v-if="dateMode && taskStore.instances.length === 0" class="text-xs text-gray-300 text-center py-8 border-dashed border border-gray-200 rounded">📅 {{ currentFilterDate }} 没有待办任务</div>
      <div v-for="dateStr in dateKeys" :key="dateStr" class="mb-3">
        <div class="text-sm font-semibold text-amber-800 mb-1.5 flex items-center gap-2">
          {{ formatDateDisplay(dateStr) }}
          <span class="text-[10px] text-gray-400 font-normal bg-gray-100 rounded px-1.5 py-0.5">完成 {{ getDateProgress(dateStr).done }}/{{ getDateProgress(dateStr).total }}</span>
        </div>
        <div v-for="inst in groupedByDate[dateStr]" :key="inst.id" class="rounded-lg px-3 py-2.5 mb-1.5 border" :class="inst.is_completed ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'">
          <div class="flex items-start gap-2.5">
            <div class="w-5 h-5 rounded flex items-center justify-center shrink-0 cursor-pointer mt-0.5" :class="inst.is_completed ? 'bg-emerald-500 text-white text-[11px]' : (inst.is_important ? 'border-2 border-red-400' : 'border-2 border-gray-300')" @click="toggleComplete(inst)">{{ inst.is_completed ? '✓' : '' }}</div>
            <div class="flex-1 min-w-0">
              <div class="flex items-start gap-1">
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span v-if="inst.is_important && !inst.is_completed" class="text-[10px] text-white bg-red-500 rounded px-1.5 py-0.5 font-medium shrink-0">重要</span>
                    <span class="text-sm font-medium" :class="inst.is_completed ? 'text-emerald-800 line-through' : (inst.is_important ? 'text-red-800 font-semibold' : 'text-[#57534e]')">{{ inst.name }}</span>
                    <span v-if="inst.is_active != null && inst.is_active === 0" class="text-[9px] text-white bg-red-500 rounded px-1.5 py-0.5 font-medium">已停用</span>
                  </div>
                  <div v-if="inst.description" class="text-[11px] text-gray-400 mt-0.5">{{ inst.description }}</div>
                  <div class="text-[11px] text-gray-400 mt-1 flex gap-2 flex-wrap">
                    <span>{{ getAssigneeLabel(inst.assignee) }}</span>
                    <span>⏰ {{ inst.preferred_time }}</span>
                    <span class="bg-amber-50 rounded px-1.5 py-0.5 text-amber-700">{{ formatScheduleLabel(inst.schedule_type, inst.schedule_config) }} · {{ getCategoryLabel(inst.category) }}</span>
                    <span v-if="inst.is_completed && inst.completed_at" class="text-emerald-600">✓ {{ formatCompletedTime(inst.completed_at) }} 完成</span>
                  </div>
                </div>
                <div class="w-7 h-7 rounded-md flex items-center justify-center cursor-pointer text-sm shrink-0 bg-amber-50 text-amber-500" @click="openEdit(inst)">✎</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div v-if="!dateMode && hasMoreData && currentPage < totalPages" class="text-center py-3">
        <span class="text-xs text-amber-400 font-medium cursor-pointer" @click="loadPage(currentPage + 1)">加载更多 ›</span>
      </div>
      <div v-if="!dateMode && taskStore.instances.length === 0 && !loading" class="text-xs text-gray-300 text-center py-8 border-dashed border border-gray-200 rounded">📋 暂无待办任务，点击 + 创建吧~</div>
    </div>

    <!-- 创建/编辑 -->
    <CreateBottomSheet v-if="editingTemplateId" :templateId="editingTemplateId" @close="editingTemplateId = null" @saved="onEditSaved" />
    <CreateBottomSheet v-if="creatingNew" @close="creatingNew = false" @saved="onEditSaved" />

    <!-- FAB -->
    <div class="fixed z-20 flex flex-col items-center gap-1" style="bottom:62px;right:16px">
      <div class="w-[52px] h-[52px] bg-gradient-to-br from-amber-400 to-orange-400 rounded-full flex items-center justify-center shadow-lg cursor-pointer text-[26px] text-white font-light" @click="creatingNew = true">+</div>
    </div>
  </div>
</template>
