import { createApp } from 'vue'
import App from './App.vue'
import ElementPlus from 'element-plus' // 引入插件
import 'element-plus/dist/index.css' // 引入样式

const app = createApp(App)
app.use(ElementPlus) // 使用插件
app.mount('#app')