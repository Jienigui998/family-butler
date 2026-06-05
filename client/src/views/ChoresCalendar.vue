<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useTaskStore } from '../stores/task'
import { useDictStore } from '../stores/dict'
import { useRouter } from 'vue-router'

const taskStore = useTaskStore()
const dictStore = useDictStore()
const router = useRouter()

const currentYear = ref(new Date().getFullYear())
const currentMonth = ref(new Date().getMonth() + 1)
const selectedAssignee = ref('all')

const daysInMonth = computed(() => new Date(currentYear.value, currentMonth.value, 0).getDate())
const firstDayOfWeek = computed(() => {
  const day = new Date(currentYear.value, currentMonth.value - 1, 1).getDay()
  return day === 0 ? 6 : day - 1
})

const instancesByDate = computed(() => {
  const map: Record<string, any[]> = {}
  for (const inst of taskStore.calendarData) {
    if (!map[inst.instance_date]) map[inst.instance_date] = []
    map[inst.instance_date].push(inst)
  }
  for (const key of Object.keys(map)) {
    map[key].sort((a, b) => (b.is_important || 0) - (a.is_important || 0))
  }
  return map
})

const emptyDayTexts = ['☀️ 清闲日','🌿 休息日','🌸 轻松日','☕ 悠闲日','🎵 自由日','🌻 好日子','🏡 家庭日']

function prevMonth() {
  if (currentMonth.value === 1) { currentMonth.value = 12; currentYear.value-- }
  else { currentMonth.value-- }
  loadData()
}

function nextMonth() {
  if (currentMonth.value === 12) { currentMonth.value = 1; currentYear.value++ }
  else { currentMonth.value++ }
  loadData()
}

function isToday(day: number) {
  const today = new Date()
  return today.getFullYear() === currentYear.value && today.getMonth() + 1 === currentMonth.value && today.getDate() === day
}

function isWeekend(day: number) {
  const d = new Date(currentYear.value, currentMonth.value - 1, day)
  return d.getDay() === 0 || d.getDay() === 6
}

