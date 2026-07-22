<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useDictStore, type DictItem } from '../../stores/dict'

const dictStore = useDictStore()
const activeType = ref('task_category')
const showForm = ref(false)
const editForm = ref<Partial<DictItem>>({ dict_type: 'task_category', dict_id: '', dict_name: '', sort_order: 0, is_enabled: 1 })
const editingId = ref<string | null>(null)
const deleteConfirm = ref<DictItem | null>(null)

onMounted(async () => { await dictStore.loadDicts(); await dictStore.loadDictTypes() })

const filteredDicts = computed(() => dictStore.allDicts.filter(d => d.dict_type === activeType.value))

function openCreate() {
  editingId.value = null
  editForm.value = { dict_type: activeType.value, dict_id: '', dict_name: '', sort_order: 0, is_enabled: 1 }
  showForm.value = true
}

function openEdit(item: DictItem) {
  editingId.value = item.id
  editForm.value = { ...item }
  showForm.value = true
}

async function saveDict() {
  if (!editForm.value.dict_name) return
  if (editingId.value) {
    await dictStore.updateDict(editingId.value, { dict_name: editForm.value.dict_name, sort_order: editForm.value.sort_order, is_enabled: editForm.value.is_enabled ?? 1 })
  } else {
    await dictStore.createDict(editForm.value)
  }
  showForm.value = false
}

function confirmDelete(item: DictItem) { deleteConfirm.value = item }

async function doDelete() {
  if (!deleteConfirm.value) return
  await dictStore.deleteDict(deleteConfirm.value.id)
  deleteConfirm.value = null
}
</script>

