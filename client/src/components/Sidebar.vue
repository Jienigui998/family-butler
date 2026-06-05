<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const expandedMenus = ref<string[]>(['chores'])

function isActive(path: string) {
  return route.path === path || route.path.startsWith(path + '/')
}

function toggleExpand(key: string) {
  const idx = expandedMenus.value.indexOf(key)
  if (idx >= 0) expandedMenus.value.splice(idx, 1)
  else expandedMenus.value.push(key)
}

function navigate(path: string) {
  router.push(path)
}

watch(() => route.path, (path) => {
  if (path.startsWith('/chores/') && !expandedMenus.value.includes('chores')) {
    expandedMenus.value.push('chores')
  }
  if (path.startsWith('/config/') && !expandedMenus.value.includes('config')) {
    expandedMenus.value.push('config')
  }
})
</script>

<template>
  <aside class="w-48 bg-white border-r border-gray-200 p-2 flex flex-col shrink-0">
    <div
      class="p-2 cursor-pointer rounded-lg mb-1 flex items-center gap-2"
      :class="isActive('/') ? 'bg-amber-100 text-amber-800 font-medium' : 'text-gray-400 hover:bg-gray-50'"
      @click="navigate('/')"
    >
      <span>🏠</span>
      <span class="text-sm">首页</span>
    </div>

    <div>
      <div
        class="p-2 cursor-pointer rounded-lg mb-1 flex items-center gap-2"
        :class="isActive('/chores') ? 'bg-amber-100 text-amber-800 font-medium' : 'text-gray-400 hover:bg-gray-50'"
        @click="toggleExpand('chores')"
      >
        <span>🧹</span>
        <span class="text-sm flex-1">家务管理</span>
        <span class="text-xs" :class="expandedMenus.includes('chores') ? 'rotate-180' : ''">▾</span>
      </div>
      <div v-if="expandedMenus.includes('chores')" class="pl-6 flex flex-col gap-0.5 mb-1">
        <div
          class="px-2 py-1.5 rounded-md text-xs cursor-pointer"
          :class="route.path === '/chores/checklist' ? 'bg-amber-400 text-white font-medium' : 'text-gray-400 hover:text-gray-600'"
          @click="navigate('/chores/checklist')"
        >📋 清单打卡</div>
        <div
          class="px-2 py-1.5 rounded-md text-xs cursor-pointer"
          :class="route.path === '/chores/calendar' ? 'bg-amber-400 text-white font-medium' : 'text-gray-400 hover:text-gray-600'"
          @click="navigate('/chores/calendar')"
        >📅 家庭日历</div>
        <div
          class="px-2 py-1.5 rounded-md text-xs cursor-pointer"
          :class="route.path === '/chores/overdue' ? 'bg-amber-400 text-white font-medium' : 'text-gray-400 hover:text-gray-600'"
          @click="navigate('/chores/overdue')"
        >🚨 未办告警</div>
      </div>
    </div>

    <div
      class="p-2 cursor-pointer rounded-lg mb-1 flex items-center gap-2"
      :class="isActive('/plans') ? 'bg-amber-100 text-amber-800 font-medium' : 'text-gray-400 hover:bg-gray-50'"
      @click="navigate('/plans')"
    >
      <span>📋</span>
      <span class="text-sm">家庭计划</span>
    </div>

    <div
      class="p-2 cursor-pointer rounded-lg mb-1 flex items-center gap-2"
      :class="isActive('/calendar') ? 'bg-amber-100 text-amber-800 font-medium' : 'text-gray-400 hover:bg-gray-50'"
      @click="navigate('/calendar')"
    >
      <span>📅</span>
      <span class="text-sm">日历</span>
    </div>

    <div class="border-t border-gray-100 mt-auto pt-2">
      <div
        class="p-2 cursor-pointer rounded-lg mb-1 flex items-center gap-2"
        :class="isActive('/config') ? 'bg-amber-100 text-amber-800 font-medium' : 'text-gray-400 hover:bg-gray-50'"
        @click="toggleExpand('config')"
      >
        <span>⚙️</span>
        <span class="text-sm flex-1">配置</span>
        <span class="text-xs" :class="expandedMenus.includes('config') ? 'rotate-180' : ''">▾</span>
      </div>
      <div v-if="expandedMenus.includes('config')" class="pl-6 flex flex-col gap-0.5">
        <div
          class="px-2 py-1.5 rounded-md text-xs cursor-pointer"
          :class="route.path === '/config/dict' ? 'bg-amber-400 text-white font-medium' : 'text-gray-400 hover:text-gray-600'"
          @click="navigate('/config/dict')"
        >📖 字典管理</div>
      </div>
    </div>
  </aside>
</template>
