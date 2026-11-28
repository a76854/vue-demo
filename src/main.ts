/**
 * 第 1 节：创建一个应用
 * 官方文档：https://cn.vuejs.org/guide/essentials/application.html
 *
 * createApp(App) 创建应用实例，mount('#app') 把根组件挂载到页面。
 */
import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'

const app = createApp(App) // App 是根组件
app.mount('#app') // 挂载到 index.html 中的 <div id="app">
