<template>
  <div id="app" class="cg-app">
    <!-- Simple Header - No Component -->
    <header class="app-header">
      <div class="header-content">
        <div class="app-branding">
          <div class="app-logo">🎵</div>
          <h1>CG Desktop App</h1>
          <span>Content Generator for LingoTunes</span>
        </div>
      </div>
    </header>
    
    <!-- Router View Only - Each Step Handles Everything -->
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'

console.log('🎯 APP: Vue application initializing')

onMounted(() => {
  console.log('✅ APP: Vue application mounted')
  console.log('🔧 APP: electronAPI available:', !!window.electronAPI)
  
  if (window.electronAPI) {
    console.log('📋 APP: Available electronAPI methods:')
    console.log('💾 APP: - saveProject')
    console.log('📖 APP: - loadProject')
    console.log('🤖 APP: - callClaude')
  } else {
    console.error('❌ APP: electronAPI not available - check preload script')
  }
})
</script>

<style>
/* Global App Styles */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

#app {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

/* Simple Header - No Component */
.app-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1rem 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.header-content {
  display: flex;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
}

.app-branding {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.app-logo {
  font-size: 2rem;
  background: rgba(255, 255, 255, 0.2);
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.app-branding h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
}

.app-branding span {
  opacity: 0.9;
  font-size: 0.9rem;
  margin-left: 0.5rem;
}

/* Main Content */
.main-content {
  flex: 1;
  overflow-y: auto;
  padding: 2rem;
}

/* Element Plus Customizations */
.el-button--primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

.el-button--primary:hover {
  background: linear-gradient(135deg, #9face6 0%, #b794f6 100%);
}

/* Common Step Container Styles */
.step-container {
  max-width: 900px;
  margin: 0 auto;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  padding: 2rem;
}

.step-header {
  text-align: center;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #f0f2f5;
}

.step-title {
  color: #2c3e50;
  font-size: 2rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.step-description {
  color: #64748b;
  font-size: 1.1rem;
}

.step-content {
  margin-bottom: 2rem;
}

.step-navigation {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 2rem;
  border-top: 1px solid #e2e8f0;
}

.nav-left, .nav-right {
  display: flex;
  gap: 1rem;
}

.step-progress-indicator {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #64748b;
  font-size: 0.9rem;
}
</style>