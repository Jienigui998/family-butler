<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useTaskStore } from '../stores/task'
import { usePlanStore } from '../stores/plan'
import { useDictStore } from '../stores/dict'
import { api } from '../api'
import FAB from '../components/FAB.vue'

const router = useRouter()
const taskStore = useTaskStore()
const planStore = usePlanStore()
const dictStore = useDictStore()

const overdueTotal = ref(0)
const overdueTotalItems = ref(0)
const overdueYesterday = ref(0)
const hasOverdue = ref(false)

function toLocalDateStr(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const now = new Date()
const todayYear = now.getFullYear()
const todayMonth = now.getMonth() + 1
const todayDate = now.getDate()

const calendarYear = ref(todayYear)
const calendarMonth = ref(todayMonth)
const calendarView = ref<'week' | 'month'>('month')
const weekOffset = ref(0)

function getMonday(date: Date) {
  const d = new Date(date)
  d.setDate(d.getDate() - (d.getDay() === 0 ? 6 : d.getDay() - 1))
  return d
}

const weekDays = computed(() => {
  const monday = getMonday(now)
  monday.setDate(monday.getDate() + weekOffset.value * 7)
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    return d
  })
})

const weekLabel = computed(() => {
  const first = weekDays.value[0]
  const last = weekDays.value[6]
  return `${first.getMonth()+1}.${first.getDate()} - ${last.getMonth()+1}.${last.getDate()}`
})

function getMonthGrid(year: number, month: number) {
  const firstDay = new Date(year, month - 1, 1)
  const lastDay = new Date(year, month, 0)
  const startPad = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1
  const totalDays = lastDay.getDate()
  const cells: { date: Date; isCurrentMonth: boolean }[] = []
  for (let i = startPad - 1; i >= 0; i--) {
    const d = new Date(year, month - 1, -i)
    cells.push({ date: d, isCurrentMonth: false })
  }
  for (let d = 1; d <= totalDays; d++) {
    cells.push({ date: new Date(year, month - 1, d), isCurrentMonth: true })
  }
  const remaining = 7 - (cells.length % 7)
  if (remaining < 7) {
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(year, month, i)
      cells.push({ date: d, isCurrentMonth: false })
    }
  }
  return cells
}

const monthCells = computed(() => getMonthGrid(calendarYear.value, calendarMonth.value))

const categoryTagColors: Record<string, string> = {
  cat_kitchen: 'text-amber-700 bg-amber-50',
  cat_clean: 'text-pink-700 bg-pink-50',
  cat_laundry: 'text-blue-700 bg-blue-50',
  cat_pet: 'text-purple-700 bg-purple-50',
}

onMounted(async () => {
  dictStore.loadDicts()
  await Promise.all([
    taskStore.loadTodaySummary(),
    taskStore.loadImportant(),
    planStore.loadPlans(),
    loadOverdueSummary(),
  ])
  await loadCalendarData()
})

async function loadOverdueSummary() {
  const res = await api.get<{ data: any[], total: number, all_total: number }>('/tasks/overdue?page=1&page_size=1')
  overdueTotal.value = res.all_total || 0
  hasOverdue.value = overdueTotal.value > 0
  const allRes = await api.get<{ total: number }>('/tasks/instances?page=1&page_size=1&status=pending&direction=past')
  overdueTotalItems.value = allRes.total || 0
  const yesterdayStr = toLocalDateStr(new Date(Date.now() - 86400000))
  const yesterdayRes = await api.get<{ data: any[] }>(`/tasks/overdue?date=${yesterdayStr}`)
  overdueYesterday.value = (yesterdayRes.data || []).filter((i: any) => !i.is_completed).length
}

async function loadCalendarData() {
  await taskStore.loadCalendar(calendarYear.value, calendarMonth.value)
}

watch([calendarYear, calendarMonth], () => {
  loadCalendarData()
})

function getDateStr(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}

function getTasksForDate(d: Date) {
  const dateStr = getDateStr(d)
  const tasks = taskStore.calendarData.filter(i => i.instance_date === dateStr)
  tasks.sort((a, b) => (b.is_important || 0) - (a.is_important || 0))
  return tasks
}

function isToday(d: Date) {
  return d.getFullYear() === todayYear && d.getMonth() + 1 === todayMonth && d.getDate() === todayDate
}

function isWeekend(d: Date) {
  return d.getDay() === 0 || d.getDay() === 6
}

function isCurrentMonth(d: Date) {
  return d.getFullYear() === calendarYear.value && d.getMonth() + 1 === calendarMonth.value
}

async function toggleTodayTask(task: any) {
  await taskStore.toggleInstance(task.id)
  await taskStore.loadTodaySummary()
}

