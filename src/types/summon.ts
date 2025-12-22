// 召唤兽计算器相关类型定义

// 召唤兽属性参数
export interface SummonAttributes {
  level: number // 等级 (0-180)
  growth: number // 成长率 (0.5-2.0)
  hpQuality: number // 气血资质 (0-99999)
  mpQuality: number // 魔法资质 (0-99999)
  atkQuality: number // 攻击资质 (0-99999)
  defQuality: number // 防御资质 (0-99999)
  spdQuality: number // 速度资质 (0-99999)
}

// 手动分配的属性点
export interface ManualPoints {
  hp: number // 气血点数
  mp: number // 魔法点数
  atk: number // 攻击点数
  def: number // 防御点数
  spd: number // 速度点数
}

// 快速加点配置 (每项 0-5，步长0.5)
export interface QuickPoints {
  hp: number // 每级加体质
  mp: number // 每级加魔力
  atk: number // 每级加力量
  def: number // 每级加耐力
  spd: number // 每级加敏捷
}

// 计算结果
export interface CalculationResult {
  hp: number // 总气血值
  mp: number // 总魔法值
  atk: number // 总攻击力
  def: number // 总防御力
  spd: number // 总速度值
  spiritualPower: number // 总灵力值
  availablePoints: number // 可用潜能点
}

// API响应类型
export interface ApiResponse<T> {
  success: boolean
  data: T
  error?: string
}
