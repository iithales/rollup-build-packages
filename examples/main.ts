import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import NovaPlus from '@packages'
import App from './App.vue'
import './assets/css/normalize.css'

const app = createApp(App)
app.use(ElementPlus)
app.use(NovaPlus)
app.mount('#app')
