// Modern Mode 特效規格（VFX Config）
// 依據 docs/visual-overhaul/ART-BIBLE.md §10

import type { QualitySettings } from './visual-types'

export type AmbientEffectType =
  | 'stars'
  | 'fireflies'
  | 'will_o_wisp'
  | 'ufo_lights'
  | 'dust'
  | 'falling_leaves'
  | 'embers'
  | 'smoke'
  | 'water_sparkle'
  | 'neon_bokeh'

export interface VfxEffectProfile {
  readonly dangerVignetteColor: number
  readonly dangerMaxAlpha: number
  readonly dangerZoomTarget: number
  readonly sprintPowerRatioThreshold: number
  readonly sprintZoomTarget: number
  readonly sweatMaxParticles: number
  readonly speedLineMaxCount: number
  readonly allowBlurGlow: boolean
}

export function createVfxEffectProfile(quality: QualitySettings): VfxEffectProfile {
  return {
    dangerVignetteColor: 0xdc1e1e,
    dangerMaxAlpha: 0.42,
    dangerZoomTarget: 1.05,
    sprintPowerRatioThreshold: 1.15,
    sprintZoomTarget: 0.97,
    sweatMaxParticles: Math.min(24, quality.maxVfxParticles),
    speedLineMaxCount: quality.tier === 'PERFORMANCE' ? 8 : 20,
    allowBlurGlow: quality.enableBlurFilters && quality.glowQuality === 'high',
  }
}
