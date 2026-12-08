import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { router } from './router'
import '@scorpio/designer-ui/style.css'
import '@scorpio/form-designer/style.css'
import '@scorpio/form-renderer/style.css'
import './styles/app.css'

createApp(App).use(createPinia()).use(router).mount('#app')
