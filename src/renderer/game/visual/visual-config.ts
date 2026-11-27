// Modern Mode Visual Design System — 總控設定（Art Bible v1.0）

import type { ModernParallaxLayerId, QualityTier } from './visual-types'
import { DEFAULT_QUALITY_TIER, getQualitySettings } from './visual-performance'

/** Art Bible 鎖定視差倍率（相對 L4 路面 1.00×） */
export const MODERN_PARALLAX_SPEED: Record<ModernParallaxLayerId, number> = {
  L0: 0.05, // Sky
  L1: 0.18, // Far Background
  L2: 0.45, // Midground
  L3: 0.88, // Near Background (Roadside Props / Lamps)
  L4: 1.00, // Road & Characters
  L6: 1.25, // Foreground Occlusion
}

/** Art Bible 鎖定線稿與角色規格常數 */
export const ART_BIBLE_SPEC = {
  version: '1.0.0',
  styleId: 'stylized-cinematic-night-ride-2d',
  perspectiveMaxDepthDeg: 10,
  sourceCanvasPx: 512,
  outerLineWidthPx: { min: 3.5, max: 4.5 },
  innerLineWidthRatio: 0.5,
  colorSplitRatio: { environment: 0.60, character: 0.30, focalLight: 0.10 },
} as const

export interface ModernVisualRuntimeConfig {
  readonly qualityTier: QualityTier
  readonly parallaxSpeed: Readonly<Record<ModernParallaxLayerId, number>>
}

export function createModernVisualConfig(
  qualityTier: QualityTier = DEFAULT_QUALITY_TIER,
): ModernVisualRuntimeConfig {
  // 確保 tier 有效
  const resolved = getQualitySettings(qualityTier).tier
  return {
    qualityTier: resolved,
    parallaxSpeed: MODERN_PARALLAX_SPEED,
  }
}
