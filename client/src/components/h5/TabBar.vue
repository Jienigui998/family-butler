<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { computed } from 'vue'

const route = useRoute()
const router = useRouter()

const tabs = [
  { icon: '🏠', label: '首页', path: '/' },
  { icon: '🧹', label: '待办', path: '/chores/checklist' },
  { icon: '🗓️', label: '日历', path: '/chores/calendar' },
  { icon: '📋', label: '计划', path: '/plans' },
  { icon: '⚙️', label: '设置', path: '/config/dict' },
]

function isActive(path: string) {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}

function goTab(path: string) {
  router.push(path)
}

const showBadge = computed(() => {
  // Simple badge placeholder - could be extended to show overdue count
  return false
})
</script>

<template>
  <div class="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-[#f0ede6] safe-area-bottom" style="max-width:428px;margin:0 auto">
    <div class="flex items-center py-[4px]">
      <div
        v-for="tab in tabs"
        :key="tab.path"
        class="flex-1 flex flex-col items-center gap-[1px] cursor-pointer py-[2px] relative select-none"
        :class="isActive(tab.path) ? 'text-amber-400' : 'text-gray-400'"
        @click="goTab(tab.path)"
      >
        <span class="text-xl leading-none" :class="isActive(tab.path) ? 'font-semibold' : ''">{{ tab.icon }}</span>
        <span class="text-[10px] leading-tight" :class="isActive(tab.path) ? 'font-semibold' : ''">{{ tab.label }}</span>
        <span
          v-if="tab.path === '/chores/checklist' && showBadge"
          class="absolute top-0 right-[calc(50%-18px)] w-[7px] h-[7px] bg-red-500 rounded-full border-[1.5px] border-white"
        ></span>
      </div>
    </div>
  </div>
</template>
