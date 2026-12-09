<template>
  <div class="ph47-app">
    <SiteHeader v-if="!route.meta.hideChrome" />
    <main class="ph47-main">
      <RouterView />
    </main>
    <SiteFooter v-if="!route.meta.hideChrome" />
    <MobileNavDock v-if="!route.meta.hideChrome" />
    <FloatingContact v-if="!route.meta.hideChrome" />
    <ConsultationModal />
  </div>
</template>

<script setup>
import { watchEffect } from 'vue'
import { useRoute, RouterView } from 'vue-router'
import SiteHeader from './components/SiteHeader.vue'
import SiteFooter from './components/SiteFooter.vue'
import MobileNavDock from './components/MobileNavDock.vue'
import FloatingContact from './components/FloatingContact.vue'
import ConsultationModal from './components/ConsultationModal.vue'
import { useSiteStore } from './services/cmsService.js'
import { applyDocumentTheme } from './composables/useTheme.js'

const route = useRoute()
const store = useSiteStore()

watchEffect(() => {
  applyDocumentTheme(store.settings, Boolean(route.meta?.hideChrome))
})
</script>

<style scoped>
.ph47-app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  overflow-x: clip;
  max-width: 100%;
}
.ph47-main {
  flex: 1;
  min-width: 0;
  max-width: 100%;
}
</style>
