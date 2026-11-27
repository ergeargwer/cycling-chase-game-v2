// Character Manifest 查詢、相容轉接與完整性驗證

import type { FrameRect, SafePlayArea } from '../visual-types'
import { CHARACTER_TIER_SPECS, computeCharacterDisplayHeight } from '../visual-scale'
import { CHARACTER_MANIFEST, CHASER_IDS } from './character-manifest'
import type { CharacterManifestEntry } from './character-types'

export function getCharacterManifest(id: string): CharacterManifestEntry {
  return CHARACTER_MANIFEST[id] ?? CHARACTER_MANIFEST.shiba
}

export function getRiderManifest(): CharacterManifestEntry {
  return CHARACTER_MANIFEST.rider
}

export function listChaserManifests(): CharacterManifestEntry[] {
  return CHASER_IDS.map((id) => CHARACTER_MANIFEST[id])
}

/**
 * 相容性轉接器：供現有 themes.ts 與 chase-scene.ts 取得可變陣列副本（維持零破壞）。
 */
export function getLegacyFramesCopy(id: string): {
  primary: FrameRect[]
  secondary: FrameRect[]
  spriteSrc: string
  assetAlias: string
  displayHeight: number
} {
  const m = getCharacterManifest(id)
  return {
    primary: m.legacy.primaryFrames.map((f) => ({ ...f })),
    secondary: m.legacy.secondaryFrames.map((f) => ({ ...f })),
    spriteSrc: m.legacy.spriteSrc,
    assetAlias: m.legacy.assetAlias,
    displayHeight: m.legacy.legacyDisplayHeight,
  }
}

/** 依 Art Bible 規則計算角色在目前視窗下的目標顯示高度（供 Phase 2 新 Rig 使用） */
export function resolveTargetDisplayHeight(
  id: string,
  area: SafePlayArea,
): number {
  const m = getCharacterManifest(id)
  return computeCharacterDisplayHeight(m.targetDisplayHeight, m.tier, area)
}

export interface ManifestValidationIssue {
  readonly characterId: string
  readonly message: string
}

/** 靜態驗證所有 13 隻角色 Manifest 是否符合 Art Bible 邊界與幀格範圍 */
export function validateCharacterManifests(): ManifestValidationIssue[] {
  const issues: ManifestValidationIssue[] = []
  const requiredIds = ['rider', ...CHASER_IDS]

  for (const id of requiredIds) {
    const entry = CHARACTER_MANIFEST[id]
    if (!entry) {
      issues.push({ characterId: id, message: 'Missing manifest entry' })
      continue
    }

    const tierSpec = CHARACTER_TIER_SPECS[entry.tier]
    if (
      entry.targetDisplayHeight < tierSpec.referenceHeightMin ||
      entry.targetDisplayHeight > tierSpec.referenceHeightMax
    ) {
      issues.push({
        characterId: id,
        message: `targetDisplayHeight (${entry.targetDisplayHeight}) outside Tier ${entry.tier} range [${tierSpec.referenceHeightMin}, ${tierSpec.referenceHeightMax}]`,
      })
    }

    if (entry.aspectRatio > tierSpec.maxAspectRatio) {
      issues.push({
        characterId: id,
        message: `aspectRatio (${entry.aspectRatio}) exceeds Tier ${entry.tier} max (${tierSpec.maxAspectRatio})`,
      })
    }

    const [sheetW, sheetH] = entry.legacy.sheetSize
    const allFrames = [...entry.legacy.primaryFrames, ...entry.legacy.secondaryFrames]
    if (entry.legacy.primaryFrames.length === 0) {
      issues.push({ characterId: id, message: 'No primary legacy frames defined' })
    }
    for (let i = 0; i < allFrames.length; i++) {
      const f = allFrames[i]
      if (f.x < 0 || f.y < 0 || f.w <= 0 || f.h <= 0 || f.x + f.w > sheetW || f.y + f.h > sheetH) {
        issues.push({
          characterId: id,
          message: `Legacy frame #${i} out of sheet bounds (${sheetW}x${sheetH})`,
        })
      }
    }
  }

  return issues
}
