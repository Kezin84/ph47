import { createApp } from 'vue'
import App from './App.vue'
import router from './router/index.js'
import { loadCmsData } from './services/cmsService.js'
import './style.css'

const app = createApp(App)
app.use(router)

loadCmsData().finally(() => {
  app.mount('#app')
})
