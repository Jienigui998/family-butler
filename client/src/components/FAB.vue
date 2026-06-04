<script setup lang="ts">
import { ref } from 'vue'
import CreateDrawer from './CreateDrawer.vue'

const showDrawer = ref(false)
</script>

<template>
  <div class="fixed bottom-6 right-6 flex flex-col items-center gap-2 z-20">
    <div class="w-11 h-11 bg-white rounded-full flex items-center justify-center border border-gray-200 shadow-md cursor-pointer text-lg">🎤</div>
    <div class="w-14 h-14 bg-gradient-to-br from-amber-400 to-orange-400 rounded-full flex items-center justify-center shadow-lg cursor-pointer text-3xl text-white font-light" @click="showDrawer = true">+</div>
    <div class="text-[10px] text-gray-400 text-center">创建</div>
  </div>
  <CreateDrawer v-if="showDrawer" @close="showDrawer = false" />
</template>
