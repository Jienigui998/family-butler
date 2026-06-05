<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useDictStore } from '../stores/dict'
import { useTaskStore } from '../stores/task'
import { usePlanStore } from '../stores/plan'
import { api } from '../api'

const props = defineProps<{ templateId?: string }>()
const emit = defineEmits(['close', 'saved'])
const dictStore = useDictStore()
const taskStore = useTaskStore()
const planStore = usePlanStore()

const form = ref({
  name: '',
  description: '',
  assignee: '',
  category: '',
  is_important: false,
  schedule_type: 'daily',
  schedule_config: '{"interval":1}',
  start_date: api.toLocalDateStr(new Date()),
  end_date: '',
  preferred_time: '09:00',
  plan_id: null as string | null,
  is_active: true as boolean,
})

const saving = ref(false)
const isEdit = ref(false)
const showPlanDropdown = ref(false)

onMounted(async () => {
  await dictStore.loadDicts()
  await planStore.loadPlans()
  if (props.templateId) {
    isEdit.value = true
    const tpl = taskStore.templates.find(t => t.id === props.templateId)
    if (tpl) {
      form.value.name = tpl.name
      form.value.description = tpl.description
      form.value.assignee = tpl.assignee
      form.value.category = tpl.category
      form.value.is_important = !!tpl.is_important
      form.value.schedule_type = tpl.schedule_type
      form.value.schedule_config = tpl.schedule_config
      form.value.start_date = tpl.start_date
      form.value.end_date = tpl.end_date || ''
      form.value.preferred_time = tpl.preferred_time
      form.value.plan_id = tpl.plan_id
      form.value.is_active = !!tpl.is_active
    }
  }
})

function setAssignee(val: string) { form.value.assignee = val === form.value.assignee ? '' : val }
function setCategory(val: string) { form.value.category = val === form.value.category ? '' : val }
function setScheduleType(type: string) {
  form.value.schedule_type = type
  switch (type) {
    case 'daily': form.value.schedule_config = '{"interval":1}'; break
    case 'weekly_n': form.value.schedule_config = '{"interval":2}'; break
    case 'weekly_days': form.value.schedule_config = '{"days":[1,3,5]}'; break
    case 'once': form.value.schedule_config = '{}'; break
    case 'monthly': form.value.schedule_config = '{"day_of_month":1}'; break
  }
}

function selectPlan(planId: string | null) {
  form.value.plan_id = planId
  showPlanDropdown.value = false
}

function getPlanName(id: string | null): string {
  if (!id) return '不关联计划'
  const p = planStore.plans.find(p => p.id === id)
  return p ? p.name : '不关联计划'
}

async function saveTask() {
  if (!form.value.name || !form.value.assignee || !form.value.category) return
  saving.value = true
  try {
    const payload = {
      ...form.value,
      is_important: form.value.is_important ? 1 : 0,
      is_active: form.value.is_active ? 1 : 0,
      end_date: form.value.end_date || null,
    }
    if (isEdit.value && props.templateId) {
      await taskStore.updateTemplate(props.templateId, payload)
    } else {
      await taskStore.createTemplate(payload)
    }
    await Promise.all([
      taskStore.loadTemplates(),
      taskStore.loadTodaySummary(),
      taskStore.loadImportant(),
    ])
    emit('saved')
    emit('close')
  } catch (err) {
    console.error('保存任务失败:', err)
    alert('保存任务失败')
  } finally { saving.value = false }
}

function getConfigLabel(): string {
  const config = JSON.parse(form.value.schedule_config || '{}')
  switch (form.value.schedule_type) {
    case 'daily': return `每天重复｜每 ${config.interval || 1} 天`
    case 'weekly_n': return `每 ${config.interval || 2} 周一次`
    case 'weekly_days': { const dayNames = ['周一','周二','周三','周四','周五','周六','周日']; return `每周 ${(config.days || []).map((d: number) => dayNames[d-1]).join('、')}` }
    case 'once': return `一次性任务｜${form.value.start_date}`
    case 'monthly': return `每月 ${config.day_of_month || 1} 号`
    default: return ''
  }
}
</script>

