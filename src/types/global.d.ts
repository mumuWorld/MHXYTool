// 全局类型声明文件
// 声明 Electron API 的类型

import type { ElectronAPI } from '../../electron/preload'

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}

export {}
