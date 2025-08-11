// vite.config.js - Optimized for Lean CSS + Template Pattern
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

console.log('⚡ VITE: Lean architecture configuration loading')

export default defineConfig({
  plugins: [
    vue({
      // Optimize for template replication pattern
      template: {
        compilerOptions: {
          // Enable consistent template processing
          preserveWhitespace: false,
          // Optimize for repeated template structures
          hoistStatic: true
        }
      }
    })
  ],
  
  // Development server optimized for debugging
  server: {
    port: 5173,
    host: true,
    // Enable source maps for CSS debugging
    sourcemap: true
  },
  
  // Build configuration for lean architecture
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    // Enable source maps for production debugging
    sourcemap: true,
    // Optimize CSS handling
    cssCodeSplit: false, // Single CSS file for global design system
    rollupOptions: {
      output: {
        // Organize assets for lean structure
        assetFileNames: (assetInfo) => {
          if (assetInfo.name.endsWith('.css')) {
            return 'css/[name].[hash].css'
          }
          return 'assets/[name].[hash].[ext]'
        }
      }
    }
  },
  
  // CSS processing for global design system
  css: {
    // Enable CSS source maps for debugging
    devSourcemap: true,
    // Optimize CSS modules (though we're using global CSS)
    modules: false,
    // PostCSS config for design system
    postcss: {
      plugins: [
        // Auto-prefix for cross-browser compatibility
        {
          postcssPlugin: 'internal:charset',
          Once(root, { result }) {
            const hasCharset = root.some(node => node.type === 'atrule' && node.name === 'charset')
            if (!hasCharset && !result.root.toString().includes('@charset')) {
              root.prepend({ name: 'charset', params: '"UTF-8"', type: 'atrule' })
            }
          }
        }
      ]
    }
  },
  
  // Path resolution optimized for lean structure
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@utils': path.resolve(__dirname, './src/utils'),
      '@styles': path.resolve(__dirname, './src/styles'),
      '@prompts': path.resolve(__dirname, './prompts')
    }
  },
  
  // Base path for Electron compatibility
  base: process.env.NODE_ENV === 'production' ? './' : '/',
  
  // Optimizations for lean architecture
  optimizeDeps: {
    include: [
      'vue',
      'vue-router', 
      'element-plus'
    ],
    // Exclude development-only dependencies
    exclude: []
  },
  
  // Define global constants for lean architecture
  define: {
    __LEAN_ARCHITECTURE__: true,
    __CSS_TEMPLATE_PATTERN__: true,
    __DEV_LOGGING__: process.env.NODE_ENV === 'development'
  },
  
  // Electron-specific optimizations
  publicDir: 'public',
  
  // Ensure proper handling of ES modules for Electron
  esbuild: {
    target: 'es2020',
    // Keep console.log statements for debugging
    drop: process.env.NODE_ENV === 'production' ? [] : undefined
  }
})

console.log('✅ VITE: Lean architecture configuration loaded')
console.log('🎨 VITE: CSS + Template Pattern optimizations enabled')
console.log('🔧 VITE: Global CSS bundling configured')
console.log('📋 VITE: Source maps enabled for debugging')