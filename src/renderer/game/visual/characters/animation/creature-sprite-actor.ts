// Pilot B — Modern Mode Creature Sprite Sheet Actor（PixiJS v8.19.0）
//
// 設計規格：
// - 支援獨立 Run（8 幀）與 Attack（4 幀）高解析度 Sprite Sheet 檔案
// - 統一固定格尺寸（cellWidth × cellHeight）與 anchor(0.5, 1.0) 地面基準線
// - Run ↔ Attack 切換時顯示高度 100% 鎖定不跳動
// - 內建雙層接觸陰影與動態主題 Rim Light（依 QualitySettings 分級控制）
// - 只讀遊戲狀態，絕不回寫 GameState 或修改追逐／攻擊觸發邏輯；僅用於 Modern Mode。

import * as PIXI from 'pixi.js'
import type { LightingProfile } from '../../visual-types'
import type {
  CharacterUpdateInput,
  ModernCharacterActor,
} from '../renderers/character-actor'
import type {
  LoadedPartTextures,
  ModernPartBundleSpec,
} from '../assets/modern-character-assets'

export interface CreatureSheetSpec {
  readonly characterId: string
  readonly cellWidth: number
  readonly cellHeight: number
  /** 格內角色視覺主體佔格高的比例（用於對齊 targetDisplayHeight） */
  readonly contentHeightRatio: number
  /** 格內腳底觸地基準線在格高中的比例（0..1，如 356/384 = 0.927），確保零浮空 */
  readonly baselineRatio: number
  readonly run: {
    readonly src: string
    readonly frames: number
    readonly cols: number
    readonly baseFps: number
    readonly loop: boolean
  }
  readonly attack: {
    readonly src: string
    readonly frames: number
    readonly cols: number
    readonly baseFps: number
    readonly loop: boolean
  }
}

export const SHIBA_SHEET_SPEC: CreatureSheetSpec = {
  characterId: 'shiba',
  cellWidth: 384,
  cellHeight: 384,
  contentHeightRatio: 220 / 384,
  baselineRatio: 356 / 384,
  run: {
    src: 'assets/characters/modern/shiba/run-sheet.png',
    frames: 8,
    cols: 4,
    baseFps: 13,
    loop: true,
  },
  attack: {
    src: 'assets/characters/modern/shiba/attack-sheet.png',
    frames: 4,
    cols: 4,
    baseFps: 11,
    loop: true,
  },
}

export const BEAR_SHEET_SPEC: CreatureSheetSpec = {
  characterId: 'bear',
  cellWidth: 384,
  cellHeight: 384,
  contentHeightRatio: 256 / 384,
  baselineRatio: 356 / 384,
  run: {
    src: 'assets/characters/modern/bear/run-sheet.png',
    frames: 8,
    cols: 4,
    baseFps: 11,
    loop: true,
  },
  attack: {
    src: 'assets/characters/modern/bear/attack-sheet.png',
    frames: 4,
    cols: 4,
    baseFps: 10,
    loop: true,
  },
}

export const ALIEN_SHEET_SPEC: CreatureSheetSpec = {
  characterId: 'alien',
  cellWidth: 384,
  cellHeight: 384,
  contentHeightRatio: 295 / 384,
  baselineRatio: 356 / 384,
  run: {
    src: 'assets/characters/modern/alien/run-sheet.png',
    frames: 8,
    cols: 4,
    baseFps: 12,
    loop: true,
  },
  attack: {
    src: 'assets/characters/modern/alien/attack-sheet.png',
    frames: 4,
    cols: 4,
    baseFps: 11,
    loop: true,
  },
}

export const GODZILLA_SHEET_SPEC: CreatureSheetSpec = {
  characterId: 'godzilla',
  cellWidth: 512,
  cellHeight: 384,
  contentHeightRatio: 300 / 384,
  baselineRatio: 356 / 384,
  run: {
    src: 'assets/characters/modern/godzilla/run-sheet.png',
    frames: 8,
    cols: 4,
    baseFps: 9.5,
    loop: true,
  },
  attack: {
    src: 'assets/characters/modern/godzilla/attack-sheet.png',
    frames: 4,
    cols: 4,
    baseFps: 10,
    loop: true,
  },
}

