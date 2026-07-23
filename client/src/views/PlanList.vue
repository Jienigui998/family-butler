<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { usePlanStore } from '../stores/plan'

const router = useRouter()
const planStore = usePlanStore()
const showCreateDrawer = ref(false)
const editForm = ref({ name: '', description: '', due_date: '' })
const editingPlanId = ref<string | null>(null)
const deleteConfirm = ref<{ plan: any, show: boolean }>({ plan: null, show: false })

onMounted(async () => { await planStore.loadPlans() })

function formatDaysLeft(dueDate: string): string {
  const days = Math.ceil((new Date(dueDate).getTime() - Date.now()) / 86400000)
  return days >= 0 ? `倒计时 ${days}天` : `已过${-days}天`
}

function viewDetail(id: string) { router.push(`/plans/${id}`) }

function openEdit(plan?: any) {
  editingPlanId.value = plan?.id || null
  editForm.value = { name: plan?.name || '', description: plan?.description || '', due_date: plan?.due_date || '' }
  showCreateDrawer.value = true
}

async function savePlan() {
  if (!editForm.value.name) return
  if (editingPlanId.value) { await planStore.updatePlan(editingPlanId.value, editForm.value) }
  else { await planStore.createPlan(editForm.value) }
  showCreateDrawer.value = false
}

function confirmDelete(plan: any) { deleteConfirm.value = { plan, show: true } }

async function doDelete(deleteTasks: boolean) {
  if (!deleteConfirm.value.plan) return
  await planStore.deletePlan(deleteConfirm.value.plan.id, deleteTasks)
  deleteConfirm.value = { plan: null, show: false }
}
</script>

