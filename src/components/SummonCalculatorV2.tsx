import { useState, useRef } from 'react'
import { Button, InputNumber, Select, message, Switch, Space } from 'antd'
import * as localCalc from '../services/localCalculator'
import * as api from '../services/api'
import AttackComparisonChart from './AttackComparisonChart'
import './SummonCalculatorV2.css'

interface Attributes {
  level: number
  growth: number
  hpQuality: number
  mpQuality: number
  atkQuality: number
  defQuality: number
  spdQuality: number
}

interface Points {
  hp: number
  mp: number
  atk: number
  def: number
  spd: number
  potential: number // 剩余潜能点
}

interface Results {
  hp: number
  mp: number
  atk: number
  def: number
  spd: number
  spiritualPower: number
}

const SummonCalculatorV2 = () => {
  // 基础属性
  const [attributes, setAttributes] = useState<Attributes>({
    level: 180,
    growth: 1.276,
    hpQuality: 1550,
    mpQuality: 1550,
    atkQuality: 1550,
    defQuality: 1550,
    spdQuality: 1550,
  })

  // 是否已确定基础信息
  const [isConfirmed, setIsConfirmed] = useState(false)

  // 点数分配
  const [points, setPoints] = useState<Points>({
    hp: 0,
    mp: 0,
    atk: 0,
    def: 0,
    spd: 0,
    potential: 0,
  })

  // 基础点数（确定后固定）
  const [basePoints, setBasePoints] = useState({
    hp: 0,
    mp: 0,
    atk: 0,
    def: 0,
    spd: 0,
  })

  // 快速加点方案
  const [quickPoints, setQuickPoints] = useState({
    hp: 0,
    mp: 0,
    atk: 0,
    def: 0,
    spd: 0,
  })

  // 计算结果
  const [results, setResults] = useState<Results | null>(null)

  // 计算方式：true=API（网络）, false=本地模拟
  const [useAPI, setUseAPI] = useState(true) // 默认使用API

  // 长按定时器
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  // 确定基础信息
  const handleConfirm = () => {
    if (attributes.level <= 0 || attributes.level > 180) {
      message.error('召唤兽等级范围：1-180')
      return
    }
    if (attributes.growth < 0.5 || attributes.growth > 2.0) {
      message.error('召唤兽成长率范围：0.5-2.0')
      return
    }

    if (!isConfirmed) {
      // 确定 - 锁定并初始化
      const totalPotential = 50 + 5 * attributes.level
      const base = attributes.level + 10

      setBasePoints({
        hp: base,
        mp: base,
        atk: base,
        def: base,
        spd: base,
      })

      setPoints({
        hp: base,
        mp: base,
        atk: base,
        def: base,
        spd: base,
        potential: totalPotential,
      })

      setIsConfirmed(true)
      message.success('已锁定基础信息，可以开始分配点数')
    } else {
      // 取消确定 - 重置
      setIsConfirmed(false)
      setPoints({
        hp: 0,
        mp: 0,
        atk: 0,
        def: 0,
        spd: 0,
        potential: 0,
      })
      setResults(null)
      message.info('已解锁，可以重新设置基础信息')
    }
  }

  // 加点
  const handleAdd = (attr: keyof Omit<Points, 'potential'>) => {
    if (!isConfirmed) {
      message.warning('请先确定召唤兽基础信息')
      return
    }

    if (points.potential <= 0) {
      message.error('已经没有潜能可以加了！')
      return
    }

    setPoints(prev => ({
      ...prev,
      [attr]: prev[attr] + 1,
      potential: prev.potential - 1,
    }))
  }

  // 减点
  const handleSubtract = (attr: keyof Omit<Points, 'potential'>) => {
    if (!isConfirmed) {
      message.warning('请先确定召唤兽基础信息')
      return
    }

    if (points[attr] <= basePoints[attr]) {
      message.error('剩下的都是基础点数了！')
      return
    }

    setPoints(prev => ({
      ...prev,
      [attr]: prev[attr] - 1,
      potential: prev.potential + 1,
    }))
  }

  // 长按开始
  const handleMouseDown = (action: () => void) => {
    action() // 立即执行一次
    timerRef.current = setTimeout(() => {
      intervalRef.current = setInterval(action, 40) // 每40ms执行一次
    }, 500) // 500ms后开始连续执行
  }

  // 长按结束
  const handleMouseUp = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }

  // 快速加点确认
  const handleQuickPointsConfirm = () => {
    if (!isConfirmed) {
      message.warning('请先确定召唤兽基础信息')
      return
    }

    const total = quickPoints.hp + quickPoints.mp + quickPoints.atk + quickPoints.def + quickPoints.spd
    if (total > 5) {
      message.error('快速加点总和不能超过5！')
      return
    }

    const totalPotential = 50 + 5 * attributes.level

    const allocated = {
      hp: Math.floor((quickPoints.hp / 5) * totalPotential),
      mp: Math.floor((quickPoints.mp / 5) * totalPotential),
      atk: Math.floor((quickPoints.atk / 5) * totalPotential),
      def: Math.floor((quickPoints.def / 5) * totalPotential),
      spd: Math.floor((quickPoints.spd / 5) * totalPotential),
    }

    const used = allocated.hp + allocated.mp + allocated.atk + allocated.def + allocated.spd
    const remaining = totalPotential - used

    setPoints({
      hp: basePoints.hp + allocated.hp,
      mp: basePoints.mp + allocated.mp,
      atk: basePoints.atk + allocated.atk,
      def: basePoints.def + allocated.def,
      spd: basePoints.spd + allocated.spd,
      potential: remaining,
    })

    message.success('快速加点已应用')
  }

  // 计算
  const handleCalculate = async () => {
    if (!isConfirmed) {
      message.warning('请设置好召唤兽基础信息！')
      return
    }

    try {
      if (useAPI) {
        // 使用API计算
        message.loading('正在调用官方API计算...', 0)
        const [hp, mp, atk, def, spd, spiritualPower] = await Promise.all([
          api.calculateHP(attributes.hpQuality, points.hp, attributes.growth, attributes.level),
          api.calculateMP(attributes.mpQuality, points.mp, attributes.growth, attributes.level),
          api.calculateATK(attributes.atkQuality, points.atk, attributes.growth, attributes.level),
          api.calculateDEF(attributes.defQuality, points.def, attributes.growth, attributes.level),
          api.calculateSPD(attributes.spdQuality, points.spd),
          api.calculateSpiritualPower(points.hp, points.mp, points.def, points.atk, attributes.mpQuality, attributes.level),
        ])

        setResults({
          hp,
          mp,
          atk,
          def,
          spd,
          spiritualPower,
        })
        message.destroy()
        message.success('计算完成（官方API）')
      } else {
        // 使用本地计算
        const result = localCalc.calculateAllLocal({
          level: attributes.level,
          growth: attributes.growth,
          hpQuality: attributes.hpQuality,
          mpQuality: attributes.mpQuality,
          atkQuality: attributes.atkQuality,
          defQuality: attributes.defQuality,
          spdQuality: attributes.spdQuality,
          hpPoints: points.hp,
          mpPoints: points.mp,
          atkPoints: points.atk,
          defPoints: points.def,
          spdPoints: points.spd,
        })

        setResults(result)
        message.success('计算完成（本地公式）')
      }
    } catch (error: any) {
      message.destroy()
      message.error('计算失败：' + (error.message || '未知错误'))
      console.error('计算失败:', error)
    }
  }

  // 生成选项
  const options = []
  for (let i = 0; i <= 5; i += 0.5) {
    options.push({ value: i, label: i })
  }

  return (
    <div className="summon-calculator-v2">
      <div style={{ marginBottom: 16, padding: '12px 16px', background: '#fff7e6', border: '1px solid #ffd591', borderRadius: 4 }}>
        <h3 style={{ margin: 0, marginBottom: 8, color: '#d46b08', fontSize: 14 }}>💡 使用说明</h3>
        <ul style={{ margin: 0, paddingLeft: 20, fontSize: 12, color: '#666' }}>
          <li><strong>网络计算</strong>：调用网易官方API，数值100%准确，需要联网</li>
          <li><strong>离线模拟</strong>：使用本地公式计算，可离线使用，准确度约98-99%</li>
        </ul>
      </div>
      <div className="calculator-panel">
        <table className="calc-table">
          <tbody>
            <tr>
              <td className="label">目标等级：</td>
              <td>
                <InputNumber
                  min={0}
                  max={180}
                  value={attributes.level}
                  onChange={(val) => setAttributes({ ...attributes, level: val || 0 })}
                  disabled={isConfirmed}
                  className="input-orange"
                  style={{ width: 119 }}
                />
              </td>
              <td className="label">成长率：</td>
              <td>
                <InputNumber
                  min={0.5}
                  max={2.0}
                  step={0.01}
                  value={attributes.growth}
                  onChange={(val) => setAttributes({ ...attributes, growth: val || 0 })}
                  disabled={isConfirmed}
                  className="input-orange"
                  style={{ width: 119 }}
                />
              </td>
              <td>
                <Button type="primary" onClick={handleConfirm} className="btn-confirm">
                  {isConfirmed ? '解锁' : '确定'}
                </Button>
              </td>
            </tr>
          </tbody>
        </table>

        <table className="calc-table" style={{ marginTop: 5 }}>
          <tbody>
            {/* 气血 */}
            <tr>
              <td className="label">气血资质：</td>
              <td>
                <InputNumber
                  min={0}
                  max={99999}
                  value={attributes.hpQuality}
                  onChange={(val) => setAttributes({ ...attributes, hpQuality: val || 0 })}
                  className="input-orange"
                />
              </td>
              <td className="label">体质：</td>
              <td>
                <InputNumber
                  value={points.hp}
                  disabled
                  className={isConfirmed ? 'input-white' : 'input-orange'}
                  style={{ width: 60 }}
                />
              </td>
              <td>
                <Button
                  className="btn-small"
                  onMouseDown={() => handleMouseDown(() => handleAdd('hp'))}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                >
                  +
                </Button>
              </td>
              <td>
                <Button
                  className="btn-small"
                  onMouseDown={() => handleMouseDown(() => handleSubtract('hp'))}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                >
                  -
                </Button>
              </td>
              <td className="label">气血：</td>
              <td>
                <InputNumber value={results?.hp || 0} disabled className="input-white" />
              </td>
            </tr>

            {/* 魔法 */}
            <tr>
              <td className="label">魔法资质：</td>
              <td>
                <InputNumber
                  min={0}
                  max={99999}
                  value={attributes.mpQuality}
                  onChange={(val) => setAttributes({ ...attributes, mpQuality: val || 0 })}
                  className="input-orange"
                />
              </td>
              <td className="label">魔力：</td>
              <td>
                <InputNumber
                  value={points.mp}
                  disabled
                  className={isConfirmed ? 'input-white' : 'input-orange'}
                  style={{ width: 60 }}
                />
              </td>
              <td>
                <Button
                  className="btn-small"
                  onMouseDown={() => handleMouseDown(() => handleAdd('mp'))}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                >
                  +
                </Button>
              </td>
              <td>
                <Button
                  className="btn-small"
                  onMouseDown={() => handleMouseDown(() => handleSubtract('mp'))}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                >
                  -
                </Button>
              </td>
              <td className="label">魔法：</td>
              <td>
                <InputNumber value={results?.mp || 0} disabled className="input-white" />
              </td>
            </tr>

            {/* 攻击 */}
            <tr>
              <td className="label">攻击资质：</td>
              <td>
                <InputNumber
                  min={0}
                  max={99999}
                  value={attributes.atkQuality}
                  onChange={(val) => setAttributes({ ...attributes, atkQuality: val || 0 })}
                  className="input-orange"
                />
              </td>
              <td className="label">力量：</td>
              <td>
                <InputNumber
                  value={points.atk}
                  disabled
                  className={isConfirmed ? 'input-white' : 'input-orange'}
                  style={{ width: 60 }}
                />
              </td>
              <td>
                <Button
                  className="btn-small"
                  onMouseDown={() => handleMouseDown(() => handleAdd('atk'))}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                >
                  +
                </Button>
              </td>
              <td>
                <Button
                  className="btn-small"
                  onMouseDown={() => handleMouseDown(() => handleSubtract('atk'))}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                >
                  -
                </Button>
              </td>
              <td className="label">攻击：</td>
              <td>
                <InputNumber value={results?.atk || 0} disabled className="input-white" />
              </td>
            </tr>

            {/* 防御 */}
            <tr>
              <td className="label">防御资质：</td>
              <td>
                <InputNumber
                  min={0}
                  max={99999}
                  value={attributes.defQuality}
                  onChange={(val) => setAttributes({ ...attributes, defQuality: val || 0 })}
                  className="input-orange"
                />
              </td>
              <td className="label">耐力：</td>
              <td>
                <InputNumber
                  value={points.def}
                  disabled
                  className={isConfirmed ? 'input-white' : 'input-orange'}
                  style={{ width: 60 }}
                />
              </td>
              <td>
                <Button
                  className="btn-small"
                  onMouseDown={() => handleMouseDown(() => handleAdd('def'))}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                >
                  +
                </Button>
              </td>
              <td>
                <Button
                  className="btn-small"
                  onMouseDown={() => handleMouseDown(() => handleSubtract('def'))}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                >
                  -
                </Button>
              </td>
              <td className="label">防御：</td>
              <td>
                <InputNumber value={results?.def || 0} disabled className="input-white" />
              </td>
            </tr>

            {/* 速度 */}
            <tr>
              <td className="label">速度资质：</td>
              <td>
                <InputNumber
                  min={0}
                  max={99999}
                  value={attributes.spdQuality}
                  onChange={(val) => setAttributes({ ...attributes, spdQuality: val || 0 })}
                  className="input-orange"
                />
              </td>
              <td className="label">敏捷：</td>
              <td>
                <InputNumber
                  value={points.spd}
                  disabled
                  className={isConfirmed ? 'input-white' : 'input-orange'}
                  style={{ width: 60 }}
                />
              </td>
              <td>
                <Button
                  className="btn-small"
                  onMouseDown={() => handleMouseDown(() => handleAdd('spd'))}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                >
                  +
                </Button>
              </td>
              <td>
                <Button
                  className="btn-small"
                  onMouseDown={() => handleMouseDown(() => handleSubtract('spd'))}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                >
                  -
                </Button>
              </td>
              <td className="label">速度：</td>
              <td>
                <InputNumber value={results?.spd || 0} disabled className="input-white" />
              </td>
            </tr>

            {/* 潜能和灵力 */}
            <tr>
              <td></td>
              <td></td>
              <td className="label">潜能：</td>
              <td>
                <InputNumber
                  value={points.potential}
                  disabled
                  className={isConfirmed ? 'input-white' : 'input-orange'}
                  style={{ width: 60 }}
                />
              </td>
              <td></td>
              <td></td>
              <td className="label">灵力：</td>
              <td>
                <InputNumber value={results?.spiritualPower || 0} disabled className="input-white" />
              </td>
            </tr>
          </tbody>
        </table>

        {/* 快速加点 */}
        <table className="calc-table">
          <tbody>
            <tr>
              <td colSpan={11}>
                <h3>快速加点方案</h3>
              </td>
            </tr>
            <tr>
              <td>体：</td>
              <td>
                <Select
                  value={quickPoints.hp}
                  onChange={(val) => setQuickPoints({ ...quickPoints, hp: val })}
                  options={options}
                  style={{ width: 70 }}
                />
              </td>
              <td>魔力：</td>
              <td>
                <Select
                  value={quickPoints.mp}
                  onChange={(val) => setQuickPoints({ ...quickPoints, mp: val })}
                  options={options}
                  style={{ width: 70 }}
                />
              </td>
              <td>力量：</td>
              <td>
                <Select
                  value={quickPoints.atk}
                  onChange={(val) => setQuickPoints({ ...quickPoints, atk: val })}
                  options={options}
                  style={{ width: 70 }}
                />
              </td>
              <td>耐：</td>
              <td>
                <Select
                  value={quickPoints.def}
                  onChange={(val) => setQuickPoints({ ...quickPoints, def: val })}
                  options={options}
                  style={{ width: 70 }}
                />
              </td>
              <td>敏捷：</td>
              <td>
                <Select
                  value={quickPoints.spd}
                  onChange={(val) => setQuickPoints({ ...quickPoints, spd: val })}
                  options={options}
                  style={{ width: 70 }}
                />
              </td>
              <td>
                <Button type="primary" onClick={handleQuickPointsConfirm} className="btn-confirm">
                  确认
                </Button>
              </td>
            </tr>
            <tr>
              <td colSpan={3}></td>
              <td colSpan={2}>
                <Space>
                  <span style={{ fontSize: 12, color: '#666' }}>
                    {useAPI ? '🌐 网络计算' : '💻 离线模拟'}
                  </span>
                  <Switch
                    checked={useAPI}
                    onChange={setUseAPI}
                    checkedChildren="网络"
                    unCheckedChildren="离线"
                  />
                </Space>
              </td>
              <td colSpan={2}>
                <Button type="primary" size="large" onClick={handleCalculate} className="btn-calculate">
                  计算
                </Button>
              </td>
              <td colSpan={4}></td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* 攻击力影响因素对比图表 */}
      <AttackComparisonChart
        level={attributes.level}
        atkPoints={isConfirmed ? points.atk : undefined}
      />
    </div>
  )
}

export default SummonCalculatorV2
