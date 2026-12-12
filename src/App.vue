<template>
  <div class="ph47-app">
    <SiteHeader v-if="!route.meta.hideChrome" />
    <main class="ph47-main">
      <RouterView v-slot="{ Component }">
        <Transition :name="transitionName" mode="out-in">
          <component :is="Component" :key="pageTransitionKey" class="ph47-route-view" />
        </Transition>
      </RouterView>
    </main>
    <SiteFooter v-if="!route.meta.hideChrome" />
    <MobileNavDock v-if="!route.meta.hideChrome" />
    <FloatingContact v-if="!route.meta.hideChrome" />
    <ConsultationModal />
  </div>
</template>

<script setup>
import { computed, watchEffect } from 'vue'
import { useRoute, RouterView } from 'vue-router'
import SiteHeader from './components/SiteHeader.vue'
import SiteFooter from './components/SiteFooter.vue'
import MobileNavDock from './components/MobileNavDock.vue'
import FloatingContact from './components/FloatingContact.vue'
import ConsultationModal from './components/ConsultationModal.vue'
import { useSiteStore } from './services/cmsService.js'
import { applyDocumentTheme } from './composables/useTheme.js'
import { applyDocumentFavicon } from './composables/useHead.js'
import { initMetaPixel } from './utils/tracking.js'
import { extractLangAndPath } from '../shared/i18n.js'

const route = useRoute()
const store = useSiteStore()

const isPreviewMode =
  typeof window !== 'undefined' &&
  (Boolean(window.__PH47_PREVIEW_MODE__) || window.location.search.includes('__preview=1'))

const transitionName = computed(() => {
  if (isPreviewMode || route.meta?.hideChrome) return ''
  return 'page-veil'
})

/**
 * Group category filter routes under the same listing page key so switching categories
 * within Projects/Products/Blog does not re-flash the banner, while switching between
 * top-level pages or detail views plays a silky entrance transition.
 */
const pageTransitionKey = computed(() => {
  if (route.meta?.hideChrome) return 'admin-shell'
  const { lang, basePath } = extractLangAndPath(route.path || '/')
  if (basePath === '/du-an' || basePath.startsWith('/du-an/danh-muc/')) return `${lang}:projects-list`
  if (basePath === '/san-pham' || basePath.startsWith('/san-pham/danh-muc/')) return `${lang}:products-list`
  if (basePath === '/blog' || basePath.startsWith('/blog/danh-muc/')) return `${lang}:blog-list`
  if (basePath === '/phong-thuy' || basePath.startsWith('/phong-thuy/')) return `${lang}:feng-shui`
  return `${lang}:${basePath}`
})

watchEffect(() => {
  applyDocumentTheme(store.settings, Boolean(route.meta?.hideChrome))
  applyDocumentFavicon(store.settings)
  if (!route.meta?.hideChrome && store.settings?.metaPixelId) {
    initMetaPixel(store.settings.metaPixelId)
  }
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
  min-height: 85vh;
}

.ph47-route-view {
  min-width: 0;
}

/* Silky GPU-accelerated architectural page transition (zero stutter) */
.page-veil-enter-active {
  transition:
    opacity 0.42s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.48s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: opacity, transform;
}

.page-veil-leave-active {
  transition:
    opacity 0.14s ease,
    transform 0.14s ease;
  will-change: opacity, transform;
}

.page-veil-enter-from {
  opacity: 0;
  transform: translate3d(0, 14px, 0);
}

.page-veil-leave-to {
  opacity: 0;
  transform: translate3d(0, -6px, 0);
}

@media (prefers-reduced-motion: reduce) {
  .page-veil-enter-active,
  .page-veil-leave-active {
    transition: opacity 0.15s ease;
  }
  .page-veil-enter-from,
  .page-veil-leave-to {
    transform: none;
  }
}
</style>