function getDateStr(day: number) {
  return `${currentYear.value}-${String(currentMonth.value).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function clickDate(day: number) {
  router.push(`/chores/checklist?date=${getDateStr(day)}`)
}

async function loadData() {
  await taskStore.loadCalendar(currentYear.value, currentMonth.value, selectedAssignee.value)
}

const categoryTagColors: Record<string, string> = {
  cat_kitchen: 'bg-amber-50 text-amber-700',
  cat_clean: 'bg-pink-50 text-pink-700',
  cat_bedroom: 'bg-green-50 text-green-700',
  cat_laundry: 'bg-blue-50 text-blue-700',
  cat_garden: 'bg-emerald-50 text-emerald-700',
  cat_pet: 'bg-purple-50 text-purple-700',
}

onMounted(async () => {
  await dictStore.loadDicts()
  await loadData()
})
</script>

<template>
  <div class="flex flex-col h-full bg-[#f8f4e8]">
    <div class="bg-white border-b border-gray-200 px-3.5 py-2.5 flex items-center gap-3 flex-wrap">
      <div class="flex items-center gap-2">
        <span class="text-xs text-gray-400 cursor-pointer" @click="prevMonth">‹</span>
        <span class="text-sm font-semibold text-[#57534e]">{{ currentYear }}年{{ currentMonth }}月</span>
        <span class="text-xs text-gray-400 cursor-pointer" @click="nextMonth">›</span>
      </div>
      <div class="flex gap-1 items-center">
        <span class="text-[11px] text-gray-400 mr-1">执行人：</span>
        <span class="px-2 py-0.5 rounded text-[11px] cursor-pointer" :class="selectedAssignee === 'all' ? 'bg-amber-400 text-white font-medium' : 'bg-white border border-gray-200 text-gray-400'" @click="selectedAssignee = 'all'; loadData()">全部</span>
        <span v-for="a in dictStore.assignees" :key="a.id" class="px-2 py-0.5 rounded text-[11px] cursor-pointer" :class="selectedAssignee === a.dict_id ? 'bg-amber-400 text-white font-medium' : 'bg-white border border-gray-200 text-gray-400'" @click="selectedAssignee = a.dict_id; loadData()">{{ a.dict_name }}</span>
      </div>
      <div class="ml-auto"><span class="text-[11px] text-gray-400">🧹 共 {{ taskStore.calendarData.length }} 项任务</span></div>
    </div>

    <div class="flex-1 overflow-y-auto p-3">
      <div class="grid grid-cols-7 gap-1 mb-1">
        <div v-for="d in ['一','二','三','四','五','六','日']" :key="d" class="text-center text-[11px] text-gray-400 font-medium py-1">{{ d }}</div>
      </div>
      <div class="grid grid-cols-7 gap-1">
        <div v-for="n in firstDayOfWeek" :key="'empty-'+n"></div>
        <div v-for="day in daysInMonth" :key="day" class="rounded-lg p-1.5 cursor-pointer min-h-[90px] flex flex-col" :class="{'bg-amber-50 border border-amber-400': isToday(day), 'bg-green-50 border border-green-200': !isToday(day) && isWeekend(day), 'bg-white border border-gray-200': !isToday(day) && !isWeekend(day), 'bg-amber-50/50 border border-amber-200': !isToday(day) && instancesByDate[getDateStr(day)]?.length > 0 }" @click="clickDate(day)">
          <div class="flex justify-between items-center">
            <span class="text-[11px]" :class="isToday(day) ? 'font-bold text-amber-800' : isWeekend(day) ? 'text-green-700 font-medium' : 'text-gray-400'">{{ day }}</span>
            <span v-if="instancesByDate[getDateStr(day)]?.length" class="text-[9px] text-amber-500 font-medium">{{ instancesByDate[getDateStr(day)].length }}项</span>
          </div>
          <div class="flex-1 flex flex-col gap-0.5 mt-1">
            <template v-if="instancesByDate[getDateStr(day)]?.length">
              <div v-for="inst in instancesByDate[getDateStr(day)].slice(0, 3)" :key="inst.id" class="text-[9px] rounded px-1 py-0.5 truncate" :class="inst.is_completed ? 'bg-emerald-100 text-emerald-600 line-through' : (inst.is_important ? 'bg-red-100 text-red-800 font-medium' : (categoryTagColors[inst.category] || 'bg-gray-50 text-gray-600'))">{{ inst.is_completed ? '✓ ' : '' }}{{ inst.name }}</div>
              <div v-if="instancesByDate[getDateStr(day)].length > 3" class="text-[8px] text-gray-400">+{{ instancesByDate[getDateStr(day)].length - 3 }} 更多</div>
            </template>
            <div v-else class="flex-1 flex flex-col items-center justify-center opacity-35">
              <div class="text-lg leading-none">{{ emptyDayTexts[(day - 1) % emptyDayTexts.length] }}</div>
            </div>
          </div>
        </div>
      </div>
      <div class="flex gap-3 mt-2.5 pt-1.5 border-t border-gray-200 flex-wrap">
        <span class="text-[10px] text-gray-400 flex items-center gap-1"><span class="w-2.5 h-2.5 bg-red-100 border border-red-200 rounded"></span> 重要</span>
        <span class="text-[10px] text-gray-400 flex items-center gap-1"><span class="w-2.5 h-2.5 bg-amber-50 border border-amber-200 rounded"></span> 有任务</span>
        <span class="text-[10px] text-gray-400 flex items-center gap-1"><span class="w-2.5 h-2.5 bg-amber-50 border border-amber-400 rounded"></span> 今天</span>
        <span class="text-[10px] text-gray-400 flex items-center gap-1"><span class="w-2.5 h-2.5 bg-green-50 border border-green-200 rounded"></span> 周末</span>
        <span class="text-[10px] text-gray-400 flex items-center gap-1"><span class="w-2.5 h-2.5 bg-white border border-gray-200 rounded"></span> 无任务</span>
        <span class="text-[10px] text-gray-400">💡 点击日期跳转到清单打卡</span>
      </div>
    </div>
  </div>
</template>