<template>
  <div class="flex flex-col h-full bg-[#f8f4e8]">
    <!-- 顶栏 -->
    <div class="bg-white border-b border-gray-200 px-3 py-2.5">
      <div class="flex items-center justify-between mb-2">
        <span class="text-sm font-semibold text-[#57534e]">📖 字典管理</span>
        <div class="px-3 py-1.5 bg-amber-400 rounded-lg text-xs text-white font-medium cursor-pointer shadow" @click="openCreate()">➕ 新增</div>
      </div>
      <div class="flex gap-1.5 overflow-x-auto scrollbar-none" style="scrollbar-width:none">
        <span v-for="t in dictStore.dictTypes" :key="t" class="shrink-0 px-2.5 py-1 rounded-md text-xs cursor-pointer" :class="activeType === t ? 'bg-amber-400 text-white font-medium' : 'bg-gray-100 text-gray-400'" @click="activeType = t">{{ t === 'task_category' ? '任务分类' : t === 'assignee' ? '执行人' : t }}</span>
      </div>
    </div>

    <!-- 列表 -->
    <div class="flex-1 overflow-y-auto px-3 py-2">
      <div class="space-y-1">
        <div v-for="item in filteredDicts" :key="item.id" class="bg-white rounded-lg px-3.5 py-3 border border-gray-200 flex items-center gap-3" :class="!item.is_enabled ? 'opacity-50' : ''">
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2">
              <span class="text-sm font-medium text-[#57534e]">{{ item.dict_name }}</span>
              <span class="text-[10px] text-gray-400 font-mono">{{ item.dict_id }}</span>
            </div>
            <div class="flex items-center gap-3 mt-1">
              <span class="text-[10px] text-gray-400">排序 {{ item.sort_order }}</span>
              <span class="px-1.5 py-0.5 rounded text-[9px]" :class="item.is_enabled ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-400'">{{ item.is_enabled ? '启用' : '停用' }}</span>
            </div>
          </div>
          <div class="flex gap-2 shrink-0">
            <span class="text-sm text-gray-400 cursor-pointer" @click="openEdit(item)">✎</span>
            <span class="text-sm text-red-400 cursor-pointer" @click="confirmDelete(item)">🗑</span>
          </div>
        </div>
      </div>
      <div class="text-[10px] text-gray-400 mt-2">💡 ID不可修改，名称可修改</div>
    </div>

    <!-- 表单弹窗 -->
    <div v-if="showForm" class="fixed inset-0 z-40 flex flex-col justify-end">
      <div class="flex-1 bg-black/30 min-h-0" @click="showForm = false"></div>
      <div class="bg-white rounded-t-2xl flex flex-col max-h-[80vh] overflow-hidden" style="max-width:428px;margin:0 auto;width:100%">
        <div class="flex justify-center pt-2 pb-1"><div class="w-8 h-1 rounded-full bg-gray-300"></div></div>
        <div class="px-4 py-2 border-b border-gray-100 flex justify-between items-center">
          <span class="text-sm font-semibold text-[#57534e]">{{ editingId ? '✎ 编辑字典项' : '➕ 新增字典项' }}</span>
          <div class="w-7 h-7 rounded-md flex items-center justify-center cursor-pointer text-base text-gray-400" @click="showForm = false">✕</div>
        </div>
        <div class="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          <div>
            <div class="text-[11px] text-gray-400 font-medium mb-1">字典ID <span class="text-red-500">*</span></div>
            <input v-model="editForm.dict_id" type="text" placeholder="如 cat_kitchen" :disabled="!!editingId" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none disabled:opacity-50 disabled:cursor-not-allowed" :class="editingId ? 'text-gray-300' : 'text-[#57534e] focus:border-amber-400'" />
            <div v-if="editingId" class="text-[10px] text-orange-500 mt-0.5">⚠️ 创建后不可修改</div>
          </div>
          <div>
            <div class="text-[11px] text-gray-400 font-medium mb-1">字典名称 <span class="text-red-500">*</span></div>
            <input v-model="editForm.dict_name" type="text" placeholder="如 🍳 厨房" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-[#57534e] outline-none focus:border-amber-400" />
          </div>
          <div>
            <div class="text-[11px] text-gray-400 font-medium mb-1">排序</div>
            <input v-model.number="editForm.sort_order" type="number" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-[#57534e] outline-none focus:border-amber-400" />
          </div>
          <div>
            <div class="text-[11px] text-gray-400 font-medium mb-1">状态</div>
            <div class="flex items-center gap-2">
              <div class="w-10 h-[22px] rounded-full relative cursor-pointer" :class="editForm.is_enabled ? 'bg-amber-400' : 'bg-gray-300'" @click="editForm.is_enabled = editForm.is_enabled ? 0 : 1">
                <div class="w-[18px] h-[18px] bg-white rounded-full absolute top-[2px] shadow-sm transition-all" :class="editForm.is_enabled ? 'right-[2px]' : 'left-[2px]'"></div>
              </div>
              <span class="text-xs" :class="editForm.is_enabled ? 'text-amber-700 font-medium' : 'text-gray-400'">{{ editForm.is_enabled ? '启用' : '停用' }}</span>
            </div>
          </div>
          <div v-if="!editingId">
            <div class="text-[11px] text-gray-400 font-medium mb-1">字典类型</div>
            <select v-model="editForm.dict_type" class="w-full bg-[#f8f4e8] border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-[#57534e] outline-none focus:border-amber-400">
              <option v-for="t in dictStore.dictTypes" :key="t" :value="t">{{ t === 'task_category' ? '任务分类' : t === 'assignee' ? '执行人' : t }}</option>
            </select>
          </div>
        </div>
        <div class="px-4 py-3 border-t border-gray-100 flex gap-2.5">
          <button class="flex-1 py-2.5 bg-amber-400 rounded-lg text-sm font-medium text-white shadow-md" :disabled="!editForm.dict_name || (!editingId && !editForm.dict_id)" @click="saveDict">{{ editingId ? '保存' : '创建' }}</button>
          <button class="flex-1 py-2.5 rounded-lg text-sm text-gray-400 border border-gray-200" @click="showForm = false">取消</button>
        </div>
      </div>
    </div>

    <!-- 删除确认 -->
    <div v-if="deleteConfirm" class="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div class="bg-white rounded-xl p-5 w-[280px] shadow-xl">
        <div class="text-sm font-medium text-[#57534e] mb-4">确定删除字典项「{{ deleteConfirm.dict_name }}」吗？</div>
        <div class="flex gap-2.5">
          <button class="flex-1 py-2.5 bg-red-500 rounded-lg text-sm text-white font-medium" @click="doDelete()">确认删除</button>
          <button class="flex-1 py-2.5 rounded-lg text-sm text-gray-400 border border-gray-200" @click="deleteConfirm = null">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>
