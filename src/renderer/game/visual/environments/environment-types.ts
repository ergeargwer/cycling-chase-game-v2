// Modern Mode 場景主題環境設定型別

import type {
  LightingProfile,
  ModernParallaxLayerId,
  ThemeColorPalette,
} from '../visual-types'
import type { AmbientEffectType } from '../visual-effects'

export type RoadSurfaceStyle =
  | 'asphalt_highway'
  | 'forest_trail'
  | 'urban_wet_asphalt'
  | 'cemetery_damp_lane'
  | 'rural_village_road'
  | 'farmland_lane'
  | 'gravel_work_road'
  | 'alley_pavement'
  | 'hospital_avenue'
  | 'scorched_street'
  | 'waterfront_promenade'

export interface ModernParallaxLayerSpec {
  readonly layer: ModernParallaxLayerId
  readonly speed: number
  /** Phase 3 正式無縫條帶素材路徑（目前可為 null，尚未全面重製背景） */
  readonly assetPath: string | null
  readonly tint?: number
  readonly alpha?: number
}

export interface ModernParticleStyle {
  readonly type: AmbientEffectType
  readonly color: number
  readonly density: number
  readonly additive?: boolean
}

export interface ModernEnvironmentConfig {
  readonly themeId: string
  readonly palette: ThemeColorPalette
  readonly lighting: LightingProfile
  readonly fogColor: number
  readonly fogAlpha: number
  readonly parallaxLayers: readonly ModernParallaxLayerSpec[]
  readonly roadStyle: RoadSurfaceStyle
  readonly particleStyles: readonly ModernParticleStyle[]
  readonly ambientEffects: readonly AmbientEffectType[]
  /** 專案內既有的靜態插畫參考圖路徑（僅作 Phase 3 美術參考，不直接當作捲動背景） */
  readonly artReferencePath: string | null
}