function getAssigneeName(assigneeId: string): string {
  const found = dictStore.assignees.find(a => a.dict_id === assigneeId)
  return found ? found.dict_name : assigneeId
}

function formatDateShort(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  const diffDays = Math.ceil((d.getTime() - now.getTime()) / 86400000)
  if (diffDays === 0) return '📅 今天'
  if (diffDays < 0) return `📅 ${d.getMonth()+1}月${d.getDate()}日 已过期`
  return `📅 ${d.getMonth()+1}月${d.getDate()}日`
}

function clickDate(dateStr: string) {
  router.push(`/chores/checklist?date=${dateStr}`)
}

function prevPeriod() {
  if (calendarView.value === 'month') {
    if (calendarMonth.value === 1) { calendarYear.value--; calendarMonth.value = 12 }
    else { calendarMonth.value-- }
  } else {
    weekOffset.value--
  }
}

function nextPeriod() {
  if (calendarView.value === 'month') {
    if (calendarMonth.value === 12) { calendarYear.value++; calendarMonth.value = 1 }
    else { calendarMonth.value++ }
  } else {
    weekOffset.value++
  }
}

function goToday() {
  if (calendarView.value === 'month') {
    calendarYear.value = todayYear
    calendarMonth.value = todayMonth
  } else {
    weekOffset.value = 0
  }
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
const monthDayNames = ['一','二','三','四','五','六','日']
const emptyDayTexts = ['☀️','🌿','🌸','☕','🎵','🌻','🏡']

const activePlans = computed(() => planStore.plans.filter(p => p.status !== 'completed'))
</script>

<template>
  <div class="p-4 space-y-3.5 relative min-h-screen">
    <div class="bg-orange-50 rounded-xl p-2.5 border border-amber-200 flex items-center">
      <div class="flex items-center gap-2.5">
        <span class="text-xl">{{ currentSaying.icon }}</span>
        <div>
          <div class="text-xs text-amber-800 italic">{{ currentSaying.text }}</div>
          <div class="text-[10px] text-orange-700 mt-0.5">{{ currentSaying.sub }}</div>
        </div>
      </div>
      <div v-if="hasOverdue" class="flex items-center gap-1.5 ml-auto shrink-0 border-l border-red-300 pl-2.5 cursor-pointer" @click="router.push('/chores/overdue')">
        <span class="text-[10px] text-red-500 font-medium">🚨未办告警</span>
        <span class="text-[9px] text-red-300">|</span>
        <span class="text-[11px] text-red-600 font-medium">{{ overdueTotalItems }}项</span>
        <span class="text-[9px] text-red-400">{{ overdueTotal }}天</span>
        <span class="text-[8px] text-red-300">·</span>
        <span class="text-[9px] text-red-400">昨日{{ overdueYesterday }}项</span>
        <span class="text-[9px] text-red-300">›</span>
      </div>
    </div>

    <div class="flex gap-2">
      <div v-for="(item, idx) in taskStore.importantItems.slice(0, 5)" :key="item.id" class="flex-1 rounded-xl p-3 text-white min-w-0" :style="{ background: item.pending_before_today > 0 ? 'linear-gradient(135deg,#ef4444,#dc2626)' : cardGradients[idx % 5] }">
        <div class="text-[10px] opacity-85">{{ item.pending_before_today > 0 ? '🚨 已过期' : '⏰ 倒计时' }}</div>
        <div class="text-sm font-bold mt-1 truncate">{{ item.name }}</div>
        <div class="flex items-baseline gap-2 mt-1.5">
          <span class="text-2xl font-bold leading-none">{{ item.pending_before_today > 0 ? '⚠' : (item.days_remaining > 0 ? item.days_remaining : '今日') }}</span>
          <span class="text-[10px] opacity-80">{{ item.pending_before_today > 0 ? '逾期中' : (item.days_remaining > 0 ? '天' : '') }}</span>
          <span class="text-[10px] opacity-75 ml-auto" v-if="item.next_pending_date">{{ formatDateShort(item.next_pending_date) }}</span>
        </div>
      </div>
    </div>

    <div class="flex gap-3">
      <div class="flex-1 bg-white rounded-xl p-3 border border-gray-200">
        <div class="flex justify-between items-center mb-2 cursor-pointer" @click="router.push('/chores/checklist')">
          <span class="font-semibold text-sm text-[#57534e]">✅ 今日待办</span>
          <span class="text-xs text-amber-500 font-medium">{{ taskStore.todaySummary.total }}项</span>
        </div>
        <div class="space-y-1.5">
          <div v-for="task in taskStore.todaySummary.tasks" :key="task.id" class="flex items-center gap-1.5 px-2 py-1.5 rounded-md" :class="task.is_completed ? 'bg-green-50' : 'border border-amber-200'">
            <div class="w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 cursor-pointer" :class="task.is_completed ? 'bg-emerald-500 text-white text-[8px]' : 'border-2 border-amber-400'" @click="toggleTodayTask(task)">{{ task.is_completed ? '✓' : '' }}</div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="text-sm truncate" :class="[task.is_completed ? 'text-emerald-800 line-through' : 'text-[#57534e]', task.is_important && !task.is_completed ? 'text-red-800 font-semibold' : '']">{{ task.name }}</span>
                <span v-if="task.is_important && !task.is_completed" class="text-[9px] text-white bg-red-500 rounded px-1 py-0.5 font-medium shrink-0 leading-tight">重要</span>
                <span v-if="task.is_active != null && task.is_active === 0" class="text-[9px] text-white bg-red-500 rounded px-1 py-0.5 font-medium shrink-0">已停用</span>
                <span class="text-[10px] text-gray-300">·</span>
                <span class="text-[10px] text-gray-400 shrink-0">{{ getAssigneeName(task.assignee) }}</span>
              </div>
            </div>
            <span class="text-[11px] text-gray-400 shrink-0">{{ task.preferred_time }}</span>
          </div>
          <div v-if="taskStore.todaySummary.tasks.length === 0" class="text-xs text-gray-300 text-center py-4 border-dashed border border-gray-200 rounded">🌟 今天没有待办任务，轻松一天~</div>
        </div>
      </div>

      <div class="flex-1 bg-white rounded-xl p-3 border border-gray-200">
        <div class="flex justify-between items-center mb-2 cursor-pointer" @click="router.push('/plans')">
          <span class="font-semibold text-sm text-[#57534e]">📋 家庭计划</span>
          <span class="text-xs text-amber-500 font-medium">{{ activePlans.length }}个</span>
        </div>
        <div class="space-y-1.5">
          <div v-for="plan in activePlans.slice(0, 3)" :key="plan.id" class="p-1.5 rounded-md" :class="plan.status === 'in_progress' ? 'bg-amber-50 border-l-3 border-amber-400' : 'bg-emerald-50 border-l-3 border-emerald-400'">
            <div class="text-sm font-medium text-[#57534e]">{{ plan.name }}</div>
            <div class="text-[11px] text-gray-400">进度 {{ plan.task_done_count }}/{{ plan.task_count }}<template v-if="plan.due_date"> · 截止 {{ plan.due_date }}</template></div>
            <div v-if="plan.task_count > 0" class="h-1 bg-gray-100 rounded-full mt-1 overflow-hidden"><div class="h-full bg-amber-400 rounded-full" :style="{ width: `${(plan.task_done_count / plan.task_count) * 100}%` }"></div></div>
          </div>
          <div v-if="activePlans.length === 0" class="text-xs text-gray-300 text-center py-4 border-dashed border border-gray-200 rounded">🌱 还没有家庭计划，开始规划吧~</div>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-xl p-3.5 border border-gray-200">
      <div class="flex justify-between items-center mb-2.5">
        <div class="flex items-center gap-3">
          <span class="font-semibold text-sm text-[#57534e]">📅 家庭日历</span>
          <div class="flex items-center gap-1">
            <span class="w-6 h-6 rounded flex items-center justify-center text-xs text-gray-400 cursor-pointer hover:bg-gray-100" @click="prevPeriod">‹</span>
            <span class="text-xs font-medium text-[#57534e] min-w-[90px] text-center">{{ calendarView === 'week' ? weekLabel : `${calendarYear}年${calendarMonth}月` }}</span>
            <span class="w-6 h-6 rounded flex items-center justify-center text-xs text-gray-400 cursor-pointer hover:bg-gray-100" @click="nextPeriod">›</span>
            <span class="w-6 h-6 rounded flex items-center justify-center text-[10px] text-amber-500 cursor-pointer hover:bg-amber-50 font-medium" @click="goToday" title="回到今天">↻</span>
          </div>
        </div>
        <div class="flex bg-gray-100 rounded-md p-0.5 gap-0.5">
          <div class="px-3 py-1 rounded text-xs font-medium cursor-pointer" :class="calendarView === 'week' ? 'bg-white text-[#57534e] shadow-sm' : 'text-gray-400'" @click="calendarView = 'week'">本周</div>
          <div class="px-3 py-1 rounded text-xs font-medium cursor-pointer" :class="calendarView === 'month' ? 'bg-white text-[#57534e] shadow-sm' : 'text-gray-400'" @click="calendarView = 'month'">近一月</div>
        </div>
      </div>

      <template v-if="calendarView === 'week'">
        <div class="grid grid-cols-7 gap-1 mb-1">
          <div v-for="dn in weekDayNames" :key="dn" class="text-center text-[10px] text-gray-400 font-medium py-1">{{ dn }}</div>
        </div>
        <div class="grid grid-cols-7 gap-1">
          <div v-for="(d, idx) in weekDays" :key="idx" class="rounded-lg p-1.5 min-h-[80px] flex flex-col border cursor-pointer" :class="isToday(d) ? 'bg-amber-50 border-amber-400' : isWeekend(d) ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'" @click="clickDate(getDateStr(d))">
            <div class="flex justify-between items-center">
              <span class="text-[11px]" :class="isToday(d) ? 'font-bold text-amber-800' : isWeekend(d) ? 'text-green-700 font-medium' : 'text-gray-500'">{{ d.getDate() }}日</span>
              <span v-if="getTasksForDate(d).length" class="text-[9px] text-amber-500 font-medium">{{ getTasksForDate(d).length }}项</span>
            </div>
            <div class="flex-1 flex flex-col gap-0.5 mt-0.5">
              <template v-if="getTasksForDate(d).length">
                <div v-for="t in getTasksForDate(d).slice(0, 2)" :key="t.id" class="text-[9px] rounded px-1 py-0.5 truncate" :class="t.is_completed ? 'bg-emerald-100 text-emerald-600 line-through' : (t.is_important ? 'bg-red-100 text-red-800 font-medium' : ((categoryTagColors[t.category] || 'text-gray-500 bg-gray-50') + ' border border-gray-100'))">{{ t.is_completed ? '✓ ' : '' }}{{ t.name }}</div>
                <div v-if="getTasksForDate(d).length > 2" class="text-[8px] text-gray-400">+{{ getTasksForDate(d).length - 2 }} 更多</div>
              </template>
              <div v-else class="flex-1 flex flex-col items-center justify-center opacity-30">
                <div class="text-lg leading-none">{{ emptyDayTexts[idx % emptyDayTexts.length] }}</div>
              </div>
            </div>
          </div>
        </div>
      </template>

      <div v-if="calendarView === 'month'">
        <div class="grid grid-cols-7 gap-1 mb-1">
          <div v-for="dn in monthDayNames" :key="dn" class="text-center text-[10px] text-gray-400 font-medium py-1">{{ dn }}</div>
        </div>
        <div class="grid grid-cols-7 gap-1">
          <div v-for="(cell, idx) in monthCells" :key="idx" class="rounded-lg p-1.5 min-h-[80px] flex flex-col border cursor-pointer" :class="isToday(cell.date) ? 'bg-amber-50 border-amber-400' : isWeekend(cell.date) && cell.isCurrentMonth ? 'bg-green-50 border-green-200' : cell.isCurrentMonth ? 'bg-white border-gray-200' : 'bg-gray-50/50 border-gray-100'" @click="clickDate(getDateStr(cell.date))">
            <div class="flex justify-between items-center">
              <span class="text-[11px]" :class="isToday(cell.date) ? 'font-bold text-amber-800' : isWeekend(cell.date) ? 'text-green-700 font-medium' : cell.isCurrentMonth ? 'text-gray-500' : 'text-gray-300'">{{ cell.date.getDate() }}</span>
              <span v-if="getTasksForDate(cell.date).length" class="text-[9px] text-amber-500 font-medium">{{ getTasksForDate(cell.date).length }}项</span>
            </div>
            <div class="flex-1 flex flex-col gap-0.5 mt-0.5">
              <template v-if="getTasksForDate(cell.date).length">
                <div v-for="t in getTasksForDate(cell.date).slice(0, 2)" :key="t.id" class="text-[9px] rounded px-1 py-0.5 truncate" :class="t.is_completed ? 'bg-emerald-100 text-emerald-600 line-through' : (t.is_important ? 'bg-red-100 text-red-800 font-medium' : ((categoryTagColors[t.category] || 'text-gray-500 bg-gray-50') + ' border border-gray-100'))">{{ t.is_completed ? '✓ ' : '' }}{{ t.name }}</div>
                <div v-if="getTasksForDate(cell.date).length > 2" class="text-[8px] text-gray-400">+{{ getTasksForDate(cell.date).length - 2 }} 更多</div>
              </template>
              <div v-else-if="isCurrentMonth(cell.date)" class="flex-1 flex flex-col items-center justify-center opacity-30">
                <div class="text-lg leading-none">{{ emptyDayTexts[(cell.date.getDate() - 1) % emptyDayTexts.length] }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <FAB />
  </div>
</template>
