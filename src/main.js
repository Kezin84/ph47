import { createApp } from 'vue'
import App from './App.vue'
import router from './router/index.js'
import { hydrateInitialCmsSync, loadCmsData } from './services/cmsService.js'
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
