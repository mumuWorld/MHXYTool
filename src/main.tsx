import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// 开发环境：导入测试工具
if (import.meta.env.DEV) {
  import('./utils/apiTest').then(() => {
    console.log('💡 API测试工具已加载！在控制台运行 testMHXYAPI() 查看使用说明')
  })
  import('./utils/formulaTest').then(() => {
    console.log('📊 公式测试工具已加载！在控制台运行 testFormula({...}) 对比本地和API结果')
  })
}

// React应用入口文件
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
