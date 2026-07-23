<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { usePlanStore, type FamilyPlan } from '../../stores/plan'

const router = useRouter()
const planStore = usePlanStore()

const showForm = ref(false)
const editForm = ref({ name: '', description: '', due_date: '' })
const editingPlanId = ref<string | null>(null)
const deleteConfirm = ref<{ plan: FamilyPlan | null, show: boolean }>({ plan: null, show: false })
const filterStatus = ref('all')

function formatDaysLeft(dueDate: string): string {
  const days = Math.ceil((new Date(dueDate).getTime() - Date.now()) / 86400000)
  return days >= 0 ? `倒计时 ${days}天` : `已过${-days}天`
}

const filteredPlans = () => {
  if (filterStatus.value === 'all') return planStore.plans
  return planStore.plans.filter(p => p.status === filterStatus.value)
}

onMounted(async () => { await planStore.loadPlans() })

function viewDetail(id: string) { router.push(`/plans/${id}`) }

function openCreate() {
  editingPlanId.value = null
  editForm.value = { name: '', description: '', due_date: '' }
  showForm.value = true
}

function openEdit(plan: FamilyPlan) {
  editingPlanId.value = plan.id
  editForm.value = { name: plan.name, description: plan.description || '', due_date: plan.due_date || '' }
  showForm.value = true
}

async function savePlan() {
  if (!editForm.value.name) return
  if (editingPlanId.value) { await planStore.updatePlan(editingPlanId.value, editForm.value) }
  else { await planStore.createPlan(editForm.value) }
  showForm.value = false
}

function confirmDelete(plan: FamilyPlan) { deleteConfirm.value = { plan, show: true } }

async function doDelete(deleteTasks: boolean) {
  if (!deleteConfirm.value.plan) return
  await planStore.deletePlan(deleteConfirm.value.plan.id, deleteTasks)
  deleteConfirm.value = { plan: null, show: false }
}
</script>

