import { contextBridge } from 'electron'

// Electron预加载脚本
// 在渲染进程加载前执行，用于安全地向渲染进程暴露API

// 暴露给渲染进程的API
const api = {
  // 平台信息
  platform: process.platform,

  // 可以在这里添加更多的API
  // 例如：文件操作、系统通知等
}

// 将API暴露到渲染进程的window对象上
contextBridge.exposeInMainWorld('electronAPI', api)

// 类型声明（供 TypeScript 使用）
export type ElectronAPI = typeof api
