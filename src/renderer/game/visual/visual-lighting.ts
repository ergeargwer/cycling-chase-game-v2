// 統一環境光與動態 Rim Light 系統（Modern Mode）
// 依據 docs/visual-overhaul/ART-BIBLE.md §6
// 注意：本模組僅用於 Modern Mode，絕不套用於 Retro Mode。

import type { LightingProfile } from './visual-types'
import { getThemeColorPalette } from './visual-colors'

/** 全場統一主光方向：頂前方 40°（Art Bible 規範 35°–45°） */
export const DEFAULT_KEY_LIGHT_ANGLE_DEG = 40

/** 依主題生成標準光照設定（供角色與場景共用） */
export function createThemeLightingProfile(themeId: string): LightingProfile {
  const palette = getThemeColorPalette(themeId)
  const isWarm = palette.group === 'warm_heat'
  const isNeon = palette.group === 'urban_neon'

  return {
    themeId,
    keyLightAngleDeg: DEFAULT_KEY_LIGHT_ANGLE_DEG,
    keyLightColor: palette.focalLight.keyLight,
    keyLightIntensity: isWarm ? 0.92 : isNeon ? 0.88 : 0.82,
    rimLightColor: palette.focalLight.rimLight,
    rimLightWidthPx: isNeon ? 3.5 : 3.0,
    rimLightAlpha: isNeon ? 0.72 : 0.58,
    contactShadowCoreAlpha: 0.55,
    contactShadowSoftAlpha: 0.22,
    ambientTint: palette.environment.skyHorizon,
    ambientStrength: 0.16,
  }
}

/**
 * 取得「玩家騎士」在指定主題下應承接的動態 Rim Light 設定。
 * 同一位騎士會隨主題自動染上對應環境邊光（森林冷綠／火場橘紅／夜市霓虹）。
 */
export function resolveRiderRimLight(
  themeId: string,
  override?: { color?: number; alpha?: number; widthPx?: number },
): { color: number; alpha: number; widthPx: number } {
  const profile = createThemeLightingProfile(themeId)
  return {
    color: override?.color ?? profile.rimLightColor,
    alpha: override?.alpha ?? profile.rimLightAlpha,
    widthPx: override?.widthPx ?? profile.rimLightWidthPx,
  }
}

/** 12 主題快取光照設定 */
const LIGHTING_CACHE = new Map<string, LightingProfile>()

export function getThemeLightingProfile(themeId: string): LightingProfile {
  let cached = LIGHTING_CACHE.get(themeId)
  if (!cached) {
    cached = createThemeLightingProfile(themeId)
    LIGHTING_CACHE.set(themeId, cached)
  }
  return cached
}
