import { createApp } from 'vue'
import App from './App.vue'
import router from './router/index.js'
import { loadCmsData } from './services/cmsService.js'
import { revealDirective } from './directives/reveal.js'
import './style.css'

const app = createApp(App)
app.use(router)
app.directive('reveal', revealDirective)

loadCmsData().finally(() => {
  app.mount('#app')
})
