import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import electron from 'vite-plugin-electron'
import renderer from 'vite-plugin-electron-renderer'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    electron([
      {
        // Electron 主进程入口文件
        entry: 'electron/main.ts',
      },
      {
        // Electron 预加载脚本
        entry: 'electron/preload.ts',
        onstart(options) {
          // 通知渲染进程重新加载页面
          options.reload()
        },
      },
    ]),
    renderer(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    // 排除 resource 目录的监听，避免扫描参考文件
    watch: {
      ignored: ['**/resource/**'],
    },
  },
  // 优化依赖预构建，排除 resource 目录
  optimizeDeps: {
    exclude: ['resource'],
  },
})
