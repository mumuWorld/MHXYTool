// 公式测试工具 - 用于对比本地计算和API结果

import * as api from '../services/api'
import * as localCalc from '../services/localCalculator'

export interface TestCase {
  level: number
  growth: number
  hpQuality: number
  mpQuality: number
  atkQuality: number
  defQuality: number
  spdQuality: number
  hpPoints: number
  mpPoints: number
  atkPoints: number
  defPoints: number
  spdPoints: number
}

export interface ComparisonResult {
  attribute: string
  localValue: number
  apiValue: number
  difference: number
  accuracy: string
}

/**
 * 对比本地计算和API结果
 */
export async function compareResults(testCase: TestCase): Promise<ComparisonResult[]> {
  const { level, growth, hpQuality, mpQuality, atkQuality, defQuality, spdQuality } = testCase
  const { hpPoints, mpPoints, atkPoints, defPoints, spdPoints } = testCase

  try {
    // 本地计算
    const localResult = localCalc.calculateAllLocal(testCase)

    // API 计算
    const [apiHp, apiMp, apiAtk, apiDef, apiSpd, apiSp] = await Promise.all([
      api.calculateHP(hpQuality, hpPoints, growth, level),
      api.calculateMP(mpQuality, mpPoints, growth, level),
      api.calculateATK(atkQuality, atkPoints, growth, level),
      api.calculateDEF(defQuality, defPoints, growth, level),
      api.calculateSPD(spdQuality, spdPoints),
      api.calculateSpiritualPower(hpPoints, mpPoints, defPoints, atkPoints, mpQuality, level),
    ])

    const results: ComparisonResult[] = [
      {
        attribute: '气血',
        localValue: localResult.hp,
        apiValue: apiHp,
        difference: localResult.hp - apiHp,
        accuracy: `${(100 - Math.abs(localResult.hp - apiHp) / apiHp * 100).toFixed(2)}%`,
      },
      {
        attribute: '魔法',
        localValue: localResult.mp,
        apiValue: apiMp,
        difference: localResult.mp - apiMp,
        accuracy: `${(100 - Math.abs(localResult.mp - apiMp) / apiMp * 100).toFixed(2)}%`,
      },
      {
        attribute: '攻击',
        localValue: localResult.atk,
        apiValue: apiAtk,
        difference: localResult.atk - apiAtk,
        accuracy: `${(100 - Math.abs(localResult.atk - apiAtk) / apiAtk * 100).toFixed(2)}%`,
      },
      {
        attribute: '防御',
        localValue: localResult.def,
        apiValue: apiDef,
        difference: localResult.def - apiDef,
        accuracy: `${(100 - Math.abs(localResult.def - apiDef) / apiDef * 100).toFixed(2)}%`,
      },
      {
        attribute: '速度',
        localValue: localResult.spd,
        apiValue: apiSpd,
        difference: localResult.spd - apiSpd,
        accuracy: `${(100 - Math.abs(localResult.spd - apiSpd) / apiSpd * 100).toFixed(2)}%`,
      },
      {
        attribute: '灵力',
        localValue: localResult.spiritualPower,
        apiValue: apiSp,
        difference: localResult.spiritualPower - apiSp,
        accuracy: `${(100 - Math.abs(localResult.spiritualPower - apiSp) / apiSp * 100).toFixed(2)}%`,
      },
    ]

    return results
  } catch (error) {
    console.error('对比测试失败:', error)
    throw error
  }
}

/**
 * 在控制台输出对比结果
 */
export async function testAndPrint(testCase: TestCase) {
  console.log('='.repeat(60))
  console.log('📊 公式准确度测试')
  console.log('='.repeat(60))
  console.log('测试案例:')
  console.log(`  等级: ${testCase.level}, 成长率: ${testCase.growth}`)
  console.log(`  气血资质: ${testCase.hpQuality}, 点数: ${testCase.hpPoints}`)
  console.log(`  魔法资质: ${testCase.mpQuality}, 点数: ${testCase.mpPoints}`)
  console.log(`  攻击资质: ${testCase.atkQuality}, 点数: ${testCase.atkPoints}`)
  console.log(`  防御资质: ${testCase.defQuality}, 点数: ${testCase.defPoints}`)
  console.log(`  速度资质: ${testCase.spdQuality}, 点数: ${testCase.spdPoints}`)
  console.log('-'.repeat(60))

  try {
    const results = await compareResults(testCase)

    console.log('对比结果:')
    console.table(results)

    const avgAccuracy = results.reduce((sum, r) => {
      const acc = parseFloat(r.accuracy)
      return sum + acc
    }, 0) / results.length

    console.log('-'.repeat(60))
    console.log(`平均准确度: ${avgAccuracy.toFixed(2)}%`)
    console.log('='.repeat(60))
  } catch (error) {
    console.error('测试失败:', error)
  }
}

// 暴露到全局，方便在控制台调用
if (typeof window !== 'undefined') {
  ;(window as any).testFormula = testAndPrint
  ;(window as any).compareFormula = compareResults
}