export const JIANGSHI_SHEET_SPEC: CreatureSheetSpec = {
  characterId: 'jiangshi',
  cellWidth: 512,
  cellHeight: 384,
  contentHeightRatio: 292 / 384,
  baselineRatio: 356 / 384,
  run: {
    src: 'assets/characters/modern/jiangshi/run-sheet.png',
    frames: 8,
    cols: 4,
    baseFps: 10,
    loop: true,
  },
  attack: {
    src: 'assets/characters/modern/jiangshi/attack-sheet.png',
    frames: 4,
    cols: 4,
    baseFps: 10,
    loop: true,
  },
}

export const FOODPANDA_SHEET_SPEC: CreatureSheetSpec = {
  characterId: 'foodpanda',
  cellWidth: 512,
  cellHeight: 384,
  contentHeightRatio: 296 / 384,
  baselineRatio: 356 / 384,
  run: {
    src: 'assets/characters/modern/foodpanda/run-sheet.png',
    frames: 8,
    cols: 4,
    baseFps: 12,
    loop: true,
  },
  attack: {
    src: 'assets/characters/modern/foodpanda/attack-sheet.png',
    frames: 4,
    cols: 4,
    baseFps: 11,
    loop: true,
  },
}

export const BIKINI_SHEET_SPEC: CreatureSheetSpec = {
  characterId: 'bikini',
  cellWidth: 512,
  cellHeight: 384,
  contentHeightRatio: 295 / 384,
  baselineRatio: 356 / 384,
  run: {
    src: 'assets/characters/modern/bikini/run-sheet.png',
    frames: 8,
    cols: 4,
    baseFps: 12,
    loop: true,
  },
  attack: {
    src: 'assets/characters/modern/bikini/attack-sheet.png',
    frames: 4,
    cols: 4,
    baseFps: 11,
    loop: true,
  },
}

export function createCreaturePartBundleSpec(spec: CreatureSheetSpec): ModernPartBundleSpec {
  return {
    characterId: spec.characterId,
    parts: {
      run: spec.run.src,
      attack: spec.attack.src,
    },
  }
}

export type CreatureAnimState = 'run' | 'attack'

export class CreatureSpriteActor implements ModernCharacterActor {
  readonly id: string
  readonly root = new PIXI.Container()

  private readonly spec: CreatureSheetSpec
  private readonly animSpeedMul: number
  private readonly shadowLayer = new PIXI.Container()
  private readonly shadowSoft = new PIXI.Graphics()
  private readonly shadowCore = new PIXI.Graphics()
  private readonly rimGlow = new PIXI.Graphics()
  private readonly runSprite: PIXI.AnimatedSprite
  private readonly attackSprite: PIXI.AnimatedSprite

  private displayHeightPx: number
  private animState: CreatureAnimState = 'run'
  private rimColor = 0xffe4a0
  private rimAlpha = 0.55

  constructor(
    spec: CreatureSheetSpec,
    textures: LoadedPartTextures,
    initialDisplayHeight: number,
    animSpeedMul: number = 1,
  ) {
    this.id = spec.characterId
    this.spec = spec
    this.animSpeedMul = animSpeedMul
    this.displayHeightPx = initialDisplayHeight

    // 1. 雙層地面接觸陰影
    const shadowHalfW = spec.cellWidth * 0.34
    this.shadowSoft
      .ellipse(0, 2, shadowHalfW * 1.28, 16)
      .fill({ color: 0x05060c, alpha: 0.24 })
    this.shadowCore
      .ellipse(0, 1, shadowHalfW * 0.92, 8)
      .fill({ color: 0x020308, alpha: 0.50 })
    this.shadowLayer.addChild(this.shadowSoft, this.shadowCore)

    // 2. 切割統一格尺寸的 Run (8f) 與 Attack (4f) 幀序列
    const runFrames = this._sliceGrid(
      textures.run,
      spec.run.frames,
      spec.run.cols,
      spec.cellWidth,
      spec.cellHeight,
    )
    const atkFrames = this._sliceGrid(
      textures.attack,
      spec.attack.frames,
      spec.attack.cols,
      spec.cellWidth,
      spec.cellHeight,
    )

    this.runSprite = new PIXI.AnimatedSprite(runFrames)
    this.attackSprite = new PIXI.AnimatedSprite(atkFrames)

    for (const s of [this.runSprite, this.attackSprite]) {
      s.anchor.set(0.5, spec.baselineRatio)
      s.position.set(0, 0)
    }
    this.runSprite.loop = spec.run.loop
    this.runSprite.animationSpeed = (spec.run.baseFps / 60) * animSpeedMul
    this.runSprite.play()

    this.attackSprite.loop = spec.attack.loop
    this.attackSprite.animationSpeed = (spec.attack.baseFps / 60) * animSpeedMul
    this.attackSprite.visible = false
    this.attackSprite.play()

    // 3. 動態主題 Rim Light 柔暈
    this.rimGlow.blendMode = 'add'
    this._redrawRimGlow()

    this.root.addChild(
      this.shadowLayer,
      this.runSprite,
      this.attackSprite,
      this.rimGlow,
    )

    this.setDisplayHeight(initialDisplayHeight)
  }

