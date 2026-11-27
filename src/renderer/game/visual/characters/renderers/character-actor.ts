// Modern Mode 角色渲染與動畫統一介面（Pilot A / B / C 共用契約）
// 所有角色 Actor 皆為純視覺層：只讀遊戲狀態，絕不回寫 GameState 或修改物理／訓練邏輯。

import type * as PIXI from 'pixi.js'
import type { DogState } from '../../../game-state'
import type { LightingProfile, QualitySettings } from '../../visual-types'

export type RiderVisualState = 'cruise' | 'sprint' | 'danger'

export interface CharacterUpdateInput {
  readonly dt: number
  readonly elapsed: number
  /** 路面捲動速度（px/s），用於驅動車輪旋轉 */
  readonly roadSpeedPxPerSec: number
  /** 踏頻（RPM，無感測器時可為 0，由驅動器平滑 fallback） */
  readonly cadenceRpm: number
  /** 當前功率 / 目標功率（1.0 = 達標，>= 1.15 進入 Sprint） */
  readonly powerRatio: number
  /** 地形坡度（正＝上坡，負＝下坡） */
  readonly terrainGrade: number
  readonly isNervous: boolean
  readonly isDanger: boolean
  readonly dogState: DogState
  readonly quality: QualitySettings
  readonly lighting: LightingProfile
}

export interface ModernCharacterActor {
  readonly id: string
  readonly root: PIXI.Container
  /** 依 SafePlayArea 設定目標顯示高度（px），自動等比縮放並對齊地面基準線 anchor(0.5, 1.0) */
  setDisplayHeight(heightPx: number): void
  /** 回傳目前實際視覺高度（px），供 HUD 安全浮標定位使用 */
  getVisualHeight(): number
  /** 更新主題環境光（例如玩家騎士承接當前場景之動態 Rim Light） */
  applyLighting(lighting: LightingProfile): void
  /** 每幀更新動畫與特效（零每幀新建 DisplayObject） */
  update(input: CharacterUpdateInput): void
  /** 完整釋放容器與子節點資源（不破壞共用 Texture 快取） */
  destroy(): void
}
