<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useTaskStore, type DailyInstance } from '../stores/task'
import { useDictStore } from '../stores/dict'
import CreateDrawer from '../components/CreateDrawer.vue'

const taskStore = useTaskStore()
const dictStore = useDictStore()
const currentPage = ref(1)
const pageSize = 10
const editingTemplateId = ref<string | null>(null)
const hasMoreData = ref(true)

const groupedByDate = computed(() => {
  const groups: Record<string, DailyInstance[]> = {}
  for (const inst of taskStore.instances) {
    if (!groups[inst.instance_date]) groups[inst.instance_date] = []
    groups[inst.instance_date].push(inst)
  }
  return groups
})

const dateKeys = computed(() => Object.keys(groupedByDate.value).sort())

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
  const d = new Date(dateStr)
  return `${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日 周${weekDayNames[d.getDay()]}`
}

function getDateProgress(dateStr: string) {
  const items = groupedByDate.value[dateStr] || []
  const total = items.length
  const done = items.filter(i => i.is_completed).length
  return { total, done }
}

async function loadPage(page: number) {
  if (page < 1) return
  currentPage.value = page
  const res = await taskStore.loadInstancesPage(page, pageSize)
  hasMoreData.value = taskStore.instances.length >= pageSize
}

async function toggleComplete(inst: DailyInstance) {
  await taskStore.toggleInstance(inst.id)
  inst.is_completed = inst.is_completed ? 0 : 1
}

function openEdit(inst: DailyInstance) {
  editingTemplateId.value = inst.template_id
}

function onEditSaved() {
  editingTemplateId.value = null
  loadPage(currentPage.value)
}

onMounted(async () => {
  await dictStore.loadDicts()
  await taskStore.loadTemplates()
  await loadPage(1)
})
</script>

<template>
  <div class="flex flex-col h-full bg-[#f8f4e8]">
    <div class="bg-white border-b border-gray-200 px-3.5 py-2.5 flex items-center gap-2.5">
      <div class="flex items-center gap-1.5 bg-gray-100 rounded-lg px-2.5 py-1.5 cursor-pointer">
        <span class="text-sm text-[#57534e] font-medium">📅 日期选择 ▾</span>
      </div>
      <div class="px-3 py-1 bg-amber-400 rounded-md text-xs text-white font-medium cursor-pointer">回到今天</div>
      <div class="ml-auto text-xs text-gray-400">第 {{ currentPage }} 页</div>
    </div>

    <div class="flex-1 overflow-y-auto p-3">
      <div v-for="dateStr in dateKeys" :key="dateStr" class="mb-3.5">
        <div class="text-sm font-semibold text-amber-800 mb-1.5 flex items-center gap-2">
          {{ formatDateDisplay(dateStr) }}
          <span class="text-[10px] text-gray-400 font-normal bg-gray-100 rounded px-1.5 py-0.5">完成 {{ getDateProgress(dateStr).done }}/{{ getDateProgress(dateStr).total }}</span>
        </div>
        <div v-for="inst in groupedByDate[dateStr]" :key="inst.id" class="rounded-lg p-2.5 mb-1.5 border" :class="inst.is_completed ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'">
          <div class="flex items-start gap-2">
            <div class="w-5 h-5 rounded flex items-center justify-center shrink-0 cursor-pointer mt-0.5" :class="inst.is_completed ? 'bg-emerald-500 text-white text-[11px]' : 'border-2 border-gray-300'" @click="toggleComplete(inst)">{{ inst.is_completed ? '✓' : '' }}</div>
            <div class="flex-1 min-w-0">
              <div class="flex justify-between items-start">
                <div>
                  <div class="text-sm font-medium" :class="inst.is_completed ? 'text-emerald-800 line-through' : 'text-[#57534e]'">{{ inst.name }}</div>
                  <div v-if="inst.description" class="text-[11px] text-gray-400 mt-0.5">{{ inst.description }}</div>
                  <div class="text-[11px] text-gray-400 mt-1 flex gap-2 flex-wrap">
                    <span>{{ getAssigneeLabel(inst.assignee) }}</span>
                    <span>⏰ {{ inst.preferred_time }}</span>
                    <span class="bg-amber-50 rounded px-1.5 py-0.5 text-amber-700">{{ inst.schedule_type === 'daily' ? '每天' : inst.schedule_type }}</span>
                    <span v-if="inst.is_completed && inst.completed_at" class="text-emerald-600">✓ {{ inst.completed_at.slice(11, 16) }} 完成</span>
                  </div>
                </div>
                <div class="w-7 h-7 rounded-md flex items-center justify-center cursor-pointer text-sm shrink-0" :class="inst.is_completed ? 'bg-amber-400 text-white shadow' : 'bg-gray-100 text-gray-400 border border-gray-200'" @click="openEdit(inst)">✎</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div v-if="taskStore.instances.length === 0" class="text-xs text-gray-300 text-center py-8 border-dashed border border-gray-200 rounded">📋 暂无待办任务，点击右下角 + 创建吧~</div>
    </div>

    <div class="bg-white border-t border-gray-200 px-3.5 py-2.5 flex items-center justify-center gap-3">
      <span class="text-xs text-gray-400 cursor-pointer" :class="currentPage <= 1 ? 'opacity-30 cursor-default' : ''" @click="loadPage(currentPage - 1)">‹ 上一页</span>
      <span class="text-xs text-[#57534e] font-medium">第 {{ currentPage }} 页</span>
      <span class="text-xs text-gray-400 cursor-pointer" :class="!hasMoreData ? 'opacity-30 cursor-default' : ''" @click="loadPage(currentPage + 1)">下一页 ›</span>
    </div>

    <CreateDrawer v-if="editingTemplateId" :templateId="editingTemplateId" @close="editingTemplateId = null" @saved="onEditSaved" />
  </div>
</template>
