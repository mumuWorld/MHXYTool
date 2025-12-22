# 梦幻西游工具箱 (MHXYTool)

基于 **React + Electron + TypeScript + Ant Design** 开发的梦幻西游游戏辅助工具集。

## 📋 项目简介

这是一个面向《梦幻西游》玩家的桌面工具箱，集成了多种常用的游戏计算工具，帮助玩家更好地规划角色和召唤兽的培养方案。

### 主要功能

- ✅ **召唤兽模拟加点器** - 计算召唤兽最终属性值
  - 支持双模式计算（网络API / 离线模拟）
  - 实时属性计算与点数分配
  - **成长vs资质影响对比图表** - 可视化展示影响差异
- 🔜 **经验计算器** - 计算升级所需经验值
- 🔜 **灵敏计算器** - 计算速度命中概率
- 🔜 **修炼计算器** - 计算修炼升级所需经验

## 🏗️ 项目结构

```
MHXYTool/
├── electron/                 # Electron 主进程代码
│   ├── main.ts              # Electron 主进程入口（窗口管理、生命周期）
│   └── preload.ts           # 预加载脚本（安全地暴露API给渲染进程）
├── src/                      # React 应用源码
│   ├── components/          # React 组件
│   │   ├── SummonCalculatorV2.tsx    # 召唤兽计算器组件（主要）
│   │   ├── SummonCalculatorV2.css    # 召唤兽计算器样式
│   │   └── AttackComparisonChart.tsx # 攻击力影响对比图表组件
│   ├── services/            # 服务层（API调用等）
│   │   ├── api.ts           # 网易官方API封装（JSONP方式）
│   │   └── localCalculator.ts        # 本地计算公式（离线模式）
│   ├── types/               # TypeScript 类型定义
│   │   ├── global.d.ts      # 全局类型声明
│   │   └── summon.ts        # 召唤兽相关类型
│   ├── utils/               # 工具函数
│   ├── App.tsx              # 应用主组件
│   ├── App.css              # 应用主样式
│   ├── main.tsx             # React 入口文件
│   └── index.css            # 全局样式
├── public/                   # 静态资源目录（图片、字体等）
├── resource/                 # 参考资源（原网页，不参与构建）
├── docs/                     # 文档目录
│   └── ALGORITHM.md         # 算法和API文档
├── index.html               # HTML 入口文件
├── package.json             # 项目配置和依赖
├── tsconfig.json            # TypeScript 配置
├── vite.config.ts           # Vite 构建配置
├── .gitignore               # Git 忽略文件配置
└── README.md                # 项目说明文档（本文件）
```

## 📚 技术架构详解

### 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| **React** | 19.2+ | UI框架，构建用户界面 |
| **Electron** | 39.2+ | 桌面应用框架，将Web应用打包成桌面应用 |
| **TypeScript** | 5.9+ | 提供类型安全和更好的开发体验 |
| **Ant Design** | 6.1+ | UI组件库，提供丰富的组件 |
| **ECharts** | 5.6+ | 数据可视化图表库，用于属性影响对比分析 |
| **Vite** | 7.3+ | 构建工具，快速的开发服务器和打包 |

### 目录说明

#### 1. `electron/` - Electron 主进程

- **main.ts**: Electron 应用的主进程入口
  - 负责创建应用窗口
  - 管理应用生命周期（启动、退出等）
  - 处理系统级事件

- **preload.ts**: 预加载脚本
  - 在渲染进程加载前执行
  - 安全地向渲染进程暴露有限的API
  - 通过 `contextBridge` 实现进程间通信

#### 2. `src/` - React 应用源码

##### `components/` - 组件目录
存放所有可复用的 React 组件：
- **SummonCalculator**: 召唤兽计算器组件
  - 接收用户输入（等级、资质、加点方案）
  - 调用API服务计算属性值
  - 展示计算结果

##### `services/` - 服务层
封装业务逻辑和API调用：
- **api.ts**: 网易官方API封装
  - 使用JSONP方式调用官方API（避免跨域问题）
  - 提供Promise接口，便于async/await使用
  - 包含所有计算器相关的API方法