<template>
  <div class="flex flex-col h-full bg-[#f8f4e8]">
    <!-- 顶栏 -->
    <div class="bg-white border-b border-gray-200 px-3 py-2.5">
      <div class="flex items-center justify-between mb-2">
        <span class="text-sm font-semibold text-[#57534e]">📋 家庭计划</span>
        <div class="px-3 py-1.5 bg-amber-400 rounded-lg text-xs text-white font-medium cursor-pointer shadow flex items-center gap-1" @click="openCreate()">➕ 新建</div>
      </div>
      <div class="flex gap-1.5">
        <div class="px-3 py-1 rounded text-xs cursor-pointer" :class="filterStatus === 'all' ? 'bg-amber-400 text-white font-medium' : 'bg-white border border-gray-200 text-gray-400'" @click="filterStatus = 'all'">全部 ({{ planStore.plans.length }})</div>
        <div class="px-3 py-1 rounded text-xs cursor-pointer" :class="filterStatus === 'in_progress' ? 'bg-amber-400 text-white font-medium' : 'bg-white border border-gray-200 text-gray-400'" @click="filterStatus = 'in_progress'">进行中</div>
        <div class="px-3 py-1 rounded text-xs cursor-pointer" :class="filterStatus === 'completed' ? 'bg-amber-400 text-white font-medium' : 'bg-white border border-gray-200 text-gray-400'" @click="filterStatus = 'completed'">已完成</div>
      </div>
    </div>

    <!-- 列表 -->
    <div class="flex-1 overflow-y-auto px-3 py-2 space-y-2.5">
      <div v-for="plan in filteredPlans()" :key="plan.id" class="bg-white rounded-xl p-3.5 border border-gray-200 shadow-sm">
        <div class="flex items-start gap-2">
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-1.5">
              <span class="text-sm font-semibold text-[#57534e] truncate">{{ plan.name }}</span>
              <span class="text-[10px] shrink-0" :class="plan.status === 'in_progress' ? 'bg-amber-50 text-amber-700 rounded px-1.5 py-0.5' : 'bg-emerald-50 text-emerald-600 rounded px-1.5 py-0.5'">{{ plan.status === 'in_progress' ? '进行中' : plan.status === 'completed' ? '已完成' : plan.status }}</span>
            </div>
            <div v-if="plan.description" class="text-xs text-gray-400 mt-1 line-clamp-2">{{ plan.description }}</div>
            <div class="flex items-center gap-2.5 mt-2 flex-wrap">
              <span v-if="plan.due_date" class="text-[11px]" :class="new Date(plan.due_date).getTime() < Date.now() ? 'text-red-500' : 'text-orange-500'">⏰ {{ formatDaysLeft(plan.due_date) }}</span>
              <span v-if="plan.due_date" class="text-[11px] text-gray-400">📅 {{ plan.due_date }}</span>
              <span class="text-[11px] text-emerald-600">{{ plan.task_done_count >= plan.task_count ? '✅' : '📝' }} {{ plan.task_done_count }}/{{ plan.task_count }}</span>
            </div>
            <div v-if="plan.task_count > 0" class="h-1 bg-gray-100 rounded-full mt-2 overflow-hidden">
              <div class="h-full bg-amber-400 rounded-full" :style="{ width: `${(plan.task_done_count / plan.task_count) * 100}%` }"></div>
            </div>
          </div>
        </div>
        <div class="flex gap-2 mt-2.5 pt-2.5 border-t border-gray-100">
          <div class="flex-1 py-2 rounded-md text-center text-xs text-[#57534e] bg-gray-100 cursor-pointer" @click="viewDetail(plan.id)">📋 查看详情</div>
          <div class="w-[34px] h-[34px] bg-gray-100 rounded-md flex items-center justify-center cursor-pointer text-xs text-gray-400" @click="openEdit(plan)">✎</div>
          <div class="w-[34px] h-[34px] bg-red-50 rounded-md flex items-center justify-center cursor-pointer text-xs text-red-500 border border-red-200" @click="confirmDelete(plan)">🗑</div>
        </div>
      </div>
    </div>

    <!-- 新建/编辑表单 -->
    <div v-if="showForm" class="fixed inset-0 z-40 flex flex-col justify-end">
      <div class="flex-1 bg-black/30 min-h-0" @click="showForm = false"></div>
      <div class="bg-white rounded-t-2xl flex flex-col max-h-[70vh] overflow-hidden" style="max-width:428px;margin:0 auto;width:100%">
        <div class="flex justify-center pt-2 pb-1"><div class="w-8 h-1 rounded-full bg-gray-300"></div></div>
        <div class="px-4 py-2 border-b border-gray-100 flex justify-between items-center">
          <span class="text-sm font-semibold text-[#57534e]">{{ editingPlanId ? '✎ 编辑计划' : '➕ 新建计划' }}</span>
          <div class="w-7 h-7 rounded-md flex items-center justify-center cursor-pointer text-base text-gray-400" @click="showForm = false">✕</div>
        </div>
        <div class="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          <div>
            <div class="text-[11px] text-gray-400 font-medium mb-1">计划名称 <span class="text-red-500">*</span></div>
            <input v-model="editForm.name" type="text" placeholder="输入计划名称" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-[#57534e] outline-none focus:border-amber-400" />
          </div>
          <div>
            <div class="text-[11px] text-gray-400 font-medium mb-1">计划说明</div>
            <textarea v-model="editForm.description" placeholder="输入计划说明" rows="3" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-[#57534e] outline-none focus:border-amber-400 resize-none"></textarea>
          </div>
          <div>
            <div class="text-[11px] text-gray-400 font-medium mb-1">截止日期</div>
            <input v-model="editForm.due_date" type="date" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-[#57534e] outline-none focus:border-amber-400" />
          </div>
        </div>
        <div class="px-4 py-3 border-t border-gray-100 flex gap-2.5">
          <button class="flex-1 py-2.5 bg-amber-400 rounded-lg text-sm font-medium text-white shadow-md" :disabled="!editForm.name" @click="savePlan">{{ editingPlanId ? '保存修改' : '创建计划' }}</button>
          <button class="flex-1 py-2.5 rounded-lg text-sm text-gray-400 border border-gray-200" @click="showForm = false">取消</button>
        </div>
      </div>
    </div>

    <!-- 删除确认 -->
    <div v-if="deleteConfirm.show" class="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div class="bg-white rounded-xl p-5 w-[300px] shadow-xl">
        <template v-if="(deleteConfirm.plan?.task_count || 0) > 0">
          <div class="text-sm font-medium text-[#57534e] mb-3">计划下有 {{ deleteConfirm.plan?.task_count }} 项待办：</div>
          <div class="space-y-2">
            <button class="w-full py-2.5 bg-red-500 rounded-lg text-sm text-white font-medium" @click="doDelete(true)">🗑 删除计划及全部待办</button>
            <button class="w-full py-2.5 rounded-lg text-sm text-gray-400 border border-gray-200" @click="doDelete(false)">仅删除计划，保留待办</button>
            <button class="w-full py-2.5 rounded-lg text-sm text-gray-400 border border-gray-200" @click="deleteConfirm.show = false">取消</button>
          </div>
        </template>
        <template v-else>
          <div class="text-sm font-medium text-[#57534e] mb-4">确定删除计划「{{ deleteConfirm.plan?.name }}」吗？</div>
          <div class="flex gap-2.5">
            <button class="flex-1 py-2.5 bg-red-500 rounded-lg text-sm text-white font-medium" @click="doDelete(true)">确认删除</button>
            <button class="flex-1 py-2.5 rounded-lg text-sm text-gray-400 border border-gray-200" @click="deleteConfirm.show = false">取消</button>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>
