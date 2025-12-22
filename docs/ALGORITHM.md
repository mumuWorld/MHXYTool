# 梦幻西游工具箱 - 算法与API文档

本文档详细说明了各个计算器的算法公式和API调用方式。

## 目录

- [1. 召唤兽模拟加点器](#1-召唤兽模拟加点器)
  - [1.1 潜能点计算](#11-潜能点计算)
  - [1.2 属性点分配](#12-属性点分配)
  - [1.3 最终属性计算](#13-最终属性计算)
- [2. 经验计算器](#2-经验计算器)
- [3. 灵敏计算器](#3-灵敏计算器)
- [4. 修炼计算器](#4-修炼计算器)
- [5. API接口文档](#5-api接口文档)

---

## 1. 召唤兽模拟加点器

### 1.1 潜能点计算

召唤兽每升一级获得固定的潜能点，用于分配到五项属性（体质、魔力、力量、耐力、敏捷）。

#### 公式

```
可用潜能点 = 50 + 5 × 当前等级
```

#### 示例

| 等级 | 可用潜能点 |
|-----|----------|
| 0   | 50       |
| 69  | 395      |
| 155 | 825      |
| 180 | 950      |

#### 代码实现

```typescript
const calculateAvailablePoints = (level: number): number => {
  return 50 + 5 * level
}
```

---

### 1.2 属性点分配

属性点分为两种分配方式：**手动分配** 和 **快速加点**。

#### 1.2.1 基础属性点

每个属性的基础点数计算公式：

```
基础点数 = 等级 + 10
```

这是召唤兽在没有任何潜能点分配时的默认值。

#### 1.2.2 手动分配

玩家可以手动输入要分配到每个属性的潜能点数（0-999）。

```
手动分配点数 = 用户输入值（0-999）
```

#### 1.2.3 快速加点

快速加点允许玩家设置"每级自动加点比例"，系统会根据总潜能点自动分配。

**规则：**
- 每项可设置 0-5 的比例（步长0.5）
- 五项总和必须 ≤ 5
- 系统按比例分配总潜能点

**公式：**

```
某属性的快速加点数 = floor((该属性比例 / 5) × 总潜能点)
```

**示例：**

假设等级69，总潜能点395，设置为"2体2力1耐"：
- 体质快速加点：floor((2/5) × 395) = floor(158) = 158
- 力量快速加点：floor((2/5) × 395) = floor(158) = 158
- 耐力快速加点：floor((1/5) × 395) = floor(79) = 79
- 魔力、敏捷：0

#### 1.2.4 总属性点

```
某属性的总点数 = 基础点数 + 手动分配点数 + 快速加点数
                = (等级 + 10) + 手动输入 + floor((快速比例/5) × 总潜能点)
```

#### 代码实现

```typescript
const calculatePoints = (
  level: number,
  manualPoints: number,
  quickPointsPerLevel: number
): number => {
  const totalPotential = calculateAvailablePoints(level)
  const quickPoints = Math.floor((quickPointsPerLevel / 5) * totalPotential)
  return level + 10 + manualPoints + quickPoints
}
```

---

### 1.3 最终属性计算

最终属性值由**资质**、**成长率**、**等级**和**分配的属性点**共同决定。

⚠️ **注意：** 具体的计算公式由网易官方API提供，本地无法完全还原，必须调用API获取准确结果。

#### 1.3.1 API调用方式

所有属性计算都使用 **JSONP** 方式调用网易官方API。

##### 气血值计算

```
API: https://calculator.webapp.163.com/xyq_mnjd_hp/mnjdhps
参数:
  - zz: 气血资质
  - hp0: 气血点数
  - czl: 成长率 × 1000（整数）
  - lv: 等级
返回: number (气血值)
```

##### 魔法值计算

```
API: https://calculator.webapp.163.com/xyq_mnjd_mp/mnjdmps
参数:
  - zz: 魔法资质
  - mp0: 魔法点数
  - czl: 成长率 × 1000（整数）
  - lv: 等级
返回: number (魔法值)
```

##### 攻击力计算

```
API: https://calculator.webapp.163.com/xyq_mnjd_gj/mnjdgjs
参数:
  - zz: 攻击资质
  - gj0: 攻击点数
  - czl: 成长率 × 1000（整数）
  - lv: 等级
返回: number (攻击力)
```

##### 防御力计算

```
API: https://calculator.webapp.163.com/xyq_mnjd_fy/mnjdfys
参数:
  - zz: 防御资质
  - fy0: 防御点数
  - czl: 成长率 × 1000（整数）
  - lv: 等级
返回: number (防御力)
```

##### 速度值计算

```
API: https://calculator.webapp.163.com/xyq_mnjd_sd/mnjdsds
参数:
  - zz: 速度资质
  - sd0: 速度点数
返回: number (速度值)
```

##### 灵力值计算

```
API: https://calculator.webapp.163.com/xyq_mnjd_ll/mnjdlls
参数:
  - hp0: 气血点数
  - mp0: 魔法点数
  - fy0: 防御点数
  - gj0: 攻击点数
  - hpzz: 魔法资质
  - lv: 等级
返回: number (灵力值)
```

#### 1.3.2 调用示例

```typescript
// 假设等级69，成长1.2，气血资质4000，气血点数237
const hp = await calculateHP(4000, 237, 1.2, 69)
// 返回示例：2847

// 完整URL示例：
// https://calculator.webapp.163.com/xyq_mnjd_hp/mnjdhps?zz=4000&hp0=237&czl=1200&lv=69&callback=mnjdhps
```

---

## 2. 经验计算器

计算召唤兽从当前等级升到目标等级所需的总经验值。

### 2.1 算法

```
总经验 = Σ(每一级所需经验)
```

由于每一级的经验值不是线性增长，需要逐级累加。

### 2.2 API接口

```
API: https://calculator.webapp.163.com/xyq_zhsexpexp/exps
参数:
  - lv: 等级
返回: number (该等级升到下一级所需经验)
```

### 2.3 调用示例

```typescript
// 计算从69级升到70级所需经验
const expFor69to70 = await jsonp('https://calculator.webapp.163.com/xyq_zhsexpexp/exps?lv=69', 'exps')

// 计算从69级升到155级的总经验
let totalExp = 0
for (let lv = 69; lv < 155; lv++) {
  const exp = await jsonp(`https://calculator.webapp.163.com/xyq_zhsexpexp/exps?lv=${lv}`, 'exps')
  totalExp += exp
}
```

---

## 3. 灵敏计算器

计算在PK或战斗中，基于双方速度值的命中率（先手概率）。

### 3.1 算法

速度较快的一方有更高的命中率（先手率），但不是100%。具体公式由官方API提供。

### 3.2 API接口

```
API: https://calculator.webapp.163.com/xyq_lmodd/lmodds
参数:
  - mspeed: 己方速度
  - yspeed: 对方速度
返回: number (命中概率，百分比)
```

### 3.3 调用示例

```typescript
// 己方速度1200，对方速度1000
const hitRate = await calculateAgilityHitRate(1200, 1000)
// 返回示例：95（表示95%的命中率）
```

---

## 4. 修炼计算器

计算召唤兽修炼从当前等级升到目标等级所需的经验值。

### 4.1 算法

```
还需经验 = Σ(每一级修炼所需经验) - 当前已有经验
```

### 4.2 API接口

```
API: https://calculator.webapp.163.com/xyq_zhsxl/zhsxlexp
参数:
  - lv: 修炼等级
返回: number (该等级修炼所需经验)
```

### 4.3 修炼等级范围

- 最低：0级
- 最高：25级

### 4.4 调用示例

```typescript
// 查询修炼10级所需经验
const exp = await calculateTrainingExp(10)

// 计算从5级0经验升到10级所需的总经验
let totalExp = 0
for (let lv = 5; lv < 10; lv++) {
  const exp = await calculateTrainingExp(lv)
  totalExp += exp
}
```

---

## 5. API接口文档

### 5.1 JSONP封装

由于浏览器的同源策略限制，直接使用XHR或fetch会遇到跨域问题。本项目使用**JSONP**方式调用API。

#### JSONP原理

1. 动态创建 `<script>` 标签
2. 将API地址设置为script的src
3. API返回JavaScript代码，调用预定义的回调函数
4. 回调函数接收数据，触发Promise的resolve

#### 代码实现

```typescript
function jsonp<T>(url: string, callbackName: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const uniqueCallback = `${callbackName}_${Date.now()}_${Math.random().toString(36).substring(7)}`
    const script = document.createElement('script')

    (window as any)[uniqueCallback] = (data: T) => {
      resolve(data)
      delete (window as any)[uniqueCallback]
      document.body.removeChild(script)
    }

    script.onerror = () => {
      reject(new Error(`JSONP request failed: ${url}`))
      delete (window as any)[uniqueCallback]
      document.body.removeChild(script)
    }

    setTimeout(() => {
      if ((window as any)[uniqueCallback]) {
        reject(new Error('JSONP request timeout'))
        delete (window as any)[uniqueCallback]
        if (script.parentNode) {
          document.body.removeChild(script)
        }
      }
    }, 10000)

    const separator = url.includes('?') ? '&' : '?'
    script.src = `${url}${separator}callback=${uniqueCallback}`
    document.body.appendChild(script)
  })
}
```

### 5.2 API基础地址

```
https://calculator.webapp.163.com
```

### 5.3 完整API列表

| 功能 | 路径 | 回调函数名 | 参数 | 返回值 |
|-----|------|-----------|------|--------|
| 气血计算 | /xyq_mnjd_hp/mnjdhps | mnjdhps | zz, hp0, czl, lv | number |
| 魔法计算 | /xyq_mnjd_mp/mnjdmps | mnjdmps | zz, mp0, czl, lv | number |
| 攻击计算 | /xyq_mnjd_gj/mnjdgjs | mnjdgjs | zz, gj0, czl, lv | number |
| 防御计算 | /xyq_mnjd_fy/mnjdfys | mnjdfys | zz, fy0, czl, lv | number |
| 速度计算 | /xyq_mnjd_sd/mnjdsds | mnjdsds | zz, sd0 | number |
| 灵力计算 | /xyq_mnjd_ll/mnjdlls | mnjdlls | hp0, mp0, fy0, gj0, hpzz, lv | number |
| 经验查询 | /xyq_zhsexpexp/exps | exps | lv | number |
| 灵敏命中 | /xyq_lmodd/lmodds | lmodds | mspeed, yspeed | number |
| 修炼经验 | /xyq_zhsxl/zhsxlexp | zhsxlexp | lv | number |

### 5.4 参数说明

| 参数名 | 含义 | 数据类型 | 取值范围 |
|-------|------|---------|---------|
| zz | 资质 | 整数 | 0-99999 |
| hp0 | 气血点数 | 整数 | 0-999+ |
| mp0 | 魔法点数 | 整数 | 0-999+ |
| gj0 | 攻击点数 | 整数 | 0-999+ |
| fy0 | 防御点数 | 整数 | 0-999+ |
| sd0 | 速度点数 | 整数 | 0-999+ |
| czl | 成长率×1000 | 整数 | 500-2000 |
| lv | 等级 | 整数 | 0-180 |
| mspeed | 己方速度 | 整数 | 1+ |
| yspeed | 对方速度 | 整数 | 1+ |
| hpzz | 魔法资质（用于灵力计算） | 整数 | 0-99999 |

### 5.5 错误处理

- **网络错误**: 10秒超时自动reject
- **API错误**: 服务器返回错误时触发script.onerror
- **数据验证**: 前端先验证输入参数范围

### 5.6 注意事项

1. **必须联网**: 所有计算都依赖官方API，离线无法使用
2. **并发调用**: 可以使用 `Promise.all()` 同时调用多个API提高效率
3. **成长率处理**: API要求成长率×1000后传入（如1.2传入1200）
4. **回调函数唯一性**: 使用时间戳和随机数确保回调函数名不冲突

---

## 6. 未来优化方向

### 6.1 离线计算

通过大量API调用收集数据，逆向推导计算公式，实现离线计算功能。

**可能的实现方案：**
1. 使用机器学习拟合公式
2. 分析多组数据找出数学规律
3. 构建本地计算引擎

### 6.2 数据缓存

缓存常用的查询结果，减少API调用次数：
- 使用 IndexedDB 存储历史查询
- 实现智能缓存策略（LRU）
- 离线时使用缓存数据

### 6.3 批量计算

支持批量导入召唤兽数据，批量计算并导出结果。

---

## 7. 参考资料

- 网易梦幻西游官网：https://xyq.163.com/
- 原网页工具：https://xyq.163.com/tools/zhs.html
- API域名：calculator.webapp.163.com

---

**文档版本**: 1.0
**最后更新**: 2025-12-19
**维护者**: MHXYTool Team
