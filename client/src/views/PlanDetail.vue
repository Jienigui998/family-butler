<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePlanStore, type PlanInstance } from '../stores/plan'
import { useTaskStore } from '../stores/task'
import { useDictStore } from '../stores/dict'
import CreateDrawer from '../components/CreateDrawer.vue'

const route = useRoute()
const router = useRouter()
const planStore = usePlanStore()
const taskStore = useTaskStore()
const dictStore = useDictStore()

const currentPage = ref(1)
const pageSize = 50
const editingTemplateId = ref<string | null>(null)

const totalPages = computed(() => Math.max(1, Math.ceil(planStore.planInstancesTotal / pageSize)))

onMounted(async () => {
  await dictStore.loadDicts()
  await taskStore.loadTemplates()
  await planStore.loadPlanDetail(route.params.id as string)
  await loadPage(1)
})

async function loadPage(page: number) {
  if (page < 1 || page > totalPages.value) return
  currentPage.value = page
  await planStore.loadPlanInstances(route.params.id as string, page, pageSize)
}

async function toggleComplete(inst: PlanInstance) {
  const res = await taskStore.toggleInstance(inst.id)
  inst.is_completed = res.is_completed
  inst.completed_at = res.completed_at
  await planStore.loadPlanDetail(route.params.id as string)
}

function openEdit(inst: PlanInstance) {
  editingTemplateId.value = inst.template_id
}

function onEditSaved() {
  editingTemplateId.value = null
  loadPage(currentPage.value)
}

function formatDaysLeft(dueDate: string): string {
  const days = Math.ceil((new Date(dueDate).getTime() - Date.now()) / 86400000)
  return days >= 0 ? `倒计时 ${days}天` : `已过${-days}天`
}

function getAssigneeName(assigneeId: string, assigneeName: string): string {
  return assigneeName || assigneeId
}

function formatDateDisplay(dateStr: string) {
  const d = new Date(dateStr)
  return `${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日`
}

function getCategoryLabel(cat: string): string {
  const found = dictStore.categories.find(c => c.dict_id === cat)
  return found ? found.dict_name : cat
}

function formatCompletedTime(val: string | null): string {
  if (!val) return ''
  if (val.length <= 5) return val
  try {
    return new Date(val).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })
  } catch { return val.slice(11, 16) }
}
</script>

