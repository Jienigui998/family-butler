<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import Sidebar from './components/Sidebar.vue'
import TabBar from './components/h5/TabBar.vue'
// H5 page components
import H5HomePage from './views/h5/HomePage.vue'
import H5ChoresChecklist from './views/h5/ChoresChecklist.vue'
import H5ChoresCalendar from './views/h5/ChoresCalendar.vue'
import H5ChoresOverdue from './views/h5/ChoresOverdue.vue'
import H5PlanList from './views/h5/PlanList.vue'
import H5PlanDetail from './views/h5/PlanDetail.vue'
import H5DictManage from './views/h5/DictManage.vue'

const route = useRoute()
const isMobile = ref(false)

function checkMobile() {
  // 强制H5模式：URL带 ?h5=1 参数，或窗口宽度 < 768px
  const forceH5 = new URLSearchParams(window.location.search).get('h5') === '1'
  isMobile.value = forceH5 || window.innerWidth < 768
}

onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
})

const h5Component = computed(() => {
  const path = route.path
  if (path === '/') return H5HomePage
  if (path.startsWith('/plans/')) return H5PlanDetail
  if (path === '/plans') return H5PlanList
  if (path.startsWith('/chores/checklist') || path === '/chores' || path === '/chores/') return H5ChoresChecklist
  if (path.startsWith('/chores/calendar')) return H5ChoresCalendar
  if (path.startsWith('/chores/overdue')) return H5ChoresOverdue
  if (path.startsWith('/config/dict')) return H5DictManage
  return H5HomePage
})
</script>

<template>
  <div v-if="isMobile" class="h-screen flex flex-col" style="max-width:428px;margin:0 auto;background:#f8f4e8">
    <main class="flex-1 overflow-auto pb-[52px]">
      <component :is="h5Component" />
    </main>
    <TabBar />
  </div>
  <div v-else class="flex h-screen">
    <Sidebar />
    <main class="flex-1 overflow-auto">
      <router-view />
    </main>
  </div>
</template>
