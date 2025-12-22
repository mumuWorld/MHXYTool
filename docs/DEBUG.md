# 调试指南 - API 连接问题

如果遇到 "JSONP request timeout" 错误，请按照以下步骤排查：

## 步骤 1: 刷新页面

代码已经修复，请先 **刷新浏览器页面**（F5 或 Cmd+R）让新代码生效。

## 步骤 2: 检查控制台日志

打开浏览器开发者工具（F12），查看 Console 标签页，应该看到：

```
💡 API测试工具已加载！在控制台运行 testMHXYAPI() 查看使用说明
JSONP request: https://calculator.webapp.163.com/...
```

## 步骤 3: 手动测试 API

在控制台运行：

```javascript
testMHXYAPI()
```

然后按照提示运行测试代码，看看是否能收到 API 响应。

### 成功的输出示例：

```
✅ 气血值: 2847
✅ 魔法值: 1523
```

### 失败的情况：

如果没有任何输出，可能是以下原因：

1. **网络问题** - 无法访问网易服务器
2. **API 已变更** - 网易可能更改了 API 地址或格式
3. **CORS 限制** - 浏览器安全策略阻止了请求

## 步骤 4: 查看网络请求

在开发者工具中切换到 **Network（网络）** 标签页：

1. 点击"开始计算"按钮
2. 查看是否有发往 `calculator.webapp.163.com` 的请求
3. 点击请求，查看响应内容

### 正常的响应：

应该看到类似这样的 JavaScript 代码：

```javascript
mnjdhps(2847)
```

### 异常情况：

- **404 Not Found** - API 地址已变更
- **CORS error** - 跨域限制
- **Timeout** - 网络连接问题
- **Empty response** - 服务器无响应

## 步骤 5: 使用浏览器直接访问 API

在浏览器地址栏输入（测试气血计算）：

```
https://calculator.webapp.163.com/xyq_mnjd_hp/mnjdhps?zz=4000&hp0=237&czl=1200&lv=69
```

### 预期结果：

浏览器应该显示或下载一个包含以下内容的文件：

```javascript
mnjdhps(2847)
```

### 如果看到其他内容：

- **空白页** - API 可能已失效
- **404 页面** - API 地址已变更
- **JSON 数据** - API 格式可能已改为 REST API

## 解决方案

### 方案 1: API 仍然可用（推荐）

如果上述测试显示 API 可用，但应用中仍然报错，请：

1. 完全清除浏览器缓存
2. 重启开发服务器（Ctrl+C 停止，然后 `npm run dev`）
3. 使用无痕模式打开应用测试

### 方案 2: API 格式已变更

如果 API 返回的是 JSON 而不是 JSONP，需要修改代码：

1. 将 `src/services/api.ts` 中的 `jsonp()` 函数改为使用 `fetch()`
2. 可能需要配置代理来解决 CORS 问题

### 方案 3: API 已完全失效

如果 API 完全无法访问，有以下选择：

1. **寻找替代 API** - 查找是否有其他可用的梦幻西游计算 API
2. **逆向推导公式** - 通过测试数据推导计算公式，实现本地计算
3. **联系网易官方** - 询问新的 API 地址

## 临时解决方案：使用模拟数据

如果急需测试 UI，可以临时使用模拟数据。修改 `src/services/api.ts`：

```typescript
// 临时：使用模拟数据
export async function calculateHP(
  quality: number,
  points: number,
  growth: number,
  level: number
): Promise<number> {
  // 简化的模拟公式（不准确，仅用于测试）
  return Math.floor(quality * growth * 0.7 + points * 10 + level * 5)
}
```

## 获取帮助

如果以上方法都无法解决问题，请：

1. 在控制台截图（包含所有错误信息）
2. 在 Network 标签页截图（显示请求详情）
3. 记录测试 API 的结果
4. 提交 Issue 到项目仓库

---

**最后更新**: 2025-12-19
