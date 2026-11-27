// 畫質層級與跨平台效能設定（Modern Mode）
// ULTRA 為主要視覺目標；不因 Raspberry Pi 5 限制最高畫質，但保留低階相容策略。

import type { QualitySettings, QualityTier } from './visual-types'

export const DEFAULT_QUALITY_TIER: QualityTier = 'ULTRA'

export const QUALITY_PRESETS: Record<QualityTier, QualitySettings> = {
  ULTRA: {
    tier: 'ULTRA',
    maxResolutionDpr: 2,
    maxTextureWidth: 4096,
    enableForegroundOcclusion: true,
    maxAmbientParticles: 160,
    maxVfxParticles: 120,
    enableBlurFilters: true,
    glowQuality: 'high',
    enableDynamicShadows: true,
    enableColorMatrixGrading: true,
    enableCustomShaders: true,
    enableAmbientEffects: true,
  },
  HIGH: {
    tier: 'HIGH',
    maxResolutionDpr: 2,
    maxTextureWidth: 2560,
    enableForegroundOcclusion: true,
    maxAmbientParticles: 100,
    maxVfxParticles: 80,
    enableBlurFilters: false,
    glowQuality: 'medium',
    enableDynamicShadows: true,
    enableColorMatrixGrading: true,
    enableCustomShaders: false,
    enableAmbientEffects: true,
  },
  BALANCED: {
    tier: 'BALANCED',
    maxResolutionDpr: 1.5,
    maxTextureWidth: 2048,
    enableForegroundOcclusion: false,
    maxAmbientParticles: 60,
    maxVfxParticles: 50,
    enableBlurFilters: false,
    glowQuality: 'baked_only',
    enableDynamicShadows: true,
    enableColorMatrixGrading: false,
    enableCustomShaders: false,
    enableAmbientEffects: true,
  },
  PERFORMANCE: {
    tier: 'PERFORMANCE',
    maxResolutionDpr: 1,
    maxTextureWidth: 1280,
    enableForegroundOcclusion: false,
    maxAmbientParticles: 30,
    maxVfxParticles: 24,
    enableBlurFilters: false,
    glowQuality: 'baked_only',
    enableDynamicShadows: false,
    enableColorMatrixGrading: false,
    enableCustomShaders: false,
    enableAmbientEffects: true,
  },
}

export function isQualityTier(v: string | null | undefined): v is QualityTier {
  return v === 'ULTRA' || v === 'HIGH' || v === 'BALANCED' || v === 'PERFORMANCE'
}

export function resolveQualityTier(raw: string | null | undefined): QualityTier {
  const upper = raw?.toUpperCase()
  return isQualityTier(upper) ? upper : DEFAULT_QUALITY_TIER
}

export function getQualitySettings(tier: QualityTier = DEFAULT_QUALITY_TIER): QualitySettings {
  return QUALITY_PRESETS[tier]
}

/**
 * 建議初始畫質層級（不強制鎖定；使用者仍可隨時切換至 ULTRA）
 * 偵測 ARM Linux（如 Raspberry Pi 5）或極低邏輯核心數時建議 PERFORMANCE / BALANCED。
 */
export function recommendQualityTier(): QualityTier {
  if (typeof navigator === 'undefined') return DEFAULT_QUALITY_TIER
  const ua = navigator.userAgent || ''
  const isArmLinux = /Linux/i.test(ua) && /(aarch64|arm64|armv)/i.test(ua)
  if (isArmLinux) return 'PERFORMANCE'
  const cores = navigator.hardwareConcurrency ?? 8
  if (cores <= 4) return 'BALANCED'
  return 'ULTRA'
}
