// Modern Mode Visual Design System — 核心型別定義
// 僅服務於 Modern Mode，嚴格不干擾 Retro Mode（visual-style.ts / retro-parallax.ts）

export type QualityTier = 'ULTRA' | 'HIGH' | 'BALANCED' | 'PERFORMANCE'

export type CharacterSizeTier = 'S' | 'M' | 'L' | 'XL'

export type CharacterRigType = 'cyclist_rig' | 'vehicle_rig' | 'creature_sheet'

export type ColorTemperatureGroup =
  | 'cold_night'
  | 'eerie_green'
  | 'urban_neon'
  | 'warm_heat'

export type ModernParallaxLayerId = 'L0' | 'L1' | 'L2' | 'L3' | 'L4' | 'L6'

export interface Vec2 {
  readonly x: number
  readonly y: number
}

export interface FrameRect {
  readonly x: number
  readonly y: number
  readonly w: number
  readonly h: number
}

/** 安全遊戲區幾何描述（不含頂部與底部 HUD 區） */
export interface SafePlayArea {
  readonly viewportWidth: number
  readonly viewportHeight: number
  readonly topHudSafeY: number
  readonly bottomHudSafeH: number
  readonly groundBaselineY: number
  readonly safePlayHeight: number
  /** 相對 760p 設計基準（safePlayHeight=488px）的縮放係數 */
  readonly viewportScale: number
}

/** 單一色溫主題的 60-30-10 配色組 */
export interface ThemeColorPalette {
  readonly group: ColorTemperatureGroup
  readonly environment: {
    readonly skyTop: number
    readonly skyHorizon: number
    readonly farMist: number
    readonly midTone: number
    readonly roadBase: number
    readonly roadEdge: number
    readonly roadDash: number
    readonly roadside: number
  }
  readonly focalLight: {
    readonly keyLight: number
    readonly rimLight: number
    readonly lampGlow: number
    readonly secondaryAccent: number
  }
}

/** 光源與環境邊光設定 */
export interface LightingProfile {
  readonly themeId: string
  /** 主光入射角（度），Art Bible 規範統一為 35°–45°（頂前方） */
  readonly keyLightAngleDeg: number
  readonly keyLightColor: number
  readonly keyLightIntensity: number
  /** 動態環境邊光（可套用於玩家騎士與同場景追逐者） */
  readonly rimLightColor: number
  readonly rimLightWidthPx: number
  readonly rimLightAlpha: number
  /** 雙層地面接觸陰影 */
  readonly contactShadowCoreAlpha: number
  readonly contactShadowSoftAlpha: number
  /** 環境光色溫微調（供 ColorMatrix / Tint 使用） */
  readonly ambientTint: number
  readonly ambientStrength: number
}

/** 畫質層級功能旗標 */
export interface QualitySettings {
  readonly tier: QualityTier
  readonly maxResolutionDpr: number
  readonly maxTextureWidth: number
  readonly enableForegroundOcclusion: boolean
  readonly maxAmbientParticles: number
  readonly maxVfxParticles: number
  readonly enableBlurFilters: boolean
  readonly glowQuality: 'high' | 'medium' | 'baked_only'
  readonly enableDynamicShadows: boolean
  readonly enableColorMatrixGrading: boolean
  readonly enableCustomShaders: boolean
  readonly enableAmbientEffects: boolean
}
