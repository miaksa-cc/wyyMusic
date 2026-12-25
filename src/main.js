import { createApp } from 'vue'
import {createPinia} from 'pinia'

//引入App.vue组件
import App from './App.vue'
import router from './router'

import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import '@/styles/theme.css'
//初始化Vue实例 app => Vue实例
const app = createApp(App)//项目现实的是App.vue组件内容

//use()将插件应用到Vue实例对象上
app.use(createPinia())
app.use(router)
app.use(ElementPlus)


//将#app容器和Vue实例对象绑定起来
app.mount('#app')
