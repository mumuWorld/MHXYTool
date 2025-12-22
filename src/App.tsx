import { useState } from 'react'
import { Layout, Menu, theme } from 'antd'
import type { MenuProps } from 'antd'
import {
  CalculatorOutlined,
  HomeOutlined,
  SettingOutlined,
} from '@ant-design/icons'
import './App.css'
import SummonCalculatorV2 from './components/SummonCalculatorV2'

const { Header, Content, Sider } = Layout

// 菜单项定义
type MenuItem = Required<MenuProps>['items'][number]

const items: MenuItem[] = [
  {
    key: 'home',
    icon: <HomeOutlined />,
    label: '首页',
  },
  {
    key: 'calculators',
    icon: <CalculatorOutlined />,
    label: '计算器工具',
    children: [
      { key: 'summon-calculator', label: '召唤兽成长计算器' },
      { key: 'exp-calculator', label: '经验计算器' },
      { key: 'agility-calculator', label: '灵敏计算器' },
      { key: 'training-calculator', label: '修炼计算器' },
    ],
  },
  {
    key: 'settings',
    icon: <SettingOutlined />,
    label: '设置',
  },
]

function App() {
  const [selectedKey, setSelectedKey] = useState('home')
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken()

  // 菜单点击处理
  const handleMenuClick: MenuProps['onClick'] = (e) => {
    setSelectedKey(e.key)
  }

  // 根据选中的菜单项渲染不同的内容
  const renderContent = () => {
    switch (selectedKey) {
      case 'home':
        return (
          <div className="welcome-container">
            <h1>欢迎使用梦幻西游工具箱</h1>
            <p>这是一个基于 React + Electron 开发的游戏辅助工具集</p>
            <div className="feature-list">
              <h2>当前功能：</h2>
              <ul>
                <li>📊 召唤兽成长计算器</li>
                <li>📈 经验计算器</li>
                <li>⚡ 灵敏计算器</li>
                <li>🎯 修炼计算器</li>
              </ul>
            </div>
          </div>
        )
      case 'summon-calculator':
        return <SummonCalculatorV2 />
      case 'exp-calculator':
        return (
          <div className="tool-container">
            <h2>经验计算器</h2>
            <p>功能开发中...</p>
          </div>
        )
      case 'agility-calculator':
        return (
          <div className="tool-container">
            <h2>灵敏计算器</h2>
            <p>功能开发中...</p>
          </div>
        )
      case 'training-calculator':
        return (
          <div className="tool-container">
            <h2>修炼计算器</h2>
            <p>功能开发中...</p>
          </div>
        )
      case 'settings':
        return (
          <div className="tool-container">
            <h2>设置</h2>
            <p>功能开发中...</p>
          </div>
        )
      default:
        return <div>请选择一个功能</div>
    }
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center' }}>
        <div className="app-logo">梦幻西游工具箱</div>
      </Header>
      <Layout>
        <Sider
          width={250}
          style={{ background: colorBgContainer }}
          breakpoint="lg"
          collapsedWidth="80"
        >
          <Menu
            mode="inline"
            selectedKeys={[selectedKey]}
            defaultOpenKeys={['calculators']}
            style={{ height: '100%', borderRight: 0 }}
            items={items}
            onClick={handleMenuClick}
          />
        </Sider>
        <Layout style={{ padding: '24px' }}>
          <Content
            style={{
              padding: 24,
              margin: 0,
              minHeight: 280,
              background: colorBgContainer,
              borderRadius: borderRadiusLG,
            }}
          >
            {renderContent()}
          </Content>
        </Layout>
      </Layout>
    </Layout>
  )
}

export default App
