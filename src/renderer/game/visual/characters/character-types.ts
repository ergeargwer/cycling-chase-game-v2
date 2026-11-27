// Modern Mode 角色統一資料模型（Character Manifest Types）
// 單一資料來源：同時涵蓋現行相容幀格（Legacy Sheet）與 Phase 2 目標規格（Art Bible v1.0）

import type {
  CharacterRigType,
  CharacterSizeTier,
  FrameRect,
  Vec2,
} from '../visual-types'

export type CharacterRole = 'player' | 'chaser'

export interface CharacterPaletteSpec {
  readonly primary: number
  readonly secondary: number
  readonly accentGlow: number
  readonly outlineInk: number
}

export interface CharacterRimLightSpec {
  /** 'theme' 表示自動承接當前場景主題環境邊光（如玩家騎士） */
  readonly mode: 'theme' | 'fixed'
  readonly fixedColor?: number
  readonly widthPx: number
  readonly alpha: number
}

export interface CharacterAnimationStateSpec {
  readonly name: string
  readonly frameCount: number
  readonly fps: number
  readonly loop: boolean
}

export interface LegacySheetData {
  /** 現行執行期載入路徑（相對 public/） */
  readonly spriteSrc: string
  /** 現行 PIXI.Assets alias */
  readonly assetAlias: string
  /** 現行顯示高度（相容階段維持既有一致性，Phase 2 切換至 targetDisplayHeight） */
  readonly legacyDisplayHeight: number
  /** 現行上列（normal / run）幀裁切 */
  readonly primaryFrames: readonly FrameRect[]
  /** 現行下列（nervous / attack）幀裁切 */
  readonly secondaryFrames: readonly FrameRect[]
  /** 原圖實際尺寸（供完整性驗證） */
  readonly sheetSize: readonly [number, number]
}

export interface CharacterManifestEntry {
  readonly id: string
  readonly role: CharacterRole
  readonly name: string
  readonly shortName: string
  /** Art Bible 體型級距（S / M / L / XL） */
  readonly tier: CharacterSizeTier
  /** Phase 2 正式動畫原型 */
  readonly rigType: CharacterRigType
  /** Phase 2 正式高解析度資產路徑（預留；未就緒前為 null 並走 legacy） */
  readonly modernAssetPath: string | null
  /** 現行執行期素材路徑（向後相容） */
  readonly sourceAsset: string
  /** Art Bible 760p 基準目標顯示高度（px） */
  readonly targetDisplayHeight: number
  /** 預期寬高比（W / H） */
  readonly aspectRatio: number
  /** 統一基準錨點：輪底／腳底正中心 (0.5, 1.0) */
  readonly anchor: Vec2
  /** 地面接觸基準線偏移（px，正式資產必須為 0） */
  readonly baselineOffsetPx: number
  /** 前緣偏移倍率（相對顯示寬度，用於 distance=0m 防重疊對齊） */
  readonly frontEdgeOffsetRatio: number
  /** 頭頂浮標相對高度倍率 */
  readonly labelAnchorYRatio: number
  readonly palette: CharacterPaletteSpec
  readonly rimLight: CharacterRimLightSpec
  /** 目標常態動作狀態清單 */
  readonly animationStates: readonly CharacterAnimationStateSpec[]
  /** 目標攻擊／特殊狀態清單 */
  readonly attackStates: readonly CharacterAnimationStateSpec[]
  /** 額外縮放倍率（預設 1.0） */
  readonly assetScale: number
  /** 是否為擬人化載具（三台車統一為 true） */
  readonly anthropomorphicVehicle?: boolean
  /** 現行相容 Sprite Sheet 資料（Single Source of Truth） */
  readonly legacy: LegacySheetData
}
