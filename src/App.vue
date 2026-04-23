<script setup lang="ts">
import { useRoute } from 'vue-router'
import Topbar from './components/Topbar.vue';
import Sidebar from "./components/Sidebar.vue";
import Toast from './components/Toast.vue';
import type { Link } from './type/router'
import { useLoginStore } from './stores/loginStore'
import { onMounted } from 'vue';


const route = useRoute()


const sidebarRouter:Link[] = [
  {
    name: '預估紀錄',
    icon: 'mdi:clipboard-text-history-outline',
    router: '/Log'
  },
  {
    name: '數據評估',
    icon: 'carbon:data-vis-1',
    router: '/Evaluate'
  }
]
onMounted(() => {
  const loginStore = useLoginStore()
  loginStore.loadToken()
})
</script>
<template>
  <div class="app">
    <Toast />
    <Topbar v-if="route.fullPath !== '/Login'" />
    <div class="container">
      <Sidebar :list="sidebarRouter" v-if="route.fullPath !== '/Login'" />
      <router-view></router-view>
    </div>
  </div>
</template>
<style lang="scss" scoped>
.app {
  position: relative;
  width: 100vw;
  height: 100vh;
  background: var(--neutral-01);
  overflow: hidden;

  .container {
    display: grid;
    grid-template-columns: 220px 1fr;
    height: calc(100vh - 80px);
  }
}
</style>
