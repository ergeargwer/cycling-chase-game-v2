// 角色比例與安全遊戲區計算系統（Modern Mode）
// 依據 docs/visual-overhaul/ART-BIBLE.md §2

import type { CharacterSizeTier, SafePlayArea } from './visual-types'

/** 基準設計視窗（Electron 預設 1280×760） */
export const REFERENCE_VIEWPORT = {
  width: 1280,
  height: 760,
  topHudSafeY: 104,
  bottomHudSafeH: 108,
  groundRatio: 0.78,
  /** 760 * 0.78 - 104 = 488.8 ≈ 488 */
  safePlayHeight: 488,
  hudTopClearancePx: 24,
} as const

/** 人形角色頭身比設計規格 */
export const HUMANOID_PROPORTION_SPEC = {
  baselineHeadToBody: 4.5,
  minHeadToBody: 4.2,
  maxHeadToBody: 4.8,
  wheelDiameterRatioMin: 0.32,
  wheelDiameterRatioMax: 0.36,
} as const

export interface TierScaleSpec {
  readonly tier: CharacterSizeTier
  /** 相對 safePlayHeight 的高度佔比範圍 */
  readonly minSafeRatio: number
  readonly maxSafeRatio: number
  readonly targetSafeRatio: number
  /** 760px 基準視窗下的參考顯示高度（px） */
  readonly referenceHeightMin: number
  readonly referenceHeightMax: number
  readonly referenceHeightDefault: number
  /** 最大允許寬高比（W / H） */
  readonly maxAspectRatio: number
}

export const CHARACTER_TIER_SPECS: Record<CharacterSizeTier, TierScaleSpec> = {
  S: {
    tier: 'S',
    minSafeRatio: 0.28,
    maxSafeRatio: 0.32,
    targetSafeRatio: 0.30,
    referenceHeightMin: 150,
    referenceHeightMax: 170,
    referenceHeightDefault: 160,
    maxAspectRatio: 1.45,
  },
  M: {
    tier: 'M',
    minSafeRatio: 0.50,
    maxSafeRatio: 0.55,
    targetSafeRatio: 0.53,
    referenceHeightMin: 260,
    referenceHeightMax: 290,
    referenceHeightDefault: 275,
    maxAspectRatio: 1.35,
  },
  L: {
    tier: 'L',
    minSafeRatio: 0.62,
    maxSafeRatio: 0.68,
    targetSafeRatio: 0.65,
    referenceHeightMin: 320,
    referenceHeightMax: 350,
    referenceHeightDefault: 335,
    maxAspectRatio: 1.35,
  },
  XL: {
    tier: 'XL',
    minSafeRatio: 0.68,
    maxSafeRatio: 0.74,
    targetSafeRatio: 0.71,
    referenceHeightMin: 350,
    referenceHeightMax: 385,
    referenceHeightDefault: 370,
    maxAspectRatio: 1.65,
  },
}

/** 依實際視窗尺寸計算安全遊戲區 */
export function computeSafePlayArea(
  viewportWidth: number,
  viewportHeight: number,
  topHudSafeY: number = REFERENCE_VIEWPORT.topHudSafeY,
  bottomHudSafeH: number = REFERENCE_VIEWPORT.bottomHudSafeH,
): SafePlayArea {
  const groundBaselineY = Math.min(
    viewportHeight - bottomHudSafeH,
    viewportHeight * REFERENCE_VIEWPORT.groundRatio,
  )
  const safePlayHeight = Math.max(240, groundBaselineY - topHudSafeY)
  const rawScale = safePlayHeight / REFERENCE_VIEWPORT.safePlayHeight
  const viewportScale = Math.max(0.72, Math.min(1.85, rawScale))

  return {
    viewportWidth,
    viewportHeight,
    topHudSafeY,
    bottomHudSafeH,
    groundBaselineY,
    safePlayHeight,
    viewportScale,
  }
}

/**
 * 計算角色在指定視窗下的目標顯示高度（嚴格限制不撞穿頂部 HUD）
 */
export function computeCharacterDisplayHeight(
  referenceHeight: number,
  tier: CharacterSizeTier,
  area: SafePlayArea,
): number {
  const spec = CHARACTER_TIER_SPECS[tier]
  const clampedRef = Math.max(
    spec.referenceHeightMin,
    Math.min(spec.referenceHeightMax, referenceHeight),
  )
  const scaled = clampedRef * area.viewportScale
  const maxSafeHeight = Math.max(
    120,
    area.safePlayHeight - REFERENCE_VIEWPORT.hudTopClearancePx,
  )
  return Math.round(Math.min(scaled, maxSafeHeight))
}

/**
 * 計算距離浮標（如 "42M"）的安全 Y 座標，確保絕不超出頂部 HUD
 */
export function computeSafeLabelY(
  groundY: number,
  characterVisualHeight: number,
  area: SafePlayArea,
  paddingPx: number = 10,
): number {
  const idealY = groundY - characterVisualHeight - paddingPx
  const minY = area.topHudSafeY + 14
  return Math.max(minY, idealY)
}
