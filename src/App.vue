<template>
  <div class="ph47-app">
    <SiteHeader v-if="!route.meta.hideChrome" />
    <main class="ph47-main">
      <RouterView />
    </main>
    <SiteFooter v-if="!route.meta.hideChrome" />
    <FloatingContact v-if="!route.meta.hideChrome" />
    <ConsultationModal />
  </div>
</template>

<script setup>
import { useRoute, RouterView } from 'vue-router'
import SiteHeader from './components/SiteHeader.vue'
import SiteFooter from './components/SiteFooter.vue'
import FloatingContact from './components/FloatingContact.vue'
import ConsultationModal from './components/ConsultationModal.vue'

const route = useRoute()
</script>

<style scoped>
.ph47-app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.ph47-main {
  flex: 1;
}
</style>
