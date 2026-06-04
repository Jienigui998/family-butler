<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePlanStore } from '../stores/plan'
import { useTaskStore } from '../stores/task'

const route = useRoute()
const router = useRouter()
const planStore = usePlanStore()
const taskStore = useTaskStore()

onMounted(async () => { await planStore.loadPlanDetail(route.params.id as string) })

async function toggleComplete(inst: any) {
  await taskStore.toggleInstance(inst.id)
  inst.is_completed = inst.is_completed ? 0 : 1
}
</script>

<template>
  <div class="p-4" v-if="planStore.currentPlan">
    <div class="text-xs text-gray-400 mb-3">
      <span class="cursor-pointer hover:text-amber-500" @click="router.push('/plans')">家庭计划</span>
      <span class="mx-1">›</span>
      <span class="text-[#57534e]">{{ planStore.currentPlan.name }}</span>
    </div>
    <div class="bg-white rounded-xl p-4 border border-gray-200 mb-3">
      <div class="flex items-center gap-2">
        <span class="text-base font-semibold text-[#57534e]">{{ planStore.currentPlan.name }}</span>
        <span class="text-[10px] bg-amber-50 rounded px-1.5 py-0.5 text-amber-700">{{ planStore.currentPlan.status === 'in_progress' ? '进行中' : planStore.currentPlan.status }}</span>
      </div>
      <div v-if="planStore.currentPlan.description" class="text-xs text-gray-400 mt-1">{{ planStore.currentPlan.description }}</div>
      <div class="flex items-center gap-3 mt-2">
        <span v-if="planStore.currentPlan.due_date" class="text-[11px] text-orange-500">⏰ 倒计时 {{ Math.ceil((new Date(planStore.currentPlan.due_date).getTime() - Date.now()) / 86400000) }} 天</span>
        <span class="text-[11px] text-gray-400">📅 {{ planStore.currentPlan.due_date || '待定' }}</span>
      </div>
      <div class="h-1.5 bg-gray-100 rounded-full mt-2 overflow-hidden">
        <div class="h-full bg-amber-400 rounded-full" :style="{ width: `${(planStore.currentPlan.task_done_count / Math.max(planStore.currentPlan.task_count, 1)) * 100}%` }"></div>
      </div>
      <div class="text-[11px] text-gray-400 mt-1">进度 {{ planStore.currentPlan.task_done_count }}/{{ planStore.currentPlan.task_count }}</div>
    </div>
    <div class="text-sm font-semibold text-[#57534e] mb-2">📋 关联待办任务</div>
    <div class="space-y-1.5">
      <div v-for="task in planStore.currentPlan.tasks" :key="task.id" class="bg-white rounded-lg p-3 border" :class="task.done_count > 0 ? 'bg-green-50 border-green-200' : 'border-gray-200'">
        <div class="flex items-start gap-2">
          <div class="w-5 h-5 rounded flex items-center justify-center shrink-0 cursor-pointer mt-0.5" :class="task.done_count > 0 ? 'bg-emerald-500 text-white text-[11px]' : 'border-2 border-gray-300'" @click="toggleComplete(task)">{{ task.done_count > 0 ? '✓' : '' }}</div>
          <div class="flex-1">
            <div class="text-sm font-medium" :class="task.done_count > 0 ? 'text-emerald-800 line-through' : 'text-[#57534e]'">{{ task.name }}</div>
            <div v-if="task.description" class="text-[11px] text-gray-400 mt-0.5">{{ task.description }}</div>
            <div class="text-[11px] text-gray-400 mt-1 flex gap-2"><span>{{ task.assignee }}</span><span>⏰ {{ task.preferred_time }}</span></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
