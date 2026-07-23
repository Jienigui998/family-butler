<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useTaskStore } from '../../stores/task'
import { usePlanStore } from '../../stores/plan'
import { useDictStore } from '../../stores/dict'
import { api } from '../../api'
import CreateBottomSheet from '../../components/h5/CreateBottomSheet.vue'

const router = useRouter()
const taskStore = useTaskStore()
const planStore = usePlanStore()
const dictStore = useDictStore()

const overdueTotal = ref(0)
const overdueTotalItems = ref(0)
const overdueYesterday = ref(0)
const hasOverdue = ref(false)
const creatingNew = ref(false)

const now = new Date()
const todayYear = now.getFullYear()
const todayMonth = now.getMonth() + 1
const todayDate = now.getDate()

const calendarYear = ref(todayYear)
const calendarMonth = ref(todayMonth)

function toLocalDateStr(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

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

function getDateStr(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}

function getTasksForDate(d: Date) {
  const dateStr = getDateStr(d)
  return taskStore.calendarData.filter(i => i.instance_date === dateStr)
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

function prevMonth() {
  if (calendarMonth.value === 1) { calendarYear.value--; calendarMonth.value = 12 }
  else { calendarMonth.value-- }
  loadCalendarData()
}

function nextMonth() {
  if (calendarMonth.value === 12) { calendarYear.value++; calendarMonth.value = 1 }
  else { calendarMonth.value++ }
  loadCalendarData()
}

async function loadCalendarData() {
  await taskStore.loadCalendar(calendarYear.value, calendarMonth.value)
}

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

function onEditSaved() {
  creatingNew.value = false
}

const cardGradients = [
  'linear-gradient(135deg,#fbbf24,#fb923c)',
  'linear-gradient(135deg,#2dd4bf,#14b8a6)',
  'linear-gradient(135deg,#a78bfa,#8b5cf6)',
  'linear-gradient(135deg,#f472b6,#ec4899)',
  'linear-gradient(135deg,#60a5fa,#3b82f6)',
]

const activePlans = computed(() => planStore.plans.filter(p => p.status !== 'completed'))

const currentSaying = { icon: '🌻', text: '"家是温暖的港湾，日子是细水长流的诗。"', sub: '☀️ 今天也是充满阳光的一天' }
const monthDayNames = ['一','二','三','四','五','六','日']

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

watch([calendarYear, calendarMonth], () => {
  loadCalendarData()
})
</script>

<template>
  <div class="px-4 pt-3 pb-4 space-y-3 min-h-screen bg-[#f8f4e8]">
    <!-- 未办告警 -->
    <div v-if="hasOverdue" class="bg-gradient-to-r from-red-50 to-red-100 border border-red-200 rounded-xl px-3 py-2.5 flex items-center justify-between cursor-pointer" @click="router.push('/chores/overdue')">
      <div class="flex items-center gap-2">
        <span class="text-base">🚨</span>
        <div>
          <span class="text-xs font-medium text-red-600">未办告警</span>
          <span class="text-[11px] text-red-500 ml-1.5">{{ overdueTotal }}天未打卡 · 昨日{{ overdueYesterday }}项</span>
        </div>
      </div>
      <div class="bg-red-500 rounded-full px-2.5 py-0.5 text-[11px] text-white font-medium">{{ overdueTotalItems }}项 ›</div>
    </div>

    <!-- 生活金句 -->
    <div class="bg-gradient-to-r from-orange-50 to-amber-50 border border-amber-200 rounded-xl px-3 py-2.5 flex items-center gap-2">
      <span class="text-lg">{{ currentSaying.icon }}</span>
      <div>
        <div class="text-xs text-amber-800 italic">{{ currentSaying.text }}</div>
        <div class="text-[10px] text-orange-700 mt-0.5">{{ currentSaying.sub }}</div>
      </div>
    </div>

    <!-- 倒计时横向滑动 -->
    <div class="overflow-x-auto whitespace-nowrap scrollbar-none -mx-4 px-4" style="scrollbar-width:none">
      <div class="inline-flex gap-2">
        <div v-for="(item, idx) in taskStore.importantItems.slice(0, 5)" :key="item.id" class="inline-flex flex-col rounded-xl p-3 text-white min-w-[120px]" :style="{ background: item.pending_before_today > 0 ? 'linear-gradient(135deg,#ef4444,#dc2626)' : cardGradients[idx % 5] }">
          <div class="text-[10px] opacity-85">{{ item.pending_before_today > 0 ? '🚨 已过期' : '⏰ 倒计时' }}</div>
          <div class="text-sm font-bold mt-1 truncate">{{ item.name }}</div>
          <div class="flex items-baseline gap-1.5 mt-1.5">
            <span class="text-2xl font-bold leading-none">{{ item.pending_before_today > 0 ? '⚠' : (item.days_remaining > 0 ? item.days_remaining : '今日') }}</span>
            <span class="text-[10px] opacity-80">{{ item.pending_before_today > 0 ? '逾期中' : (item.days_remaining > 0 ? '天' : '') }}</span>
            <span class="text-[9px] opacity-75 ml-auto whitespace-nowrap" v-if="item.next_pending_date">{{ formatDateShort(item.next_pending_date) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 今日待办 -->
    <div class="bg-white rounded-xl p-3 border border-gray-200">
      <div class="flex justify-between items-center mb-2 cursor-pointer" @click="router.push('/chores/checklist')">
        <span class="text-sm font-semibold text-[#57534e]">✅ 今日待办</span>
        <span class="text-xs text-amber-500 font-medium">{{ taskStore.todaySummary.total }}项</span>
      </div>
      <div class="space-y-1.5">
        <div v-for="task in taskStore.todaySummary.tasks" :key="task.id" class="flex items-center gap-2 px-2.5 py-2 rounded-lg" :class="task.is_completed ? 'bg-green-50' : 'border border-amber-200'">
          <div class="w-4 h-4 rounded flex items-center justify-center shrink-0 cursor-pointer" :class="task.is_completed ? 'bg-emerald-500 text-white text-[9px]' : 'border-2 border-amber-400'" @click="toggleTodayTask(task)">{{ task.is_completed ? '✓' : '' }}</div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-1.5">
              <span class="text-sm truncate" :class="[task.is_completed ? 'text-emerald-800 line-through' : 'text-[#57534e]', task.is_important && !task.is_completed ? 'text-red-800 font-semibold' : '']">{{ task.name }}</span>
              <span v-if="task.is_important && !task.is_completed" class="text-[9px] text-white bg-red-500 rounded px-1.5 py-0.5 font-medium shrink-0 leading-tight">重要</span>
              <span v-if="task.is_active != null && task.is_active === 0" class="text-[9px] text-white bg-red-500 rounded px-1.5 py-0.5 font-medium shrink-0">已停用</span>
              <span class="text-[10px] text-gray-300">·</span>
              <span class="text-[10px] text-gray-400 shrink-0">{{ getAssigneeName(task.assignee) }}</span>
            </div>
          </div>
          <span class="text-[11px] text-gray-400 shrink-0">{{ task.preferred_time }}</span>
        </div>
        <div v-if="taskStore.todaySummary.tasks.length === 0" class="text-xs text-gray-300 text-center py-4 border-dashed border border-gray-200 rounded">🌟 今天没有待办任务，轻松一天~</div>
      </div>
    </div>

    <!-- 家庭计划 -->
    <div class="bg-white rounded-xl p-3 border border-gray-200">
      <div class="flex justify-between items-center mb-2 cursor-pointer" @click="router.push('/plans')">
        <span class="text-sm font-semibold text-[#57534e]">📋 家庭计划</span>
        <span class="text-xs text-amber-500 font-medium">{{ activePlans.length }}个</span>
      </div>
      <div v-for="plan in activePlans.slice(0, 3)" :key="plan.id" class="py-1.5 border-b border-gray-50 last:border-b-0">
        <div class="flex items-center gap-2">
          <span class="text-sm font-medium text-[#57534e] truncate">{{ plan.name }}</span>
          <span class="text-[9px] shrink-0" :class="plan.status === 'in_progress' ? 'bg-amber-50 text-amber-700 rounded px-1.5 py-0.5' : 'bg-emerald-50 text-emerald-600 rounded px-1.5 py-0.5'">{{ plan.status === 'in_progress' ? '进行中' : '已完成' }}</span>
        </div>
        <div class="text-[11px] text-gray-400 mt-0.5">进度 {{ plan.task_done_count }}/{{ plan.task_count }}<template v-if="plan.due_date"> · 截止 {{ plan.due_date }}</template></div>
        <div v-if="plan.task_count > 0" class="h-1 bg-gray-100 rounded-full mt-1 overflow-hidden">
          <div class="h-full bg-amber-400 rounded-full" :style="{ width: `${(plan.task_done_count / plan.task_count) * 100}%` }"></div>
        </div>
      </div>
      <div v-if="activePlans.length === 0" class="text-xs text-gray-300 text-center py-3 border-dashed border border-gray-200 rounded">🌱 还没有家庭计划，开始规划吧~</div>
    </div>

    <!-- 家庭日历缩略 -->
    <div class="bg-white rounded-xl p-3 border border-gray-200">
      <div class="flex justify-between items-center mb-2">
        <span class="text-sm font-semibold text-[#57534e]">📅 家庭日历</span>
        <div class="flex items-center gap-2">
          <span class="text-xs text-gray-400 cursor-pointer" @click="prevMonth">‹</span>
          <span class="text-xs font-medium text-[#57534e] min-w-[70px] text-center">{{ calendarYear }}年{{ calendarMonth }}月</span>
          <span class="text-xs text-gray-400 cursor-pointer" @click="nextMonth">›</span>
        </div>
      </div>
      <div class="grid grid-cols-7 gap-0.5 mb-0.5">
        <div v-for="dn in monthDayNames" :key="dn" class="text-center text-[10px] text-gray-400 font-medium py-1">{{ dn }}</div>
      </div>
      <div class="grid grid-cols-7 gap-0.5">
        <div v-for="(cell, idx) in monthCells" :key="idx" class="rounded-lg py-1 flex flex-col items-center border cursor-pointer min-h-[44px]" :class="isToday(cell.date) ? 'bg-amber-50 border-amber-400' : isWeekend(cell.date) && cell.isCurrentMonth ? 'bg-green-50 border-green-200' : cell.isCurrentMonth ? 'bg-white border-gray-100' : 'bg-gray-50/50 border-gray-50'" @click="clickDate(getDateStr(cell.date))">
          <span class="text-[11px] leading-tight" :class="isToday(cell.date) ? 'font-bold text-amber-800' : isWeekend(cell.date) ? 'text-green-700 font-medium' : cell.isCurrentMonth ? 'text-gray-500' : 'text-gray-300'">{{ cell.date.getDate() }}</span>
          <span v-if="getTasksForDate(cell.date).length" class="text-[8px] text-amber-500 font-medium leading-tight mt-0.5">{{ getTasksForDate(cell.date).length }}</span>
        </div>
      </div>
    </div>

    <!-- FAB -->
    <div class="fixed z-20 flex flex-col items-center gap-1" style="bottom:68px;right:16px">
      <div class="w-[52px] h-[52px] bg-gradient-to-br from-amber-400 to-orange-400 rounded-full flex items-center justify-center shadow-lg cursor-pointer text-[26px] text-white font-light" @click="creatingNew = true">+</div>
    </div>

    <CreateBottomSheet v-if="creatingNew" @close="creatingNew = false" @saved="onEditSaved" />
  </div>
</template>
