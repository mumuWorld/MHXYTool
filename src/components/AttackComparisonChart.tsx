// 攻击力影响因素对比图表
import { FC } from 'react'
import ReactECharts from 'echarts-for-react'

interface AttackComparisonChartProps {
  level: number // 等级
  atkPoints?: number // 力量点数（可选，如果不传则使用全力量）
}

/**
 * 计算攻击力
 */
function calculateAttack(
  points: number,
  growth: number,
  quality: number
): number {
  return Math.floor(points * growth + quality * growth * 0.5193)
}

const AttackComparisonChart: FC<AttackComparisonChartProps> = ({ level, atkPoints }) => {
  // 计算力量点数：如果传入了atkPoints则使用，否则使用全力量
  const basePoints = level + 10
  const potentialPoints = 50 + 5 * level
  const maxPoints = basePoints + potentialPoints // 全力量最大值
  const totalPoints = atkPoints || maxPoints // 使用传入的点数或默认全力量
  const isCustomPoints = atkPoints !== undefined && atkPoints !== maxPoints

  // 定义范围
  const growthMin = 1.2
  const growthMax = 1.3
  const qualityMin = 1400
  const qualityMax = 1700

  // ========== 图表1：成长影响（X轴为成长值）==========
  const growthXAxis = []
  const growthLowQData = []
  const growthMidQData = []
  const growthHighQData = []

  for (let g = growthMin; g <= growthMax; g += 0.002) {
    growthXAxis.push(g.toFixed(3))
    growthLowQData.push(calculateAttack(totalPoints, g, qualityMin))
    growthMidQData.push(calculateAttack(totalPoints, g, (qualityMin + qualityMax) / 2))
    growthHighQData.push(calculateAttack(totalPoints, g, qualityMax))
  }

  // ========== 图表2：资质影响（X轴为资质值）==========
  const qualityXAxis = []
  const qualityLowGData = []
  const qualityMidGData = []
  const qualityHighGData = []

  for (let q = qualityMin; q <= qualityMax; q += 5) {
    qualityXAxis.push(q)
    qualityLowGData.push(calculateAttack(totalPoints, growthMin, q))
    qualityMidGData.push(calculateAttack(totalPoints, (growthMin + growthMax) / 2, q))
    qualityHighGData.push(calculateAttack(totalPoints, growthMax, q))
  }

  // ========== 图表1配置：成长影响 ==========
  const growthOption = {
    title: {
      text: '成长对攻击力的影响',
      subtext: isCustomPoints
        ? `等级${level}，力量${totalPoints}点`
        : `等级${level}，全力量加点（${totalPoints}点）`,
      left: 'center',
      textStyle: { fontSize: 16 },
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' },
    },
    legend: {
      data: [
        `资质=${qualityMin}`,
        `资质=${Math.round((qualityMin + qualityMax) / 2)}`,
        `资质=${qualityMax}`,
      ],
      top: 45,
      textStyle: { fontSize: 12 },
    },
    grid: {
      left: '10%',
      right: '10%',
      top: '22%',
      bottom: '15%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      name: '成长值',
      nameLocation: 'center',
      nameGap: 30,
      data: growthXAxis,
      axisLabel: {
        interval: 'auto',
        rotate: 45,
        fontSize: 11,
      },
    },
    yAxis: {
      type: 'value',
      name: '攻击力',
      nameLocation: 'center',
      nameGap: 45,
      min: (value: any) => Math.floor(value.min * 0.97),
      max: (value: any) => Math.ceil(value.max * 1.03),
    },
    series: [
      {
        name: `资质=${qualityMin}`,
        type: 'line',
        data: growthLowQData,
        smooth: true,
        itemStyle: { color: '#ff6b6b' },
        lineStyle: { width: 2.5 },
        showSymbol: false,
      },
      {
        name: `资质=${Math.round((qualityMin + qualityMax) / 2)}`,
        type: 'line',
        data: growthMidQData,
        smooth: true,
        itemStyle: { color: '#ff9800' },
        lineStyle: { width: 2.5 },
        showSymbol: false,
      },
      {
        name: `资质=${qualityMax}`,
        type: 'line',
        data: growthHighQData,
        smooth: true,
        itemStyle: { color: '#d32f2f' },
        lineStyle: { width: 2.5 },
        showSymbol: false,
      },
    ],
  }

  // ========== 图表2配置：资质影响 ==========
  const qualityOption = {
    title: {
      text: '资质对攻击力的影响',
      subtext: '不同成长率下的对比',
      left: 'center',
      textStyle: { fontSize: 16 },
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' },
    },
    legend: {
      data: [
        `成长=${growthMin}`,
        `成长=${((growthMin + growthMax) / 2).toFixed(2)}`,
        `成长=${growthMax}`,
      ],
      top: 45,
      textStyle: { fontSize: 12 },
    },
    grid: {
      left: '10%',
      right: '10%',
      top: '22%',
      bottom: '15%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      name: '攻击资质',
      nameLocation: 'center',
      nameGap: 30,
      data: qualityXAxis,
      axisLabel: {
        interval: 'auto',
        rotate: 45,
        fontSize: 11,
      },
    },
    yAxis: {
      type: 'value',
      name: '攻击力',
      nameLocation: 'center',
      nameGap: 45,
      min: (value: any) => Math.floor(value.min * 0.97),
      max: (value: any) => Math.ceil(value.max * 1.03),
    },
    series: [
      {
        name: `成长=${growthMin}`,
        type: 'line',
        data: qualityLowGData,
        smooth: true,
        itemStyle: { color: '#4ecdc4' },
        lineStyle: { width: 2.5 },
        showSymbol: false,
      },
      {
        name: `成长=${((growthMin + growthMax) / 2).toFixed(2)}`,
        type: 'line',
        data: qualityMidGData,
        smooth: true,
        itemStyle: { color: '#03a9f4' },
        lineStyle: { width: 2.5 },
        showSymbol: false,
      },
      {
        name: `成长=${growthMax}`,
        type: 'line',
        data: qualityHighGData,
        smooth: true,
        itemStyle: { color: '#1976d2' },
        lineStyle: { width: 2.5 },
        showSymbol: false,
      },
    ],
  }

  // 计算统计信息
  const growthDiffLowQ = growthLowQData[growthLowQData.length - 1] - growthLowQData[0]
  const growthDiffHighQ = growthHighQData[growthHighQData.length - 1] - growthHighQData[0]
  const qualityDiffLowG = qualityLowGData[qualityLowGData.length - 1] - qualityLowGData[0]
  const qualityDiffHighG = qualityHighGData[qualityHighGData.length - 1] - qualityHighGData[0]
  const growthRange_num = growthMax - growthMin
  const qualityRange_num = qualityMax - qualityMin

  return (
    <div style={{ marginTop: 24 }}>
      {/* 图表1：成长影响 */}
      <ReactECharts
        option={growthOption}
        style={{ height: '450px', width: '100%', marginBottom: '24px' }}
        notMerge={true}
        lazyUpdate={true}
      />

      {/* 图表2：资质影响 */}
      <ReactECharts
        option={qualityOption}
        style={{ height: '450px', width: '100%' }}
        notMerge={true}
        lazyUpdate={true}
      />
      <div
        style={{
          marginTop: 16,
          padding: 16,
          background: '#f6f8fa',
          borderRadius: 8,
          border: '1px solid #d0d7de',
        }}
      >
        <h4 style={{ margin: '0 0 12px 0', color: '#24292f' }}>📊 数据分析</h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div style={{ padding: 12, background: '#fff', borderRadius: 6 }}>
            <div style={{ color: '#ff6b6b', fontWeight: 'bold', marginBottom: 8 }}>
              🔴 成长影响（{growthMin} → {growthMax}）
            </div>
            <div style={{ fontSize: 12, color: '#666', lineHeight: 1.6 }}>
              • 最低资质{qualityMin}：攻击+<strong style={{ color: '#ff6b6b' }}>{growthDiffLowQ}点</strong><br />
              • 最高资质{qualityMax}：攻击+<strong style={{ color: '#ff1744' }}>{growthDiffHighQ}点</strong><br />
              • 平均斜率：<strong>{((growthDiffLowQ + growthDiffHighQ) / 2 / growthRange_num).toFixed(0)}</strong> 攻击/成长
            </div>
          </div>
          <div style={{ padding: 12, background: '#fff', borderRadius: 6 }}>
            <div style={{ color: '#4ecdc4', fontWeight: 'bold', marginBottom: 8 }}>
              🔵 资质影响（{qualityMin} → {qualityMax}）
            </div>
            <div style={{ fontSize: 12, color: '#666', lineHeight: 1.6 }}>
              • 最低成长{growthMin}：攻击+<strong style={{ color: '#4ecdc4' }}>{qualityDiffLowG}点</strong><br />
              • 最高成长{growthMax}：攻击+<strong style={{ color: '#2196f3' }}>{qualityDiffHighG}点</strong><br />
              • 平均斜率：<strong>{((qualityDiffLowG + qualityDiffHighG) / 2 / qualityRange_num).toFixed(2)}</strong> 攻击/资质
            </div>
          </div>
        </div>
        <div
          style={{
            marginTop: 12,
            padding: 12,
            background: '#fff3cd',
            borderRadius: 6,
            border: '1px solid #ffc107',
          }}
        >
          <strong style={{ color: '#856404' }}>💡 关键发现：</strong>
          <div style={{ color: '#856404', marginTop: 8, fontSize: 13, lineHeight: 1.6 }}>
            • 成长对攻击的影响<strong>受资质影响</strong>：资质越高，成长的效果越明显（红色曲线更陡）<br />
            • 资质对攻击的影响<strong>受成长影响</strong>：成长越高，资质的效果越明显（蓝色曲线更陡）<br />
            • <strong style={{ color: '#d63031' }}>两者是相乘关系，互相放大效果！</strong>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AttackComparisonChart