<template>
  <div class="fixed inset-0 z-30 flex">
    <div class="flex-1 bg-black/30" @click="emit('close')"></div>
    <div class="w-[360px] bg-white shadow-2xl flex flex-col">
      <div class="px-4 py-4 border-b border-gray-100 flex justify-between items-center">
        <span class="text-sm font-semibold text-[#57534e]">{{ isEdit ? '✎ 编辑任务' : '➕ 创建任务' }}</span>
        <div class="w-7 h-7 rounded-md flex items-center justify-center cursor-pointer text-base text-gray-400 border border-gray-200" @click="emit('close')">✕</div>
      </div>
      <div class="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        <div>
          <div class="text-[11px] text-gray-400 font-medium mb-1">任务名称 <span class="text-red-500">*</span></div>
          <input v-model="form.name" type="text" placeholder="输入任务名称" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2 text-sm text-[#57534e] outline-none focus:border-amber-400" />
        </div>
        <div>
          <div class="text-[11px] text-gray-400 font-medium mb-1">任务说明</div>
          <textarea v-model="form.description" placeholder="输入任务说明（支持多行）" rows="2" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2 text-sm text-[#57534e] outline-none focus:border-amber-400 resize-none"></textarea>
        </div>
        <div>
          <div class="text-[11px] text-gray-400 font-medium mb-1">执行人 <span class="text-red-500">*</span></div>
          <div class="flex gap-1 flex-wrap">
            <span v-for="a in dictStore.assignees" :key="a.id" class="px-2.5 py-1 rounded-md text-xs cursor-pointer" :class="form.assignee === a.dict_id ? 'bg-amber-400 text-white font-medium' : 'bg-gray-100 text-gray-400'" @click="setAssignee(a.dict_id)">{{ a.dict_name }}</span>
          </div>
        </div>
        <div>
          <div class="text-[11px] text-gray-400 font-medium mb-1">重要提醒</div>
          <div class="flex items-center gap-2">
            <div class="w-10 h-5.5 rounded-full relative cursor-pointer" :class="form.is_important ? 'bg-amber-400' : 'bg-gray-300'" @click="form.is_important = !form.is_important">
              <div class="w-[18px] h-[18px] bg-white rounded-full absolute top-[2px] shadow-sm transition-all" :class="form.is_important ? 'right-[2px]' : 'left-[2px]'"></div>
            </div>
            <span class="text-xs" :class="form.is_important ? 'text-amber-700 font-medium' : 'text-gray-400'">{{ form.is_important ? '已开启' : '关闭（默认）' }}</span>
          </div>
        </div>
        <div>
          <div class="text-[11px] text-gray-400 font-medium mb-1">分类 <span class="text-red-500">*</span></div>
          <div class="flex gap-1 flex-wrap">
            <span v-for="c in dictStore.categories" :key="c.id" class="px-2.5 py-1 rounded-md text-xs cursor-pointer" :class="form.category === c.dict_id ? 'bg-amber-400 text-white font-medium' : 'bg-gray-100 text-gray-400'" @click="setCategory(c.dict_id)">{{ c.dict_name }}</span>
          </div>
        </div>
        <div>
          <div class="text-[11px] text-gray-400 font-medium mb-1">日期规则 <span class="text-red-500">*</span></div>
          <div class="flex gap-1 flex-wrap mb-1.5">
            <span v-for="opt in [{k:'daily',l:'每天'},{k:'weekly_n',l:'每N天'},{k:'weekly_days',l:'每周几天'},{k:'once',l:'一次性'},{k:'monthly',l:'每月'}]" :key="opt.k" class="px-2.5 py-1 rounded-md text-xs cursor-pointer" :class="form.schedule_type === opt.k ? 'bg-amber-400 text-white font-medium' : 'bg-gray-100 text-gray-400'" @click="setScheduleType(opt.k)">{{ opt.l }}</span>
          </div>
          <div class="bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-2 text-[11px] text-amber-800">{{ getConfigLabel() }}</div>
        </div>
        <div class="flex gap-2.5">
          <div class="flex-1">
            <div class="text-[11px] text-gray-400 font-medium mb-1">起始日期</div>
            <input v-model="form.start_date" type="date" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2 text-sm text-[#57534e] outline-none focus:border-amber-400" />
          </div>
          <div class="flex-1">
            <div class="text-[11px] text-gray-400 font-medium mb-1">约定时间</div>
            <input v-model="form.preferred_time" type="time" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2 text-sm text-[#57534e] outline-none focus:border-amber-400" />
          </div>
        </div>
        <div>
          <div class="text-[11px] text-gray-400 font-medium mb-1">截止日期 <span class="text-gray-300">（可选）</span></div>
          <input v-model="form.end_date" type="date" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2 text-sm text-[#57534e] outline-none focus:border-amber-400" />
        </div>
        <div class="relative">
          <div class="text-[11px] text-gray-400 font-medium mb-1">所属家庭计划 <span class="text-gray-300">（可选）</span></div>
          <div class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2 text-sm text-[#57534e] outline-none cursor-pointer flex justify-between items-center" @click="showPlanDropdown = !showPlanDropdown">
            <span :class="form.plan_id ? '' : 'text-gray-400'">{{ getPlanName(form.plan_id) }}</span>
            <span class="text-xs text-gray-400">▾</span>
          </div>
          <div v-if="showPlanDropdown" class="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-40 overflow-y-auto">
            <div class="px-3 py-2 text-xs cursor-pointer hover:bg-amber-50" :class="!form.plan_id ? 'bg-amber-50 text-amber-800 font-medium' : 'text-gray-500'" @click="selectPlan(null)">不关联计划</div>
            <div v-for="plan in planStore.plans" :key="plan.id" class="px-3 py-2 text-xs cursor-pointer hover:bg-amber-50" :class="form.plan_id === plan.id ? 'bg-amber-50 text-amber-800 font-medium' : 'text-gray-500'" @click="selectPlan(plan.id)">{{ plan.name }}</div>
          </div>
        </div>
      </div>
      <div class="px-4 py-3 border-t border-gray-100 flex gap-2.5">
        <button class="flex-1 py-2 bg-amber-400 rounded-lg text-sm font-medium text-white shadow-md disabled:opacity-50" :disabled="saving || !form.name || !form.assignee || !form.category" @click="saveTask">{{ saving ? '保存中...' : (isEdit ? '保存修改' : '创建任务') }}</button>
        <button class="flex-1 py-2 rounded-lg text-sm text-gray-400 border border-gray-200" @click="emit('close')">取消</button>
      </div>
    </div>
  </div>
</template>
