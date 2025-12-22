// 网易梦幻西游计算器 API 服务
// 使用 JSONP 方式调用官方API

// 请求队列，用于处理并发请求
interface RequestQueueItem<T> {
  resolve: (value: T) => void
  reject: (reason?: any) => void
  timeoutId: NodeJS.Timeout
}

const requestQueues: Map<string, RequestQueueItem<any>[]> = new Map()

/**
 * JSONP 请求封装
 * @param url API地址
 * @param callbackName 固定的回调函数名（网易API使用固定名称）
 * @returns Promise
 */
function jsonp<T>(url: string, callbackName: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timestamp = Date.now()
    const requestId = Math.random().toString(36).substring(7)
    const uniqueKey = `${callbackName}_${timestamp}_${requestId}`

    // 创建script标签
    const script = document.createElement('script')
    script.id = uniqueKey

    // 设置超时（20秒）
    const timeoutId = setTimeout(() => {
      console.error('JSONP request timeout:', url)
      cleanup()
      reject(new Error(`JSONP request timeout: ${url}`))
    }, 20000)

    // 添加到请求队列
    if (!requestQueues.has(callbackName)) {
      requestQueues.set(callbackName, [])
    }
    const queue = requestQueues.get(callbackName)!
    queue.push({ resolve, reject, timeoutId })

    let isCompleted = false

    // 清理函数
    const cleanup = () => {
      if (isCompleted) return
      isCompleted = true

      if (script.parentNode) {
        document.body.removeChild(script)
      }
    }

    // 首次设置回调函数
    if (queue.length === 1) {
      ;(window as any)[callbackName] = (data: T) => {
        console.log('JSONP response received for', callbackName, ':', data)

        // 处理队列中的第一个请求
        const currentQueue = requestQueues.get(callbackName) || []
        if (currentQueue.length > 0) {
          const item = currentQueue.shift()!
          clearTimeout(item.timeoutId)
          item.resolve(data)
        }

        // 如果队列为空，清理回调函数
        if (currentQueue.length === 0) {
          delete (window as any)[callbackName]
          requestQueues.delete(callbackName)
        }
      }
    }

    // 设置错误处理
    script.onerror = (error) => {
      console.error('JSONP script load error:', error, url)
      clearTimeout(timeoutId)
      cleanup()

      // 从队列中移除
      const currentQueue = requestQueues.get(callbackName) || []
      const index = currentQueue.findIndex(item => item.timeoutId === timeoutId)
      if (index !== -1) {
        currentQueue.splice(index, 1)
      }

      reject(new Error(`JSONP request failed: ${url}`))
    }

    // 直接使用URL，不添加callback参数（网易API不需要）
    script.src = url
    console.log('JSONP request:', url)

    // 添加到页面
    document.body.appendChild(script)
  })
}

// API基础地址
const API_BASE = 'https://calculator.webapp.163.com'

/**
 * 计算气血值
 */
export async function calculateHP(
  quality: number,
  points: number,
  growth: number,
  level: number
): Promise<number> {
  const url = `${API_BASE}/xyq_mnjd_hp/mnjdhps?zz=${quality}&hp0=${points}&czl=${Math.floor(growth * 1000)}&lv=${level}`
  const result = await jsonp<number>(url, 'mnjdhps')
  return result
}

/**
 * 计算魔法值
 */
export async function calculateMP(
  quality: number,
  points: number,
  growth: number,
  level: number
): Promise<number> {
  const url = `${API_BASE}/xyq_mnjd_mp/mnjdmps?zz=${quality}&mp0=${points}&czl=${Math.floor(growth * 1000)}&lv=${level}`
  const result = await jsonp<number>(url, 'mnjdmps')
  return result
}

/**
 * 计算攻击力
 */
export async function calculateATK(
  quality: number,
  points: number,
  growth: number,
  level: number
): Promise<number> {
  const url = `${API_BASE}/xyq_mnjd_gj/mnjdgjs?zz=${quality}&gj0=${points}&czl=${Math.floor(growth * 1000)}&lv=${level}`
  const result = await jsonp<number>(url, 'mnjdgjs')
  return result
}

/**
 * 计算防御力
 */
export async function calculateDEF(
  quality: number,
  points: number,
  growth: number,
  level: number
): Promise<number> {
  const url = `${API_BASE}/xyq_mnjd_fy/mnjdfys?zz=${quality}&fy0=${points}&czl=${Math.floor(growth * 1000)}&lv=${level}`
  const result = await jsonp<number>(url, 'mnjdfys')
  return result
}

/**
 * 计算速度值
 */
export async function calculateSPD(
  quality: number,
  points: number
): Promise<number> {
  const url = `${API_BASE}/xyq_mnjd_sd/mnjdsds?zz=${quality}&sd0=${points}`
  const result = await jsonp<number>(url, 'mnjdsds')
  return result
}

/**
 * 计算灵力值
 */
export async function calculateSpiritualPower(
  hpPoints: number,
  mpPoints: number,
  defPoints: number,
  atkPoints: number,
  mpQuality: number,
  level: number
): Promise<number> {
  const url = `${API_BASE}/xyq_mnjd_ll/mnjdlls?hp0=${hpPoints}&mp0=${mpPoints}&fy0=${defPoints}&gj0=${atkPoints}&hpzz=${mpQuality}&lv=${level}`
  const result = await jsonp<number>(url, 'mnjdlls')
  return result
}

/**
 * 计算召唤兽升级所需经验
 */
export async function calculateExpNeeded(
  currentLevel: number,
  targetLevel: number
): Promise<number> {
  let totalExp = 0
  for (let lv = currentLevel; lv < targetLevel; lv++) {
    const url = `${API_BASE}/xyq_zhsexpexp/exps?lv=${lv}`
    const exp = await jsonp<number>(url, 'exps')
    totalExp += exp
  }
  return totalExp
}

/**
 * 计算灵敏命中率
 */
export async function calculateAgilityHitRate(
  mySpeed: number,
  opponentSpeed: number
): Promise<number> {
  const url = `${API_BASE}/xyq_lmodd/lmodds?mspeed=${mySpeed}&yspeed=${opponentSpeed}`
  const result = await jsonp<number>(url, 'lmodds')
  return result
}

/**
 * 计算修炼经验
 */
export async function calculateTrainingExp(
  level: number
): Promise<number> {
  const url = `${API_BASE}/xyq_zhsxl/zhsxlexp?lv=${level}`
  const result = await jsonp<number>(url, 'zhsxlexp')
  return result
}
