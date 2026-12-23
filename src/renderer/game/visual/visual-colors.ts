// 60-30-10 電影夜騎色彩系統（Modern Mode）
// 依據 docs/visual-overhaul/ART-BIBLE.md §5

import type { ThemeColorPalette } from './visual-types'

/** Art Bible 墨線標準（禁止死黑 #000000） */
export const INK_COLORS = {
  coolOutline: 0x121426,
  warmOutline: 0x1c120e,
  neutralDark: 0x161822,
} as const

/** UI / HUD Tactical Night-Sport Glassmorphism 色票 */
export const MODERN_HUD_COLORS = {
  glassFill: 0x080a14,
  glassBorder: 0x38bdf8,
  glassHighlight: 0xffffff,
  statusSafe: 0x22c55e,
  statusWarning: 0xf59e0b,
  statusDanger: 0xef4444,
  statusSprint: 0x38bdf8,
  textPrimary: 0xf8fafc,
  textSecondary: 0xcbd5e1,
  textMuted: 0x94a3b8,
} as const

/** 12 主題色溫與 60-30-10 配色表 */
export const THEME_COLOR_PALETTES: Record<string, ThemeColorPalette> = {
  shiba: {
    group: 'cold_night',
    environment: {
      skyTop: 0x070a18,
      skyHorizon: 0x182142,
      farMist: 0x111730,
      midTone: 0x151b33,
      roadBase: 0x1c1e26,
      roadEdge: 0x4b5563,
      roadDash: 0xc4a45a,
      roadside: 0x101c12,
    },
    focalLight: {
      keyLight: 0xfff3d6,
      rimLight: 0xffe4a0,
      lampGlow: 0xffdc64,
      secondaryAccent: 0x93c5fd,
    },
  },
  bear: {
    group: 'eerie_green',
    environment: {
      skyTop: 0x060d0f,
      skyHorizon: 0x112720,
      farMist: 0x0c1e18,
      midTone: 0x12291e,
      roadBase: 0x1c1a16,
      roadEdge: 0x3e3a33,
      roadDash: 0x7c6a44,
      roadside: 0x0d1f14,
    },
    focalLight: {
      keyLight: 0xdff7e3,
      rimLight: 0xb8f28a,
      lampGlow: 0xc4e87a,
      secondaryAccent: 0x6ee7b7,
    },
  },
  godzilla: {
    group: 'urban_neon',
    environment: {
      skyTop: 0x08071c,
      skyHorizon: 0x1b1740,
      farMist: 0x141232,
      midTone: 0x19173d,
      roadBase: 0x191a22,
      roadEdge: 0x52566e,
      roadDash: 0x67b3c9,
      roadside: 0x141420,
    },
    focalLight: {
      keyLight: 0xe0f2fe,
      rimLight: 0xff5ca8,
      lampGlow: 0xff66aa,
      secondaryAccent: 0x5eead4,
    },
  },
  redlady: {
    group: 'eerie_green',
    environment: {
      skyTop: 0x060d10,
      skyHorizon: 0x112422,
      farMist: 0x0e1d1b,
      midTone: 0x142622,
      roadBase: 0x1b201e,
      roadEdge: 0x3f4e48,
      roadDash: 0x667867,
      roadside: 0x0e1915,
    },
    focalLight: {
      keyLight: 0xd1fae5,
      rimLight: 0x6ee7b7,
      lampGlow: 0xff9b42,
      secondaryAccent: 0xef4444,
    },
  },
  jiangshi: {
    group: 'eerie_green',
    environment: {
      skyTop: 0x070e12,
      skyHorizon: 0x132626,
      farMist: 0x0f1e1e,
      midTone: 0x162724,
      roadBase: 0x1b1f1e,
      roadEdge: 0x3e4b47,
      roadDash: 0x586b60,
      roadside: 0x0e1714,
    },
    focalLight: {
      keyLight: 0xe0f2fe,
      rimLight: 0x7dd3fc,
      lampGlow: 0x5eead4,
      secondaryAccent: 0xfbbf24,
    },
  },
  alien: {
    group: 'cold_night',
    environment: {
      skyTop: 0x050a1c,
      skyHorizon: 0x0e2436,
      farMist: 0x0c1b29,
      midTone: 0x102422,
      roadBase: 0x1a1e22,
      roadEdge: 0x3c5250,
      roadDash: 0x4ca696,
      roadside: 0x0b1c14,
    },
    focalLight: {
      keyLight: 0xccfbf1,
      rimLight: 0x2dd4bf,
      lampGlow: 0x5eead4,
      secondaryAccent: 0x38bdf8,
    },
  },
  dumptruck: {
    group: 'warm_heat',
    environment: {
      skyTop: 0x100c10,
      skyHorizon: 0x281b14,
      farMist: 0x1e1618,
      midTone: 0x261c14,
      roadBase: 0x242018,
      roadEdge: 0x6b5638,
      roadDash: 0xd9a82b,
      roadside: 0x1d140a,
    },
    focalLight: {
      keyLight: 0xffedd5,
      rimLight: 0xfbbf24,
      lampGlow: 0xf97316,
      secondaryAccent: 0xfef08a,
    },
  },
  foodpanda: {
    group: 'urban_neon',
    environment: {
      skyTop: 0x0e0b18,
      skyHorizon: 0x24162c,
      farMist: 0x181326,
      midTone: 0x221b33,
      roadBase: 0x1e1e26,
      roadEdge: 0x525260,
      roadDash: 0xd9ad4a,
      roadside: 0x16161c,
    },
    focalLight: {
      keyLight: 0xfef3c7,
      rimLight: 0xff6b9d,
      lampGlow: 0xffd166,
      secondaryAccent: 0x22d3ee,
    },
  },
  grandma: {
    group: 'warm_heat',
    environment: {
      skyTop: 0x0d0c14,
      skyHorizon: 0x241b14,
      farMist: 0x1a1614,
      midTone: 0x261f18,
      roadBase: 0x211e1a,
      roadEdge: 0x665440,
      roadDash: 0xc99620,
      roadside: 0x171410,
    },
    focalLight: {
      keyLight: 0xfef3c7,
      rimLight: 0xf6c453,
      lampGlow: 0xf0c060,
      secondaryAccent: 0xfb923c,
    },
  },
  ambulance: {
    group: 'urban_neon',
    environment: {
      skyTop: 0x0a0e18,
      skyHorizon: 0x172030,
      farMist: 0x121926,
      midTone: 0x1c2330,
      roadBase: 0x20232a,
      roadEdge: 0x5a6270,
      roadDash: 0xf1f5f9,
      roadside: 0x151820,
    },
    focalLight: {
      keyLight: 0xf8fafc,
      rimLight: 0x60a5fa,
      lampGlow: 0xef4444,
      secondaryAccent: 0x3b82f6,
    },
  },
  firetruck: {
    group: 'warm_heat',
    environment: {
      skyTop: 0x12090a,
      skyHorizon: 0x38160c,
      farMist: 0x24100d,
      midTone: 0x2e1712,
      roadBase: 0x201a18,
      roadEdge: 0x6b4a38,
      roadDash: 0xfbbf24,
      roadside: 0x18110d,
    },
    focalLight: {
      keyLight: 0xffedd5,
      rimLight: 0xf97316,
      lampGlow: 0xef4444,
      secondaryAccent: 0xfde047,
    },
  },
  bikini: {
    group: 'cold_night',
    environment: {
      skyTop: 0x070d1e,
      skyHorizon: 0x12223d,
      farMist: 0x0e1b30,
      midTone: 0x14223a,
      roadBase: 0x1c222a,
      roadEdge: 0x526070,
      roadDash: 0xdccaa4,
      roadside: 0x101820,
    },
    focalLight: {
      keyLight: 0xf0f9ff,
      rimLight: 0x7dd3fc,
      lampGlow: 0xfcd34d,
      secondaryAccent: 0x38bdf8,
    },
  },
  marathon: {
    group: 'urban_neon',
    environment: {
      skyTop: 0x070d1e,
      skyHorizon: 0x162447,
      farMist: 0x13203d,
      midTone: 0x182542,
      roadBase: 0x1e2430,
      roadEdge: 0x64748b,
      roadDash: 0xfacc15,
      roadside: 0x111722,
    },
    focalLight: {
      keyLight: 0xf8fafc,
      rimLight: 0x38bdf8,
      lampGlow: 0xfbbf24,
      secondaryAccent: 0xf43f5e,
    },
  },
  peloton: {
    group: 'urban_neon',
    environment: {
      skyTop: 0x060b1a,
      skyHorizon: 0x132242,
      farMist: 0x101d38,
      midTone: 0x162440,
      roadBase: 0x1c222e,
      roadEdge: 0x64748b,
      roadDash: 0xeab308,
      roadside: 0x0f1520,
    },
    focalLight: {
      keyLight: 0xf8fafc,
      rimLight: 0xef4444,
      lampGlow: 0xfacc15,
      secondaryAccent: 0x38bdf8,
    },
  },
}

export function getThemeColorPalette(themeId: string): ThemeColorPalette {
  return THEME_COLOR_PALETTES[themeId] ?? THEME_COLOR_PALETTES.shiba
}
