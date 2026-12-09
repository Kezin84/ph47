import { createApp } from 'vue'
import App from './App.vue'
import router from './router/index.js'
import { hydrateInitialCmsSync, loadCmsData, applyPreviewSettings } from './services/cmsService.js'
import { revealDirective } from './directives/reveal.js'
import './style.css'

// 1. Synchronously hydrate live Edge SSR / cached data so Frame 0 has real content immediately
hydrateInitialCmsSync()

// 2. Mount Vue IMMEDIATELY (never block first paint waiting on network / Firebase WebSocket!)
const app = createApp(App)
app.use(router)
app.directive('reveal', revealDirective)
app.mount('#app')

// 3. Silently refresh live data from Firebase RTDB REST in the background
loadCmsData(true)

// 4. Live CMS Preview Bridge (only active inside Admin's ?__preview=1 iframe)
if (typeof window !== 'undefined' && window.location.search.includes('__preview=1')) {
  window.__PH47_PREVIEW_MODE__ = true
  window.addEventListener('message', (event) => {
    if (event.origin !== window.location.origin) return
    const msg = event.data
    if (!msg || typeof msg !== 'object') return

    if (msg.type === 'PH47_PREVIEW_SETTINGS' && msg.settings) {
      applyPreviewSettings(msg.settings)
    } else if (msg.type === 'PH47_PREVIEW_NAVIGATE' && typeof msg.path === 'string') {
      if (router.currentRoute.value.path !== msg.path) {
        router.replace({ path: msg.path, query: { __preview: '1' } })
      }
    } else if (msg.type === 'PH47_PREVIEW_SCROLL' && msg.sectionId) {
      const target = document.querySelector(`[data-section-id="${msg.sectionId}"]`)
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
  })

  if (window.parent && window.parent !== window) {
    window.parent.postMessage({ type: 'PH47_PREVIEW_READY' }, window.location.origin)
  }
}
