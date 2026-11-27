// Modern Mode vs Retro Mode 嚴格架構邊界（Modern Renderer Boundary）
//
// 核心職責：
// 1. 確保所有 Modern Visual Design System（光影、Rim Light、畫質設定、安全遊戲區、未來 Rig / Parallax / VFX）
//    只在 visualStyle === 'modern' 時初始化與生效。
// 2. Retro Mode 下絕不建立本實例，杜絕任何現代濾鏡、Rim Light 或設定污染復古模式。
// 3. 定義 Phase 2–6 漸進拆分 ChaseScene 所需的模組介面契約。

import type { VisualStyle } from '../../visual-style'
import type {
  LightingProfile,
  QualitySettings,
  QualityTier,
  SafePlayArea,
} from '../visual-types'
import { getQualitySettings, DEFAULT_QUALITY_TIER } from '../visual-performance'
import { computeSafePlayArea } from '../visual-scale'
import { getThemeLightingProfile, resolveRiderRimLight } from '../visual-lighting'
import { createVfxEffectProfile, type VfxEffectProfile } from '../visual-effects'
import { getModernEnvironmentConfig } from '../environments/environment-config'
import type { ModernEnvironmentConfig } from '../environments/environment-types'

/** Phase 2–6 Modern 渲染子模組共用生命週期介面（PixiJS v8 相容） */
export interface ModernVisualModule {
  readonly id: string
  update(dt: number, roadDeltaPx: number): void
  resize(area: SafePlayArea): void
  destroy(): void
}

/**
 * 單場 Modern Chase 的視覺上下文（Session Context）。
 * 若呼叫端傳入 'retro'，createModernVisualSession 會回傳 null，保證嚴格隔離。
 */
export class ModernVisualSession {
  readonly themeId: string
  readonly quality: QualitySettings
  readonly environment: ModernEnvironmentConfig
  readonly lighting: LightingProfile
  readonly riderRimLight: { readonly color: number; readonly alpha: number; readonly widthPx: number }
  readonly vfx: VfxEffectProfile
  private _safeArea: SafePlayArea
  private modules: ModernVisualModule[] = []

  constructor(
    themeId: string,
    viewportWidth: number,
    viewportHeight: number,
    qualityTier: QualityTier = DEFAULT_QUALITY_TIER,
  ) {
    this.themeId = themeId
    this.quality = getQualitySettings(qualityTier)
    this.environment = getModernEnvironmentConfig(themeId)
    this.lighting = getThemeLightingProfile(themeId)
    this.riderRimLight = resolveRiderRimLight(themeId)
    this.vfx = createVfxEffectProfile(this.quality)
    this._safeArea = computeSafePlayArea(viewportWidth, viewportHeight)
  }

  get safeArea(): SafePlayArea {
    return this._safeArea
  }

  registerModule(mod: ModernVisualModule): void {
    this.modules.push(mod)
  }

  update(dt: number, roadDeltaPx: number): void {
    for (const mod of this.modules) {
      mod.update(dt, roadDeltaPx)
    }
  }

  resize(viewportWidth: number, viewportHeight: number): SafePlayArea {
    this._safeArea = computeSafePlayArea(viewportWidth, viewportHeight)
    for (const mod of this.modules) {
      mod.resize(this._safeArea)
    }
    return this._safeArea
  }

  destroy(): void {
    for (const mod of this.modules) {
      mod.destroy()
    }
    this.modules = []
  }
}

/**
 * 邊界工廠：僅在 style === 'modern' 時建立 ModernVisualSession；
 * style === 'retro' 時固定回傳 null，確保復古模式 100% 零侵入。
 */
export function createModernVisualSession(
  style: VisualStyle,
  themeId: string,
  viewportWidth: number,
  viewportHeight: number,
  qualityTier: QualityTier = DEFAULT_QUALITY_TIER,
): ModernVisualSession | null {
  if (style !== 'modern') return null
  return new ModernVisualSession(themeId, viewportWidth, viewportHeight, qualityTier)
}
