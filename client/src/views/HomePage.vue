<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useTaskStore } from '../stores/task'
import { usePlanStore } from '../stores/plan'
import FAB from '../components/FAB.vue'

const taskStore = useTaskStore()
const planStore = usePlanStore()

onMounted(async () => {
  await Promise.all([
    taskStore.loadTodaySummary(),
    taskStore.loadImportant(),
    planStore.loadPlans(),
    taskStore.loadCalendar(2026, 6),
  ])
})

const cardGradients = [
  'linear-gradient(135deg,#fbbf24,#fb923c)',
  'linear-gradient(135deg,#2dd4bf,#14b8a6)',
  'linear-gradient(135deg,#a78bfa,#8b5cf6)',
  'linear-gradient(135deg,#f472b6,#ec4899)',
  'linear-gradient(135deg,#60a5fa,#3b82f6)',
]

const currentSaying = { icon: '🌻', text: '"家是温暖的港湾，日子是细水长流的诗。"', sub: '☀️ 今天也是充满阳光的一天' }
</script>

<template>
  <div class="p-4 space-y-3.5 relative min-h-screen">
    <div class="bg-orange-50 rounded-xl p-2.5 border border-amber-200">
      <div class="flex items-center gap-2.5">
        <span class="text-xl">{{ currentSaying.icon }}</span>
        <div>
          <div class="text-xs text-amber-800 italic">{{ currentSaying.text }}</div>
          <div class="text-[10px] text-orange-700 mt-0.5">{{ currentSaying.sub }}</div>
        </div>
      </div>
    </div>

    <div class="flex gap-2">
      <div v-for="(item, idx) in taskStore.importantItems.slice(0, 5)" :key="item.id" class="flex-1 rounded-xl p-3 text-white min-w-0" :style="{ background: cardGradients[idx % 5] }">
        <div class="text-[10px] opacity-85">⏰ 倒计时</div>
        <div class="text-sm font-bold mt-1 truncate">{{ item.name }}</div>
        <div class="flex items-baseline gap-0.5 mt-1.5">
          <span class="text-2xl font-bold leading-none">{{ Math.max(0, item.days_remaining) }}</span>
          <span class="text-[10px] opacity-80">天</span>
        </div>
        <div class="text-[10px] opacity-70 mt-0.5">{{ item.task_count }}项待办</div>
      </div>
    </div>

    <div class="flex gap-3">
      <div class="flex-1 bg-white rounded-xl p-3 border border-gray-200">
        <div class="flex justify-between items-center mb-2">
          <span class="font-semibold text-sm text-[#57534e]">✅ 今日待办</span>
          <span class="text-xs text-amber-500 font-medium">{{ taskStore.todaySummary.total }}项</span>
        </div>
        <div class="space-y-1.5">
          <div v-for="task in taskStore.todaySummary.tasks" :key="task.id" class="flex items-center gap-1.5 px-2 py-1.5 rounded-md" :class="task.is_completed ? 'bg-green-50' : 'border border-amber-200'">
            <div class="w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 cursor-pointer" :class="task.is_completed ? 'bg-emerald-500 text-white text-[8px]' : 'border-2 border-amber-400'" @click="taskStore.toggleInstance(task.id)">{{ task.is_completed ? '✓' : '' }}</div>
            <span class="flex-1 text-sm" :class="task.is_completed ? 'text-emerald-800 line-through' : 'text-[#57534e]'">{{ task.name }}</span>
            <span class="text-[11px] text-gray-400">{{ task.preferred_time }}</span>
          </div>
          <div v-if="taskStore.todaySummary.tasks.length === 0" class="text-xs text-gray-300 text-center py-4 border-dashed border border-gray-200 rounded">🌟 今天没有待办任务，轻松一天~</div>
        </div>
      </div>

      <div class="flex-1 bg-white rounded-xl p-3 border border-gray-200">
        <div class="flex justify-between items-center mb-2">
          <span class="font-semibold text-sm text-[#57534e]">📋 家庭计划</span>
          <span class="text-xs text-amber-500 font-medium">{{ planStore.plans.length }}个</span>
        </div>
        <div class="space-y-1.5">
          <div v-for="plan in planStore.plans.slice(0, 3)" :key="plan.id" class="p-1.5 rounded-md" :class="plan.status === 'in_progress' ? 'bg-amber-50 border-l-3 border-amber-400' : 'bg-emerald-50 border-l-3 border-emerald-400'">
            <div class="text-sm font-medium text-[#57534e]">{{ plan.name }}</div>
            <div class="text-[11px] text-gray-400">进度 {{ plan.task_done_count }}/{{ plan.task_count }}<template v-if="plan.due_date"> · 截止 {{ plan.due_date }}</template></div>
            <div v-if="plan.task_count > 0" class="h-1 bg-gray-100 rounded-full mt-1 overflow-hidden"><div class="h-full bg-amber-400 rounded-full" :style="{ width: `${(plan.task_done_count / plan.task_count) * 100}%` }"></div></div>
          </div>
          <div v-if="planStore.plans.length === 0" class="text-xs text-gray-300 text-center py-4 border-dashed border border-gray-200 rounded">🌱 还没有家庭计划，开始规划吧~</div>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-xl p-3.5 border border-gray-200">
      <div class="flex justify-between items-center mb-2.5">
        <span class="font-semibold text-sm text-[#57534e]">📅 家庭日历</span>
        <div class="flex bg-gray-100 rounded-md p-0.5 gap-0.5">
          <div class="px-3 py-1 bg-white rounded text-xs font-medium text-[#57534e] shadow-sm cursor-pointer">本周</div>
          <div class="px-3 py-1 rounded text-xs text-gray-400 cursor-pointer">近一月</div>
        </div>
      </div>
      <div class="grid grid-cols-7 gap-1">
        <div v-for="day in 7" :key="day" class="text-center py-2 px-1 rounded-lg border" :class="day === 1 ? 'bg-amber-50 border-amber-200' : 'border-gray-200'">
          <div class="text-xs font-semibold" :class="day === 1 ? 'text-amber-800' : 'text-[#57534e]'">{{ ['周一','周二','周三','周四','周五','周六','周日'][day-1] }}</div>
          <div class="text-[11px] text-gray-400 mt-0.5">{{ day }}日</div>
          <div v-if="day === 1 || day === 3 || day === 6" class="border border-amber-100 rounded px-1 py-0.5 mt-1 text-[11px] text-amber-800 bg-white">🍳 做饭</div>
          <div v-if="day === 3" class="border border-pink-100 rounded px-1 py-0.5 mt-1 text-[11px] text-pink-700 bg-white">🛏️ 换床单</div>
          <div v-if="day === 6" class="border border-green-100 rounded px-1 py-0.5 mt-1 text-[11px] text-green-700 bg-white">🧼 大扫除</div>
        </div>
      </div>
    </div>

    <FAB />
  </div>
</template>
