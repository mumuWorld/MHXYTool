import { useState } from 'react'
import {
  Form,
  InputNumber,
  Button,
  Card,
  Row,
  Col,
  Divider,
  Statistic,
  message,
  Slider,
  Space,
  Switch,
} from 'antd'
import { CalculatorOutlined, ReloadOutlined } from '@ant-design/icons'
import type { SummonAttributes, ManualPoints, QuickPoints, CalculationResult } from '../types/summon'
import * as api from '../services/api'
import * as localCalc from '../services/localCalculator'
import './SummonCalculator.css'

const SummonCalculator = () => {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<CalculationResult | null>(null)

  // 初始值
  const initialValues = {
    level: 69,
    growth: 1.2,
    hpQuality: 4000,
    mpQuality: 2400,
    atkQuality: 1600,
    defQuality: 1300,
    spdQuality: 1500,
    manualHp: 0,
    manualMp: 0,
    manualAtk: 0,
    manualDef: 0,
    manualSpd: 0,
    quickHp: 2,
    quickMp: 0,
    quickAtk: 2,
    quickDef: 1,
    quickSpd: 0,
  }

  // 计算潜能点
  const calculateAvailablePoints = (level: number) => {
    return 50 + 5 * level
  }

  // 计算属性点（基础点数 = 手动点数 + 等级 + 10）
  const calculatePoints = (
    level: number,
    manualPoints: number,
    quickPointsPerLevel: number
  ): number => {
    const totalPotential = calculateAvailablePoints(level)
    const quickPoints = Math.floor((quickPointsPerLevel / 5) * totalPotential)
    return level + 10 + manualPoints + quickPoints
  }

  // 执行计算
  const handleCalculate = async () => {
    try {
      const values = await form.validateFields()
      setLoading(true)

      const level = values.level
      const growth = values.growth

      // 计算每个属性的总点数
      const hpPoints = calculatePoints(level, values.manualHp, values.quickHp)
      const mpPoints = calculatePoints(level, values.manualMp, values.quickMp)
      const atkPoints = calculatePoints(level, values.manualAtk, values.quickAtk)
      const defPoints = calculatePoints(level, values.manualDef, values.quickDef)
      const spdPoints = calculatePoints(level, values.manualSpd, values.quickSpd)

      // 验证快速加点总和不超过5
      const quickTotal = values.quickHp + values.quickMp + values.quickAtk + values.quickDef + values.quickSpd
      if (quickTotal > 5) {
        message.error('快速加点总和不能超过5！')
        setLoading(false)
        return
      }

      // 使用本地计算（不依赖API）
      const result = localCalc.calculateAllLocal({
        level,
        growth,
        hpQuality: values.hpQuality,
        mpQuality: values.mpQuality,
        atkQuality: values.atkQuality,
        defQuality: values.defQuality,
        spdQuality: values.spdQuality,
        hpPoints,
        mpPoints,
        atkPoints,
        defPoints,
        spdPoints,
      })

      setResult(result)
      message.success('计算完成！（使用本地公式）')
    } catch (error: any) {
      console.error('计算失败:', error)
      message.error('计算失败：' + (error.message || '未知错误'))
    } finally {
      setLoading(false)
    }
  }

  // 重置表单
  const handleReset = () => {
    form.resetFields()
    setResult(null)
  }

  return (
    <div className="summon-calculator">
      <h2>召唤兽模拟加点器</h2>
      <p className="description">
        输入召唤兽的基础属性和加点方案，计算最终属性值
      </p>

      <Row gutter={24}>
        <Col xs={24} lg={12}>
          <Card title="基础属性" className="attribute-card">
            <Form
              form={form}
              layout="horizontal"
              initialValues={initialValues}
              labelCol={{ span: 8 }}
              wrapperCol={{ span: 16 }}
            >
              <Form.Item
                label="召唤兽等级"
                name="level"
                rules={[
                  { required: true, message: '请输入等级' },
                  { type: 'number', min: 0, max: 180, message: '等级范围：0-180' },
                ]}
              >
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>

              <Form.Item
                label="成长率"
                name="growth"
                rules={[
                  { required: true, message: '请输入成长率' },
                  { type: 'number', min: 0.5, max: 2.0, message: '成长率范围：0.5-2.0' },
                ]}
              >
                <InputNumber step={0.01} precision={2} style={{ width: '100%' }} />
              </Form.Item>

              <Divider>资质</Divider>

              <Form.Item
                label="气血资质"
                name="hpQuality"
                rules={[{ required: true, message: '请输入气血资质' }]}
              >
                <InputNumber min={0} max={99999} style={{ width: '100%' }} />
              </Form.Item>

              <Form.Item
                label="魔法资质"
                name="mpQuality"
                rules={[{ required: true, message: '请输入魔法资质' }]}
              >
                <InputNumber min={0} max={99999} style={{ width: '100%' }} />
              </Form.Item>

              <Form.Item
                label="攻击资质"
                name="atkQuality"
                rules={[{ required: true, message: '请输入攻击资质' }]}
              >
                <InputNumber min={0} max={99999} style={{ width: '100%' }} />
              </Form.Item>

              <Form.Item
                label="防御资质"
                name="defQuality"
                rules={[{ required: true, message: '请输入防御资质' }]}
              >
                <InputNumber min={0} max={99999} style={{ width: '100%' }} />
              </Form.Item>

              <Form.Item
                label="速度资质"
                name="spdQuality"
                rules={[{ required: true, message: '请输入速度资质' }]}
              >
                <InputNumber min={0} max={99999} style={{ width: '100%' }} />
              </Form.Item>
            </Form>
          </Card>

          <Card title="手动分配潜能点" className="attribute-card" style={{ marginTop: 16 }}>
            <Form form={form} layout="horizontal" labelCol={{ span: 8 }} wrapperCol={{ span: 16 }}>
              <Form.Item label="体质点数" name="manualHp">
                <InputNumber min={0} max={999} style={{ width: '100%' }} />
              </Form.Item>

              <Form.Item label="魔力点数" name="manualMp">
                <InputNumber min={0} max={999} style={{ width: '100%' }} />
              </Form.Item>

              <Form.Item label="力量点数" name="manualAtk">
                <InputNumber min={0} max={999} style={{ width: '100%' }} />
              </Form.Item>

              <Form.Item label="耐力点数" name="manualDef">
                <InputNumber min={0} max={999} style={{ width: '100%' }} />
              </Form.Item>

              <Form.Item label="敏捷点数" name="manualSpd">
                <InputNumber min={0} max={999} style={{ width: '100%' }} />
              </Form.Item>
            </Form>
          </Card>

          <Card title="快速加点方案（总和≤5）" className="attribute-card" style={{ marginTop: 16 }}>
            <Form form={form} layout="horizontal" labelCol={{ span: 8 }} wrapperCol={{ span: 16 }}>
              <Form.Item label="体质（每级）" name="quickHp">
                <Slider min={0} max={5} step={0.5} marks={{ 0: '0', 5: '5' }} />
              </Form.Item>

              <Form.Item label="魔力（每级）" name="quickMp">
                <Slider min={0} max={5} step={0.5} marks={{ 0: '0', 5: '5' }} />
              </Form.Item>

              <Form.Item label="力量（每级）" name="quickAtk">
                <Slider min={0} max={5} step={0.5} marks={{ 0: '0', 5: '5' }} />
              </Form.Item>

              <Form.Item label="耐力（每级）" name="quickDef">
                <Slider min={0} max={5} step={0.5} marks={{ 0: '0', 5: '5' }} />
              </Form.Item>

              <Form.Item label="敏捷（每级）" name="quickSpd">
                <Slider min={0} max={5} step={0.5} marks={{ 0: '0', 5: '5' }} />
              </Form.Item>
            </Form>
          </Card>

          <Card style={{ marginTop: 16 }}>
            <Space>
              <Button
                type="primary"
                icon={<CalculatorOutlined />}
                onClick={handleCalculate}
                loading={loading}
                size="large"
              >
                开始计算
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleReset} size="large">
                重置
              </Button>
            </Space>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card title="计算结果" className="result-card">
            {result ? (
              <>
                <Row gutter={16}>
                  <Col span={12}>
                    <Statistic
                      title="气血"
                      value={result.hp}
                      valueStyle={{ color: '#cf1322' }}
                    />
                  </Col>
                  <Col span={12}>
                    <Statistic
                      title="魔法"
                      value={result.mp}
                      valueStyle={{ color: '#1890ff' }}
                    />
                  </Col>
                </Row>
                <Divider />
                <Row gutter={16}>
                  <Col span={12}>
                    <Statistic
                      title="攻击"
                      value={result.atk}
                      valueStyle={{ color: '#fa8c16' }}
                    />
                  </Col>
                  <Col span={12}>
                    <Statistic
                      title="防御"
                      value={result.def}
                      valueStyle={{ color: '#52c41a' }}
                    />
                  </Col>
                </Row>
                <Divider />
                <Row gutter={16}>
                  <Col span={12}>
                    <Statistic
                      title="速度"
                      value={result.spd}
                      valueStyle={{ color: '#722ed1' }}
                    />
                  </Col>
                  <Col span={12}>
                    <Statistic
                      title="灵力"
                      value={result.spiritualPower}
                      valueStyle={{ color: '#eb2f96' }}
                    />
                  </Col>
                </Row>
                <Divider />
                <Statistic
                  title="可用潜能点"
                  value={result.availablePoints}
                  valueStyle={{ color: '#13c2c2' }}
                />
              </>
            ) : (
              <div className="empty-result">
                <p>请输入召唤兽属性并点击"开始计算"</p>
              </div>
            )}
          </Card>

          <Card title="说明" style={{ marginTop: 16 }} size="small">
            <ul className="help-list">
              <li>等级范围：0-180</li>
              <li>成长率范围：0.5-2.0</li>
              <li>快速加点总和不能超过5（例如：2体2力1耐）</li>
              <li>潜能点计算公式：50 + 5 × 等级</li>
              <li>数据来源于网易官方API，需要联网使用</li>
            </ul>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default SummonCalculator
