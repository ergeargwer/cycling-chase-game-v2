// 12 主題 Modern Mode 集中環境設定（Single Source of Truth for Modern Environments）
// 僅供 Modern Mode 使用，不影響 Retro Mode（retro-parallax.ts）

import { MODERN_PARALLAX_SPEED } from '../visual-config'
import { getThemeColorPalette } from '../visual-colors'
import { getThemeLightingProfile } from '../visual-lighting'
import type { AmbientEffectType } from '../visual-effects'
import type {
  ModernEnvironmentConfig,
  ModernParallaxLayerSpec,
  ModernParticleStyle,
  RoadSurfaceStyle,
} from './environment-types'

function buildDefaultLayers(
  farTint: number,
  midTint: number,
  assets?: Partial<Record<'L1' | 'L2' | 'L3' | 'L4' | 'L6', string>>,
): readonly ModernParallaxLayerSpec[] {
  return [
    { layer: 'L0', speed: MODERN_PARALLAX_SPEED.L0, assetPath: null },
    { layer: 'L1', speed: MODERN_PARALLAX_SPEED.L1, assetPath: assets?.L1 ?? null, tint: farTint },
    { layer: 'L2', speed: MODERN_PARALLAX_SPEED.L2, assetPath: assets?.L2 ?? null, tint: midTint },
    { layer: 'L3', speed: MODERN_PARALLAX_SPEED.L3, assetPath: assets?.L3 ?? null },
    { layer: 'L4', speed: MODERN_PARALLAX_SPEED.L4, assetPath: assets?.L4 ?? null },
    { layer: 'L6', speed: MODERN_PARALLAX_SPEED.L6, assetPath: assets?.L6 ?? null, alpha: 0.75 },
  ]
}

function makeEnv(
  themeId: string,
  opts: {
    roadStyle: RoadSurfaceStyle
    fogAlpha: number
    particleStyles: ModernParticleStyle[]
    ambientEffects: AmbientEffectType[]
    hasArtRef?: boolean
    layerAssets?: Partial<Record<'L1' | 'L2' | 'L3' | 'L4' | 'L6', string>>
  },
): ModernEnvironmentConfig {
  const palette = getThemeColorPalette(themeId)
  const lighting = getThemeLightingProfile(themeId)
  return {
    themeId,
    palette,
    lighting,
    fogColor: palette.environment.farMist,
    fogAlpha: opts.fogAlpha,
    parallaxLayers: buildDefaultLayers(
      palette.environment.farMist,
      palette.environment.midTone,
      opts.layerAssets,
    ),
    roadStyle: opts.roadStyle,
    particleStyles: opts.particleStyles,
    ambientEffects: opts.ambientEffects,
    artReferencePath: opts.hasArtRef === false ? null : `assets/backgrounds/${themeId}.jpg`,
  }
}

