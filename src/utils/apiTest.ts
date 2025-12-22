// API 测试工具
// 用于测试网易官方API是否可用

/**
 * 在浏览器控制台手动测试 API
 *
 * 使用方法：
 * 1. 打开浏览器开发者工具
 * 2. 在控制台运行以下代码：
 *
 * 测试气血计算：
 * ```javascript
 * window.mnjdhps = (data) => { console.log('气血值:', data) }
 * const script = document.createElement('script')
 * script.src = 'https://calculator.webapp.163.com/xyq_mnjd_hp/mnjdhps?zz=4000&hp0=237&czl=1200&lv=69'
 * document.body.appendChild(script)
 * ```
 *
 * 如果看到输出 "气血值: xxxx"，说明API可用
 * 如果没有任何输出或报错，说明API不可用或已变更
 */

export function testAPI() {
  console.log(`
==============================================
网易梦幻西游 API 测试
==============================================

请在控制台运行以下代码测试 API：

// 测试气血计算 API
window.mnjdhps = (data) => { console.log('✅ 气血值:', data); }
const script1 = document.createElement('script')
script1.src = 'https://calculator.webapp.163.com/xyq_mnjd_hp/mnjdhps?zz=4000&hp0=237&czl=1200&lv=69'
document.body.appendChild(script1)

// 等待几秒后测试魔法计算 API
setTimeout(() => {
  window.mnjdmps = (data) => { console.log('✅ 魔法值:', data); }
  const script2 = document.createElement('script')
  script2.src = 'https://calculator.webapp.163.com/xyq_mnjd_mp/mnjdmps?zz=2400&mp0=237&czl=1200&lv=69'
  document.body.appendChild(script2)
}, 2000)

==============================================
如果看到 "✅ 气血值: xxxx" 和 "✅ 魔法值: xxxx"
说明 API 可用！

如果没有任何输出，可能的原因：
1. API 地址已变更
2. 网络连接问题
3. CORS 或安全策略限制
==============================================
  `)
}

// 自动导出到 window 对象，方便在控制台调用
if (typeof window !== 'undefined') {
  ;(window as any).testMHXYAPI = testAPI
}
