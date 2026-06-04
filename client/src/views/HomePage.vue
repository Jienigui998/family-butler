<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useTaskStore } from '../stores/task'
import { usePlanStore } from '../stores/plan'
import { useDictStore } from '../stores/dict'
import FAB from '../components/FAB.vue'

const taskStore = useTaskStore()
const planStore = usePlanStore()
const dictStore = useDictStore()

const now = new Date()
const currentYear = now.getFullYear()
const currentMonth = now.getMonth() + 1
const today = now.getDate()

const weekDays = computed(() => {
  const monday = new Date(now)
  monday.setDate(now.getDate() - (now.getDay() === 0 ? 6 : now.getDay() - 1))
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    return d
  })
})

const categoryTagColors: Record<string, string> = {
  cat_kitchen: 'bg-amber-50 text-amber-700',
  cat_clean: 'bg-pink-50 text-pink-700',
  cat_bedroom: 'bg-green-50 text-green-700',
  cat_laundry: 'bg-blue-50 text-blue-700',
  cat_garden: 'bg-emerald-50 text-emerald-700',
  cat_pet: 'bg-purple-50 text-purple-700',
}

onMounted(async () => {
  dictStore.loadDicts()
  await Promise.all([
    taskStore.loadTodaySummary(),
    taskStore.loadImportant(),
    planStore.loadPlans(),
    taskStore.loadCalendar(currentYear, currentMonth),
  ])
})

function getDateStr(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}

function getTasksForDate(d: Date) {
  const dateStr = getDateStr(d)
  return taskStore.calendarData.filter(i => i.instance_date === dateStr)
}

function isToday(d: Date) {
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate()
}

async function toggleTodayTask(task: any) {
  await taskStore.toggleInstance(task.id)
  await taskStore.loadTodaySummary()
}

const cardGradients = [
  'linear-gradient(135deg,#fbbf24,#fb923c)',
  'linear-gradient(135deg,#2dd4bf,#14b8a6)',
  'linear-gradient(135deg,#a78bfa,#8b5cf6)',
  'linear-gradient(135deg,#f472b6,#ec4899)',
  'linear-gradient(135deg,#60a5fa,#3b82f6)',
]

const currentSaying = { icon: '🌻', text: '"家是温暖的港湾，日子是细水长流的诗。"', sub: '☀️ 今天也是充满阳光的一天' }
const weekDayNames = ['周一','周二','周三','周四','周五','周六','周日']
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
            <div class="w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 cursor-pointer" :class="task.is_completed ? 'bg-emerald-500 text-white text-[8px]' : 'border-2 border-amber-400'" @click="toggleTodayTask(task)">{{ task.is_completed ? '✓' : '' }}</div>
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
        <div v-for="(d, idx) in weekDays" :key="idx" class="text-center py-2 px-1 rounded-lg border min-h-[72px]" :class="isToday(d) ? 'bg-amber-50 border-amber-400' : (d.getDay() === 0 || d.getDay() === 6) ? 'bg-green-50 border-green-200' : 'border-gray-200'">
          <div class="text-xs font-semibold" :class="isToday(d) ? 'text-amber-800' : 'text-[#57534e]'">{{ weekDayNames[idx] }}</div>
          <div class="text-[11px] text-gray-400 mt-0.5">{{ d.getDate() }}日</div>
          <div v-for="t in getTasksForDate(d).slice(0, 2)" :key="t.id" class="border rounded px-1 py-0.5 mt-0.5 text-[10px] truncate" :class="categoryTagColors[t.category] || 'bg-gray-50 text-gray-500'">{{ t.name }}</div>
        </div>
      </div>
    </div>

    <FAB />
  </div>
</template>
