// src/main.js - Vue App Bootstrap with Global Design System
import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import './styles/global.css'  // ← CRITICAL: Global design system
import App from './App.vue'
import router from './router'


console.log('🚀 MAIN: Vue app initialization starting')

// Create Vue app
const app = createApp(App)

console.log('🎯 MAIN: Vue app created')

// Use Element Plus
app.use(ElementPlus)
console.log('✅ MAIN: Element Plus configured')

// Use Vue Router
app.use(router)
console.log('✅ MAIN: Vue Router configured')

// Mount app
app.mount('#app')
console.log('✅ MAIN: Vue app mounted to #app')
console.log('🎨 MAIN: Global CSS design system loaded')

// Global error handling
app.config.errorHandler = (err, instance, info) => {
  console.error('❌ VUE ERROR:', err)
  console.error('📍 VUE ERROR INFO:', info)
  console.error('🎯 VUE ERROR INSTANCE:', instance)
}

console.log('🎯 MAIN: Vue app fully initialized and ready')
console.log('📋 MAIN: CSS + Template Pattern architecture active')