export const MODERN_ENVIRONMENTS: Record<string, ModernEnvironmentConfig> = {
  shiba: makeEnv('shiba', {
    roadStyle: 'asphalt_highway',
    fogAlpha: 0.14,
    particleStyles: [{ type: 'stars', color: 0xffffff, density: 0.6 }],
    ambientEffects: ['stars'],
    hasArtRef: false,
    layerAssets: {
      L1: 'assets/environments/modern/shiba/l1-far.png',
      L2: 'assets/environments/modern/shiba/l2-mid.png',
      L3: 'assets/environments/modern/foodpanda/l3-lamp.png',
    },
  }),
  bear: makeEnv('bear', {
    roadStyle: 'forest_trail',
    fogAlpha: 0.34,
    particleStyles: [
      { type: 'fireflies', color: 0xc8ff7a, density: 0.85, additive: true },
      { type: 'falling_leaves', color: 0xc4783a, density: 0.5 },
    ],
    ambientEffects: ['stars', 'fireflies', 'falling_leaves'],
    layerAssets: {
      L1: 'assets/environments/modern/bear/l1-far.png',
      L2: 'assets/environments/modern/bear/l2-mid.png',
      L3: 'assets/environments/modern/foodpanda/l3-lamp.png',
    },
  }),
  godzilla: makeEnv('godzilla', {
    roadStyle: 'urban_wet_asphalt',
    fogAlpha: 0.18,
    particleStyles: [
      { type: 'neon_bokeh', color: 0xff5ca8, density: 0.7, additive: true },
    ],
    ambientEffects: ['stars', 'neon_bokeh'],
    layerAssets: {
      L1: 'assets/environments/modern/godzilla/l1-far.png',
      L2: 'assets/environments/modern/godzilla/l2-mid.png',
      L3: 'assets/environments/modern/foodpanda/l3-lamp.png',
    },
  }),
  redlady: makeEnv('redlady', {
    roadStyle: 'cemetery_damp_lane',
    fogAlpha: 0.42,
    particleStyles: [
      { type: 'will_o_wisp', color: 0x6ee7b7, density: 0.75, additive: true },
    ],
    ambientEffects: ['stars', 'will_o_wisp'],
    layerAssets: {
      L1: 'assets/environments/modern/redlady/l1-far.png',
      L2: 'assets/environments/modern/redlady/l2-mid.png',
      L3: 'assets/environments/modern/foodpanda/l3-lamp.png',
    },
  }),
  jiangshi: makeEnv('jiangshi', {
    roadStyle: 'rural_village_road',
    fogAlpha: 0.38,
    particleStyles: [
      { type: 'will_o_wisp', color: 0x5eead4, density: 0.65, additive: true },
    ],
    ambientEffects: ['stars', 'will_o_wisp'],
    layerAssets: {
      L1: 'assets/environments/modern/jiangshi/l1-far.png',
      L2: 'assets/environments/modern/jiangshi/l2-mid.png',
      L3: 'assets/environments/modern/foodpanda/l3-lamp.png',
    },
  }),
  alien: makeEnv('alien', {
    roadStyle: 'farmland_lane',
    fogAlpha: 0.28,
    particleStyles: [
      { type: 'ufo_lights', color: 0x2dd4bf, density: 0.7, additive: true },
    ],
    ambientEffects: ['stars', 'ufo_lights'],
    layerAssets: {
      L1: 'assets/environments/modern/alien/l1-far.png',
      L2: 'assets/environments/modern/alien/l2-mid.png',
      L3: 'assets/environments/modern/foodpanda/l3-lamp.png',
    },
  }),
  dumptruck: makeEnv('dumptruck', {
    roadStyle: 'gravel_work_road',
    fogAlpha: 0.22,
    particleStyles: [
      { type: 'dust', color: 0xc4a574, density: 0.9 },
    ],
    ambientEffects: ['stars', 'dust'],
    layerAssets: {
      L1: 'assets/environments/modern/dumptruck/l1-far.png',
      L2: 'assets/environments/modern/dumptruck/l2-mid.png',
      L3: 'assets/environments/modern/foodpanda/l3-lamp.png',
    },
  }),
  foodpanda: makeEnv('foodpanda', {
    roadStyle: 'urban_wet_asphalt',
    fogAlpha: 0.16,
    particleStyles: [
      { type: 'neon_bokeh', color: 0xff6b9d, density: 0.75, additive: true },
    ],
    ambientEffects: ['stars', 'neon_bokeh'],
    layerAssets: {
      L1: 'assets/environments/modern/foodpanda/l1-far.png',
      L2: 'assets/environments/modern/foodpanda/l2-mid.png',
      L3: 'assets/environments/modern/foodpanda/l3-lamp.png',
    },
  }),
  grandma: makeEnv('grandma', {
    roadStyle: 'alley_pavement',
    fogAlpha: 0.14,
    particleStyles: [{ type: 'stars', color: 0xffe4a0, density: 0.45 }],
    ambientEffects: ['stars'],
    layerAssets: {
      L1: 'assets/environments/modern/grandma/l1-far.png',
      L2: 'assets/environments/modern/grandma/l2-mid.png',
      L3: 'assets/environments/modern/foodpanda/l3-lamp.png',
    },
  }),
  ambulance: makeEnv('ambulance', {
    roadStyle: 'hospital_avenue',
    fogAlpha: 0.15,
    particleStyles: [
      { type: 'neon_bokeh', color: 0xef4444, density: 0.5, additive: true },
    ],
    ambientEffects: ['stars', 'neon_bokeh'],
    layerAssets: {
      L1: 'assets/environments/modern/ambulance/l1-far.png',
      L2: 'assets/environments/modern/ambulance/l2-mid.png',
      L3: 'assets/environments/modern/foodpanda/l3-lamp.png',
    },
  }),
  firetruck: makeEnv('firetruck', {
    roadStyle: 'scorched_street',
    fogAlpha: 0.36,
    particleStyles: [
      { type: 'embers', color: 0xf97316, density: 0.95, additive: true },
      { type: 'smoke', color: 0x6b7280, density: 0.75 },
    ],
    ambientEffects: ['stars', 'embers', 'smoke', 'dust'],
    layerAssets: {
      L1: 'assets/environments/modern/firetruck/l1-far.png',
      L2: 'assets/environments/modern/firetruck/l2-mid.png',
      L3: 'assets/environments/modern/foodpanda/l3-lamp.png',
    },
  }),
  bikini: makeEnv('bikini', {
    roadStyle: 'waterfront_promenade',
    fogAlpha: 0.16,
    particleStyles: [
      { type: 'water_sparkle', color: 0x7dd3fc, density: 0.65, additive: true },
    ],
    ambientEffects: ['stars', 'water_sparkle'],
    layerAssets: {
      L1: 'assets/environments/modern/bikini/l1-far.png',
      L2: 'assets/environments/modern/bikini/l2-mid.png',
      L3: 'assets/environments/modern/foodpanda/l3-lamp.png',
    },
  }),
  marathon: makeEnv('marathon', {
    roadStyle: 'urban_wet_asphalt',
    fogAlpha: 0.14,
    particleStyles: [
      { type: 'dust', color: 0xe2e8f0, density: 0.55 },
      { type: 'neon_bokeh', color: 0x38bdf8, density: 0.45, additive: true },
    ],
    ambientEffects: ['stars', 'dust', 'neon_bokeh'],
    layerAssets: {
      L1: 'assets/environments/modern/godzilla/l1-far.png',
      L2: 'assets/environments/modern/godzilla/l2-mid.png',
      L3: 'assets/environments/modern/foodpanda/l3-lamp.png',
    },
  }),
  peloton: makeEnv('peloton', {
    roadStyle: 'urban_wet_asphalt',
    fogAlpha: 0.14,
    particleStyles: [
      { type: 'neon_bokeh', color: 0x38bdf8, density: 0.55, additive: true },
      { type: 'dust', color: 0xe2e8f0, density: 0.4 },
    ],
    ambientEffects: ['stars', 'neon_bokeh', 'dust'],
    layerAssets: {
      L1: 'assets/environments/modern/bikini/l1-far.png',
      L2: 'assets/environments/modern/godzilla/l2-mid.png',
      L3: 'assets/environments/modern/foodpanda/l3-lamp.png',
    },
  }),
}

export function getModernEnvironmentConfig(themeId: string): ModernEnvironmentConfig {
  return MODERN_ENVIRONMENTS[themeId] ?? MODERN_ENVIRONMENTS.shiba
}