<template>
  <div class="flex flex-col h-full bg-[#f8f4e8]">
    <div class="bg-white border-b border-gray-200 px-3.5 py-2.5 flex items-center gap-2.5">
      <span class="text-sm font-semibold text-[#57534e]">📋 家庭计划</span>
      <span class="text-[11px] text-gray-400">共 {{ planStore.plans.length }} 个计划</span>
      <div class="ml-auto px-3.5 py-1.5 bg-amber-400 rounded-lg text-xs text-white font-medium cursor-pointer shadow flex items-center gap-1" @click="openEdit()">➕ 新建计划</div>
    </div>

    <div class="flex-1 overflow-y-auto p-3 space-y-2.5">
      <div v-for="plan in planStore.plans" :key="plan.id" class="bg-white rounded-xl p-3.5 border border-gray-200 shadow-sm">
        <div class="flex justify-between items-start">
          <div class="flex-1">
            <div class="flex items-center gap-2">
              <span class="text-sm font-semibold text-[#57534e]">{{ plan.name }}</span>
              <span class="text-[10px] rounded px-1.5 py-0.5" :class="plan.status === 'in_progress' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-600'">{{ plan.status === 'in_progress' ? '进行中' : plan.status === 'completed' ? '已完成' : plan.status === 'pending' ? '待定' : plan.status }}</span>
            </div>
            <div v-if="plan.description" class="text-xs text-gray-400 mt-1 line-clamp-2">{{ plan.description }}</div>
            <div class="flex items-center gap-3 mt-2 flex-wrap">
              <span v-if="plan.due_date" class="text-[11px]" :class="new Date(plan.due_date).getTime() < Date.now() ? 'text-red-500' : 'text-orange-500'">⏰ {{ formatDaysLeft(plan.due_date) }}</span>
              <span v-if="plan.due_date" class="text-[11px] text-gray-400">📅 截止 {{ plan.due_date }}</span>
              <span class="text-[11px] text-emerald-600">{{ plan.task_done_count >= plan.task_count ? '✅' : '📝' }} 待办 {{ plan.task_done_count }}/{{ plan.task_count }}</span>
            </div>
            <div v-if="plan.task_count > 0" class="h-1 bg-gray-100 rounded-full mt-2 overflow-hidden">
              <div class="h-full bg-amber-400 rounded-full" :style="{ width: `${(plan.task_done_count / plan.task_count) * 100}%` }"></div>
            </div>
          </div>
          <div class="flex gap-1 shrink-0 ml-3">
            <div class="w-7.5 h-7.5 bg-gray-100 rounded-md flex items-center justify-center cursor-pointer text-sm text-gray-400 border border-gray-200" @click="viewDetail(plan.id)">👁</div>
            <div class="w-7.5 h-7.5 bg-gray-100 rounded-md flex items-center justify-center cursor-pointer text-sm text-gray-400 border border-gray-200" @click="openEdit(plan)">✎</div>
            <div class="w-7.5 h-7.5 bg-red-50 rounded-md flex items-center justify-center cursor-pointer text-sm text-red-500 border border-red-200" @click="confirmDelete(plan)">🗑</div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showCreateDrawer" class="fixed inset-0 z-30 flex">
      <div class="flex-1 bg-black/30" @click="showCreateDrawer = false"></div>
      <div class="w-[340px] bg-white shadow-2xl flex flex-col">
        <div class="px-4 py-4 border-b border-gray-100 flex justify-between items-center">
          <span class="text-sm font-semibold text-[#57534e]">{{ editingPlanId ? '✎ 编辑计划' : '➕ 新建计划' }}</span>
          <div class="w-7 h-7 rounded-md flex items-center justify-center cursor-pointer text-base text-gray-400 border border-gray-200" @click="showCreateDrawer = false">✕</div>
        </div>
        <div class="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          <div>
            <div class="text-[11px] text-gray-400 font-medium mb-1">计划名称 <span class="text-red-500">*</span></div>
            <input v-model="editForm.name" type="text" placeholder="输入计划名称" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2 text-sm text-[#57534e] outline-none focus:border-amber-400" />
          </div>
          <div>
            <div class="text-[11px] text-gray-400 font-medium mb-1">计划说明</div>
            <textarea v-model="editForm.description" placeholder="输入计划说明" rows="3" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2 text-sm text-[#57534e] outline-none focus:border-amber-400 resize-none"></textarea>
          </div>
          <div>
            <div class="text-[11px] text-gray-400 font-medium mb-1">截止日期</div>
            <input v-model="editForm.due_date" type="date" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2 text-sm text-[#57534e] outline-none focus:border-amber-400" />
          </div>
        </div>
        <div class="px-4 py-3 border-t border-gray-100 flex gap-2.5">
          <button class="flex-1 py-2 bg-amber-400 rounded-lg text-sm font-medium text-white shadow-md" :disabled="!editForm.name" @click="savePlan">{{ editingPlanId ? '保存修改' : '创建计划' }}</button>
          <button class="flex-1 py-2 rounded-lg text-sm text-gray-400 border border-gray-200" @click="showCreateDrawer = false">取消</button>
        </div>
      </div>
    </div>

    <div v-if="deleteConfirm.show" class="fixed inset-0 z-40 flex items-center justify-center bg-black/30">
      <div class="bg-white rounded-xl p-5 w-80 shadow-xl">
        <template v-if="deleteConfirm.plan?.task_count > 0">
          <div class="text-sm font-medium text-[#57534e] mb-2">计划「{{ deleteConfirm.plan.name }}」下有 {{ deleteConfirm.plan.task_count }} 项待办任务，请选择处理方式：</div>
          <div class="space-y-2">
            <button class="w-full py-2 bg-red-500 rounded-lg text-sm text-white font-medium" @click="doDelete(true)">🗑 删除计划及全部待办</button>
            <button class="w-full py-2 rounded-lg text-sm text-gray-400 border border-gray-200" @click="doDelete(false)">仅删除计划，保留待办</button>
            <button class="w-full py-2 rounded-lg text-sm text-gray-400 border border-gray-200" @click="deleteConfirm.show = false">取消</button>
          </div>
        </template>
        <template v-else>
          <div class="text-sm font-medium text-[#57534e] mb-4">确定删除计划「{{ deleteConfirm.plan.name }}」吗？</div>
          <div class="flex gap-2.5">
            <button class="flex-1 py-2 bg-red-500 rounded-lg text-sm text-white font-medium" @click="doDelete(true)">确认删除</button>
            <button class="flex-1 py-2 rounded-lg text-sm text-gray-400 border border-gray-200" @click="deleteConfirm.show = false">取消</button>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>