##### `types/` - 类型定义
TypeScript 类型声明文件：
- **global.d.ts**: 全局类型声明（如 window.electronAPI）
- **summon.ts**: 召唤兽相关的数据类型定义

##### `utils/` - 工具函数
存放可复用的工具函数（目前为空，后续可添加）

#### 3. 配置文件

- **tsconfig.json**: TypeScript 编译配置
  - 设置编译目标为 ES2020
  - 启用严格模式
  - 配置路径别名 `@/` 指向 `src/`

- **vite.config.ts**: Vite 构建配置
  - 配置 React 插件
  - 配置 Electron 插件
  - 设置路径别名

- **package.json**: 项目配置
  - 依赖管理
  - 脚本命令定义

## 🚀 快速开始

### 环境要求

- Node.js >= 16
- npm >= 8

### 安装依赖

```bash
npm install
```

### 开发模式

启动开发服务器（Vite + Electron）：

```bash
npm run dev
```

这将：
1. 启动 Vite 开发服务器（React应用）
2. 自动启动 Electron 窗口
3. 支持热重载（修改代码后自动刷新）

### 构建生产版本

```bash
npm run build
```

这将：
1. 编译 TypeScript 代码
2. 打包 React 应用
3. 使用 electron-builder 打包成可执行文件

## 📖 开发指南

### 添加新功能

1. **创建新组件**
   - 在 `src/components/` 创建新的组件文件
   - 命名规范：大驼峰（如 `ExpCalculator.tsx`）

2. **定义类型**
   - 在 `src/types/` 添加相关类型定义
   - 导出接口供组件使用

3. **添加API服务**
   - 在 `src/services/api.ts` 添加新的API方法
   - 使用JSONP封装官方API调用

4. **注册到主应用**
   - 在 `src/App.tsx` 的菜单中添加新项
   - 在 `renderContent()` 中添加路由逻辑

### 代码规范

- 使用 TypeScript 进行类型约束
- 组件使用函数式组件 + Hooks
- 遵循 Ant Design 的设计规范
- 使用 async/await 处理异步操作

### 文件命名规范

- 组件文件：大驼峰，如 `SummonCalculator.tsx`
- 工具函数：小驼峰，如 `formatNumber.ts`
- 类型文件：小驼峰，如 `summon.ts`
- 样式文件：与组件同名，如 `SummonCalculator.css`

## 🔧 核心概念

### Electron 架构

Electron 应用分为两个进程：

1. **主进程 (Main Process)**
   - 运行在 Node.js 环境
   - 管理窗口和系统资源
   - 代码位于 `electron/main.ts`

2. **渲染进程 (Renderer Process)**
   - 运行 React 应用
   - 类似于浏览器环境
   - 代码位于 `src/` 目录

3. **进程间通信**
   - 通过 `preload.ts` 安全地暴露API
   - 使用 `contextBridge` 和 `ipcRenderer`

### 计算方式

本项目支持 **双模式计算**，用户可自由切换：

#### 🌐 网络计算（默认）
- **准确度**：100%（使用网易官方API）
- **优点**：数值完全准确，与官网一致
- **缺点**：需要联网，可能受网络影响
- **实现**：`src/services/api.ts`

#### 💻 离线模拟
- **准确度**：98-99%（逆向推导公式）
- **优点**：完全离线可用，响应速度快
- **缺点**：可能有1-2点误差
- **实现**：`src/services/localCalculator.ts`

**切换方式**：在计算器界面，点击"网络/离线"开关即可切换模式

## 📝 待办事项

- [x] ~~支持离线计算（逆向推导公式）~~ ✅ 已完成
- [ ] 完善经验计算器功能
- [ ] 实现灵敏计算器
- [ ] 实现修炼计算器
- [ ] 优化UI样式（还原官网梦幻西游风格）
- [ ] 添加更多工具功能
- [ ] 优化计算公式精度（特别是灵力计算）

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可

ISC

## 🔗 相关链接

- [梦幻西游官网](https://xyq.163.com/)
- [Electron 文档](https://www.electronjs.org/)
- [React 文档](https://react.dev/)
- [Ant Design 文档](https://ant.design/)
- [Vite 文档](https://vitejs.dev/)