<template>
  <div class="p-4" v-if="planStore.currentPlan">
    <div class="text-xs text-gray-400 mb-3 flex items-center gap-2">
      <span class="w-6 h-6 rounded flex items-center justify-center text-xs text-gray-400 cursor-pointer hover:bg-gray-100 border border-gray-200" @click="router.push('/plans')">‹</span>
      <span class="cursor-pointer hover:text-amber-500" @click="router.push('/plans')">家庭计划</span>
      <span class="mx-1">›</span>
      <span class="text-[#57534e]">{{ planStore.currentPlan.name }}</span>
    </div>
    <div class="bg-white rounded-xl p-4 border border-gray-200 mb-3">
      <div class="flex items-center gap-2">
        <span class="text-base font-semibold text-[#57534e]">{{ planStore.currentPlan.name }}</span>
        <span class="text-[10px] rounded px-1.5 py-0.5" :class="planStore.currentPlan.status === 'in_progress' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-600'">{{ planStore.currentPlan.status === 'in_progress' ? '进行中' : planStore.currentPlan.status === 'completed' ? '已完成' : planStore.currentPlan.status === 'pending' ? '待定' : planStore.currentPlan.status }}</span>
      </div>
      <div v-if="planStore.currentPlan.description" class="text-xs text-gray-400 mt-1">{{ planStore.currentPlan.description }}</div>
      <div class="flex items-center gap-3 mt-2">
        <span v-if="planStore.currentPlan.due_date" class="text-[11px]" :class="new Date(planStore.currentPlan.due_date).getTime() < Date.now() ? 'text-red-500' : 'text-orange-500'">⏰ {{ formatDaysLeft(planStore.currentPlan.due_date) }}</span>
        <span class="text-[11px] text-gray-400">📅 {{ planStore.currentPlan.due_date || '待定' }}</span>
        <span class="text-[11px] text-emerald-600">{{ planStore.currentPlan.task_done_count >= planStore.currentPlan.task_count ? '✅' : '📝' }} {{ planStore.currentPlan.task_done_count }} / {{ planStore.currentPlan.task_count }}</span>
      </div>
      <div class="h-1.5 bg-gray-100 rounded-full mt-2 overflow-hidden">
        <div class="h-full bg-amber-400 rounded-full" :style="{ width: `${(planStore.currentPlan.task_done_count / Math.max(planStore.currentPlan.task_count, 1)) * 100}%` }"></div>
      </div>
      <div class="text-[11px] text-gray-400 mt-1">已完成 {{ planStore.currentPlan.task_done_count }} / 共 {{ planStore.currentPlan.task_count }} 项</div>
    </div>

    <div class="bg-white rounded-xl p-3.5 border border-gray-200">
      <div class="flex justify-between items-center mb-2">
        <span class="text-sm font-semibold text-[#57534e]">📋 关联待办（共 {{ planStore.planInstancesTotal }} 条）</span>
      </div>
      <div class="space-y-1.5">
        <div v-for="inst in planStore.planInstances" :key="inst.id" class="rounded-lg p-2.5 border" :class="inst.is_completed ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'">
          <div class="flex items-start gap-2">
            <div class="w-5 h-5 rounded flex items-center justify-center shrink-0 cursor-pointer mt-0.5" :class="inst.is_completed ? 'bg-emerald-500 text-white text-[11px]' : 'border-2 border-gray-300'" @click="toggleComplete(inst)">{{ inst.is_completed ? '✓' : '' }}</div>
            <div class="flex-1 min-w-0">
              <div class="flex justify-between items-start">
                <div>
                  <div class="text-sm font-medium" :class="inst.is_completed ? 'text-emerald-800 line-through' : 'text-[#57534e]'">{{ inst.name }}</div>
                  <div v-if="inst.description" class="text-[11px] text-gray-400 mt-0.5">{{ inst.description }}</div>
                  <div class="text-[11px] text-gray-400 mt-1 flex gap-2 flex-wrap">
                    <span>{{ getAssigneeName(inst.assignee, inst.assignee_name) }}</span>
                    <span>⏰ {{ inst.preferred_time }}</span>
                    <span class="bg-amber-50 rounded px-1.5 py-0.5 text-amber-700">{{ getCategoryLabel(inst.category) }}</span>
                    <span>{{ formatDateDisplay(inst.instance_date) }}</span>
                    <span v-if="inst.is_completed && inst.completed_at" class="text-emerald-600">✓ {{ formatCompletedTime(inst.completed_at) }} 完成</span>
                  </div>
                </div>
                <div class="w-7 h-7 rounded-md flex items-center justify-center cursor-pointer text-sm shrink-0 bg-amber-100 text-amber-600 hover:bg-amber-200 transition-colors" @click="openEdit(inst)">✎</div>
              </div>
            </div>
          </div>
        </div>
        <div v-if="planStore.planInstances.length === 0" class="text-xs text-gray-300 text-center py-4 border-dashed border border-gray-200 rounded">📋 暂无关联待办</div>
      </div>
      <div v-if="totalPages > 1" class="flex items-center justify-center gap-3 mt-3 pt-2 border-t border-gray-100">
        <span class="text-xs text-gray-400 cursor-pointer" :class="currentPage <= 1 ? 'opacity-30 cursor-default' : ''" @click="loadPage(currentPage - 1)">‹ 上一页</span>
        <span class="text-xs text-[#57534e] font-medium">{{ currentPage }} / {{ totalPages }}</span>
        <span class="text-xs text-gray-400 cursor-pointer" :class="currentPage >= totalPages ? 'opacity-30 cursor-default' : ''" @click="loadPage(currentPage + 1)">下一页 ›</span>
      </div>
    </div>

    <CreateDrawer v-if="editingTemplateId" :templateId="editingTemplateId" @close="editingTemplateId = null" @saved="onEditSaved" />
  </div>
</template>