  private _sliceGrid(
    sheet: PIXI.Texture,
    frameCount: number,
    cols: number,
    cellW: number,
    cellH: number,
  ): PIXI.Texture[] {
    const out: PIXI.Texture[] = []
    for (let i = 0; i < frameCount; i++) {
      const col = i % cols
      const row = Math.floor(i / cols)
      out.push(
        new PIXI.Texture({
          source: sheet.source,
          frame: new PIXI.Rectangle(col * cellW, row * cellH, cellW, cellH),
        }),
      )
    }
    return out
  }

  private _redrawRimGlow(): void {
    const h = this.spec.cellHeight * this.spec.contentHeightRatio
    const w = this.spec.cellWidth * 0.34
    this.rimGlow.clear()
    this.rimGlow
      .ellipse(0, -h * 0.72, w, h * 0.16)
      .fill({ color: this.rimColor, alpha: this.rimAlpha * 0.16 })
  }

  get state(): CreatureAnimState {
    return this.animState
  }

  setAnimState(next: CreatureAnimState): void {
    if (this.animState === next) return
    this.animState = next
    const isAtk = next === 'attack'
    this.runSprite.visible = !isAtk
    this.attackSprite.visible = isAtk
    if (isAtk) {
      this.attackSprite.gotoAndPlay(0)
    } else {
      this.runSprite.gotoAndPlay(0)
    }
  }

  setDisplayHeight(heightPx: number): void {
    this.displayHeightPx = Math.max(60, heightPx)
    const effectiveContentH = this.spec.cellHeight * this.spec.contentHeightRatio
    const scale = this.displayHeightPx / Math.max(1, effectiveContentH)
    this.runSprite.scale.set(scale)
    this.attackSprite.scale.set(scale)
    this.shadowLayer.scale.set(scale)
    this.rimGlow.scale.set(scale)
  }

  getVisualHeight(): number {
    return this.displayHeightPx
  }

  applyLighting(lighting: LightingProfile): void {
    if (
      this.rimColor !== lighting.rimLightColor ||
      Math.abs(this.rimAlpha - lighting.rimLightAlpha) > 0.01
    ) {
      this.rimColor = lighting.rimLightColor
      this.rimAlpha = lighting.rimLightAlpha
      this._redrawRimGlow()
    }
    this.shadowCore.alpha = lighting.contactShadowCoreAlpha
    this.shadowSoft.alpha = lighting.contactShadowSoftAlpha
  }

  update(input: CharacterUpdateInput): void {
    const { dogState, isDanger, isNervous, elapsed, quality, lighting } = input
    this.applyLighting(lighting)

    // 依既有狀態調整播放速度（Run / Attack 切換由呼叫端沿用既有觸發條件呼叫 setAnimState）
    let speedFactor = 1.0
    if (dogState === 'returning') speedFactor = 1.55
    else if (dogState === 'retreating') speedFactor = 1.3
    else if (isDanger) speedFactor = 1.35
    else if (isNervous) speedFactor = 1.18

    this.runSprite.animationSpeed = (this.spec.run.baseFps / 60) * this.animSpeedMul * speedFactor
    this.attackSprite.animationSpeed = (this.spec.attack.baseFps / 60) * this.animSpeedMul * speedFactor

    // 危險逼近時僅極微幅（±2%）視覺呼吸感，不破壞基準線
    const pulse = isDanger ? 1 + Math.sin(elapsed * 8) * 0.02 : 1
    const baseScale = this.displayHeightPx / Math.max(1, this.spec.cellHeight * this.spec.contentHeightRatio)
    this.runSprite.scale.set(baseScale * pulse)
    this.attackSprite.scale.set(baseScale * pulse)

    // 畫質分級控制
    this.shadowLayer.visible = quality.enableDynamicShadows
    this.rimGlow.visible = quality.tier !== 'PERFORMANCE'
  }

  destroy(): void {
    this.root.destroy({ children: true })
  }
}
