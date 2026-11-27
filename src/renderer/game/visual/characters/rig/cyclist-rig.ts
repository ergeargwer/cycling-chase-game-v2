// Pilot A — Modern Mode Cyclist Rig（Container + Pivot + Sprite + 2-Bone IK）
//
// 座標系規範（Canonical Space）：
// - 原點 (0, 0) 位於前後輪觸地線的正中央（等同 anchor(0.5, 1.0)）
// - +X 為前進方向（向右），-Y 為向上
// - 預設規範總高 canonicalHeight = 460；透過 setDisplayHeight(px) 等比縮放
// - 嚴格只讀遊戲狀態，絕不回寫 GameState；嚴格僅用於 Modern Mode。

import * as PIXI from 'pixi.js'
import type { LightingProfile, Vec2 } from '../../visual-types'
import type {
  CharacterUpdateInput,
  ModernCharacterActor,
  RiderVisualState,
} from '../renderers/character-actor'
import type {
  LoadedPartTextures,
  ModernPartBundleSpec,
} from '../assets/modern-character-assets'
import { solveTwoBoneIK } from './ik-solver'

export const RIDER_MODERN_PARTS: ModernPartBundleSpec = {
  characterId: 'rider',
  parts: {
    frame: 'assets/characters/modern/rider/frame.png',
    wheel: 'assets/characters/modern/rider/wheel.png',
    torso: 'assets/characters/modern/rider/torso.png',
    headCruise: 'assets/characters/modern/rider/head_cruise.png',
    headSprint: 'assets/characters/modern/rider/head_sprint.png',
    headDanger: 'assets/characters/modern/rider/head_danger.png',
    upperLeg: 'assets/characters/modern/rider/upper_leg.png',
    lowerLeg: 'assets/characters/modern/rider/lower_leg.png',
    upperArm: 'assets/characters/modern/rider/upper_arm.png',
    forearm: 'assets/characters/modern/rider/forearm.png',
  },
}

/** CyclistRig 幾何與關節配置（皆在 Canonical Space，y=0 為地面） */
export interface CyclistRigLayout {
  readonly canonicalHeight: number
  readonly wheelRadius: number
  readonly rearWheel: Vec2
  readonly frontWheel: Vec2
  readonly crankCenter: Vec2
  readonly crankRadius: number
  readonly handlebarGrip: Vec2
  /** 車架中心定位與目標寬度 */
  readonly frameCenter: Vec2
  readonly frameTargetWidth: number
  /** 騎士軀幹髖關節（坐墊上方重心） */
  readonly hipJoint: Vec2
  readonly torsoTargetHeight: number
  /** 軀幹局部座標中，肩關節與頸關節相對 hipJoint 的偏移 */
  readonly shoulderOffsetFromHip: Vec2
  readonly neckOffsetFromHip: Vec2
  readonly headTargetHeight: number
  /** 2-Bone IK 肢體長度（大腿／小腿、上臂／前臂） */
  readonly thighLength: number
  readonly shinLength: number
  readonly upperArmLength: number
  readonly forearmLength: number
  readonly headlightPos: Vec2
  readonly taillightPos: Vec2
}

/** 依 1:4.5 專業公路車比例與實測拆件像素校準的標準佈局 */
export const DEFAULT_RIDER_RIG_LAYOUT: CyclistRigLayout = {
  canonicalHeight: 460,
  wheelRadius: 96,
  rearWheel: { x: -134, y: -96 },
  frontWheel: { x: 144, y: -96 },
  crankCenter: { x: -18, y: -94 },
  crankRadius: 38,
  handlebarGrip: { x: 124, y: -220 },
  frameCenter: { x: -2, y: -166 },
  frameTargetWidth: 338,
  hipJoint: { x: -72, y: -246 },
  torsoTargetHeight: 152,
  shoulderOffsetFromHip: { x: 54, y: -68 },
  neckOffsetFromHip: { x: 90, y: -76 },
  headTargetHeight: 104,
  thighLength: 96,
  shinLength: 104,
  upperArmLength: 74,
  forearmLength: 78,
  headlightPos: { x: 136, y: -224 },
  taillightPos: { x: -102, y: -248 },
}

export class CyclistRig implements ModernCharacterActor {
  readonly id: string
  readonly root = new PIXI.Container()

  private readonly layout: CyclistRigLayout
  private readonly rigRoot = new PIXI.Container()

  // 陰影與光影層
  private readonly shadowLayer = new PIXI.Container()
  private readonly shadowSoft = new PIXI.Graphics()
  private readonly shadowCore = new PIXI.Graphics()
  private readonly headlightCone = new PIXI.Graphics()
  private readonly taillightGlow = new PIXI.Graphics()
  private readonly rimGlow = new PIXI.Graphics()
  private readonly sprintLinesLayer = new PIXI.Container()
  private readonly sprintLines: PIXI.Graphics[] = []

  // 車體與輪組
  private readonly rearWheelSprite: PIXI.Sprite
  private readonly frontWheelSprite: PIXI.Sprite
  private readonly frameSprite: PIXI.Sprite
  private readonly farCrank = new PIXI.Graphics()
  private readonly nearCrank = new PIXI.Graphics()

  // 遠側肢體（置於車架後方，微暗增加立體層次）
  private readonly farThigh: PIXI.Sprite
  private readonly farShin: PIXI.Sprite
  private readonly farUpperArm: PIXI.Sprite
  private readonly farForearm: PIXI.Sprite

  // 軀幹與三種狀態頭部
  private readonly torsoContainer = new PIXI.Container()
  private readonly torsoSprite: PIXI.Sprite
  private readonly headContainer = new PIXI.Container()
  private readonly headCruise: PIXI.Sprite
  private readonly headSprint: PIXI.Sprite
  private readonly headDanger: PIXI.Sprite

  // 近側肢體（置於車架與軀幹前方）
  private readonly nearThigh: PIXI.Sprite
  private readonly nearShin: PIXI.Sprite
  private readonly nearUpperArm: PIXI.Sprite
  private readonly nearForearm: PIXI.Sprite

  // 動態狀態
  private displayHeightPx: number
  private wheelAngle = 0
  private crankAngle = 0.4
  private sprintBlend = 0
  private dangerBlend = 0
  private visualState: RiderVisualState = 'cruise'
  private rimColor = 0xffe4a0
  private rimAlpha = 0.55

  constructor(
    id: string,
    textures: LoadedPartTextures,
    initialDisplayHeight: number,
    layout: CyclistRigLayout = DEFAULT_RIDER_RIG_LAYOUT,
  ) {
    this.id = id
    this.layout = layout
    this.displayHeightPx = initialDisplayHeight

    this.root.addChild(this.shadowLayer, this.rigRoot)

    // 1. 雙層接觸陰影
    this.shadowSoft
      .ellipse(2, 2, 225, 22)
      .fill({ color: 0x05060c, alpha: 0.24 })
    this.shadowCore
      .ellipse(2, 1, 168, 10)
      .fill({ color: 0x020308, alpha: 0.52 })
    this.shadowLayer.addChild(this.shadowSoft, this.shadowCore)

    // 2. 衝刺氣流線（預先配置 6 條，零每幀建立）
    for (let i = 0; i < 6; i++) {
      const g = new PIXI.Graphics()
      const len = 70 + (i % 3) * 35
      g.moveTo(0, 0)
        .lineTo(-len, 0)
        .stroke({ color: 0x7dd3fc, width: 2.2, alpha: 0.55, cap: 'round' })
      g.x = -170 - (i % 2) * 30
      g.y = -340 + i * 48
      this.sprintLines.push(g)
      this.sprintLinesLayer.addChild(g)
    }
    this.sprintLinesLayer.alpha = 0
    this.sprintLinesLayer.blendMode = 'add'

    // 3. 遠側肢體
    const farTint = 0xbec5d4
    this.farUpperArm = this._makeLimbSprite(textures.upperArm, layout.upperArmLength * 1.20, 0.5, 0.16, farTint)
    this.farForearm = this._makeLimbSprite(textures.forearm, layout.forearmLength * 1.20, 0.5, 0.12, farTint)
    this.farThigh = this._makeLimbSprite(textures.upperLeg, layout.thighLength * 1.24, 0.5, 0.14, farTint)
    this.farShin = this._makeLimbSprite(textures.lowerLeg, layout.shinLength * 1.20, 0.44, 0.12, farTint)

    // 4. 遠側曲柄
    this._drawCrank(this.farCrank, 0x334155)
    this.farCrank.position.set(layout.crankCenter.x, layout.crankCenter.y)

    // 5. 車輪（共用同一張高解析度輪組貼圖）
    this.rearWheelSprite = this._makeWheelSprite(textures.wheel, layout.wheelRadius)
    this.rearWheelSprite.position.set(layout.rearWheel.x, layout.rearWheel.y)

    this.frontWheelSprite = this._makeWheelSprite(textures.wheel, layout.wheelRadius)
    this.frontWheelSprite.position.set(layout.frontWheel.x, layout.frontWheel.y)

    // 6. 單車車架
    this.frameSprite = new PIXI.Sprite(textures.frame)
    this.frameSprite.anchor.set(0.5, 0.5)
    const frameScale = layout.frameTargetWidth / Math.max(1, textures.frame.width)
    this.frameSprite.scale.set(frameScale)
    this.frameSprite.position.set(layout.frameCenter.x, layout.frameCenter.y)

    // 7. 騎士軀幹（以 hipJoint 為旋轉軸心）
    this.torsoContainer.position.set(layout.hipJoint.x, layout.hipJoint.y)
    this.torsoSprite = new PIXI.Sprite(textures.torso)
    this.torsoSprite.anchor.set(0.30, 0.72)
    const torsoScale = layout.torsoTargetHeight / Math.max(1, textures.torso.height)
    this.torsoSprite.scale.set(torsoScale)
    this.torsoContainer.addChild(this.torsoSprite)

    // 8. 騎士頭部（掛在 torsoContainer 內，確保頭盔與身體永不分離錯位）
    this.headContainer.position.set(
      layout.neckOffsetFromHip.x,
      layout.neckOffsetFromHip.y,
    )
    this.headCruise = this._makeHeadSprite(textures.headCruise, layout.headTargetHeight, 0.38, 0.82)
    this.headSprint = this._makeHeadSprite(textures.headSprint, layout.headTargetHeight, 0.38, 0.82)
    this.headDanger = this._makeHeadSprite(textures.headDanger, layout.headTargetHeight, 0.58, 0.82)
    this.headSprint.visible = false
    this.headDanger.visible = false
    this.headContainer.addChild(this.headCruise, this.headSprint, this.headDanger)
    this.torsoContainer.addChild(this.headContainer)

    // 9. 近側曲柄與近側肢體
    this._drawCrank(this.nearCrank, 0x64748b)
    this.nearCrank.position.set(layout.crankCenter.x, layout.crankCenter.y)

    this.nearThigh = this._makeLimbSprite(textures.upperLeg, layout.thighLength * 1.24, 0.5, 0.14, 0xffffff)
    this.nearShin = this._makeLimbSprite(textures.lowerLeg, layout.shinLength * 1.20, 0.44, 0.12, 0xffffff)
    this.nearUpperArm = this._makeLimbSprite(textures.upperArm, layout.upperArmLength * 1.20, 0.5, 0.16, 0xffffff)
    this.nearForearm = this._makeLimbSprite(textures.forearm, layout.forearmLength * 1.20, 0.5, 0.12, 0xffffff)

    // 10. 前車燈光錐、尾燈、動態主題 Rim Light 柔光
    this._buildLightingOverlays()

    // 嚴格前後層次（遠側肢體 → 輪組 → 車架 → 軀幹+頭 → 近側曲柄與近側肢體 → 光影特效）
    this.rigRoot.addChild(
      this.sprintLinesLayer,
      this.farUpperArm,
      this.farForearm,
      this.farCrank,
      this.farThigh,
      this.farShin,
      this.rearWheelSprite,
      this.frontWheelSprite,
      this.frameSprite,
      this.torsoContainer,
      this.nearCrank,
      this.nearThigh,
      this.nearShin,
      this.nearUpperArm,
      this.nearForearm,
      this.headlightCone,
      this.taillightGlow,
      this.rimGlow,
    )

    this.setDisplayHeight(initialDisplayHeight)
    this._solvePose(0)
  }

  private _makeWheelSprite(tex: PIXI.Texture, radius: number): PIXI.Sprite {
    const s = new PIXI.Sprite(tex)
    s.anchor.set(0.5, 0.5)
    const diam = radius * 2
    const scale = diam / Math.max(1, Math.max(tex.width, tex.height))
    s.scale.set(scale)
    return s
  }

  private _makeHeadSprite(
    tex: PIXI.Texture,
    targetH: number,
    ax: number,
    ay: number,
  ): PIXI.Sprite {
    const s = new PIXI.Sprite(tex)
    s.anchor.set(ax, ay)
    const scale = targetH / Math.max(1, tex.height)
    s.scale.set(scale)
    return s
  }

  private _makeLimbSprite(
    tex: PIXI.Texture,
    targetH: number,
    ax: number,
    ay: number,
    tint: number,
  ): PIXI.Sprite {
    const s = new PIXI.Sprite(tex)
    s.anchor.set(ax, ay)
    const scale = targetH / Math.max(1, tex.height)
    s.scale.set(scale)
    s.tint = tint
    return s
  }

  private _drawCrank(g: PIXI.Graphics, color: number): void {
    const r = this.layout.crankRadius
    g.roundRect(-4, -5, r + 8, 10, 4).fill({ color })
    g.roundRect(r - 7, -4, 16, 8, 2).fill({ color: 0x0f172a })
  }

  private _buildLightingOverlays(): void {
    const hl = this.layout.headlightPos
    this.headlightCone.position.set(hl.x, hl.y)
    // 三層疊加柔光錐（Additive，無 BlurFilter 負擔）
    this.headlightCone
      .poly([0, -6, 360, -48, 360, 124, 0, 8])
      .fill({ color: 0xe0f2fe, alpha: 0.06 })
    this.headlightCone
      .poly([0, -4, 240, -24, 240, 76, 0, 5])
      .fill({ color: 0xf8fafc, alpha: 0.09 })
    this.headlightCone
      .circle(0, 0, 10)
      .fill({ color: 0xffffff, alpha: 0.45 })
    this.headlightCone.blendMode = 'add'

    const tl = this.layout.taillightPos
    this.taillightGlow.position.set(tl.x, tl.y)
    this.taillightGlow.circle(0, 0, 18).fill({ color: 0xef4444, alpha: 0.22 })
    this.taillightGlow.circle(0, 0, 7).fill({ color: 0xfca5a5, alpha: 0.72 })
    this.taillightGlow.blendMode = 'add'

    // 動態主題環境邊光柔暈（置於騎士背部與頭盔頂緣）
    this.rimGlow.blendMode = 'add'
    this._redrawRimGlow()
  }

  private _redrawRimGlow(): void {
    this.rimGlow.clear()
    // 沿背脊與頭盔頂部繪製柔和環境邊光（僅顏色變化時重繪，非每幀）
    this.rimGlow
      .ellipse(-18, -328, 118, 26)
      .fill({ color: this.rimColor, alpha: this.rimAlpha * 0.14 })
    this.rimGlow
      .ellipse(54, -390, 54, 18)
      .fill({ color: this.rimColor, alpha: this.rimAlpha * 0.18 })
  }

  get state(): RiderVisualState {
    return this.visualState
  }

  setDisplayHeight(heightPx: number): void {
    this.displayHeightPx = Math.max(80, heightPx)
    const scale = this.displayHeightPx / this.layout.canonicalHeight
    this.rigRoot.scale.set(scale)
    this.shadowLayer.scale.set(scale)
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
    const { dt, elapsed, roadSpeedPxPerSec, cadenceRpm, powerRatio, isNervous, isDanger, quality, lighting } = input

    this.applyLighting(lighting)

    // 1. 決定視覺狀態（只讀既有狀態，不修改玩法）
    const nextState: RiderVisualState =
      isDanger || isNervous
        ? 'danger'
        : powerRatio >= 1.15
          ? 'sprint'
          : 'cruise'
    this.visualState = nextState

    // 平滑混合權重
    const blendRate = Math.min(1, dt * 7)
    const targetSprint = nextState === 'sprint' ? 1 : 0
    const targetDanger = nextState === 'danger' ? 1 : 0
    this.sprintBlend += (targetSprint - this.sprintBlend) * blendRate
    this.dangerBlend += (targetDanger - this.dangerBlend) * blendRate

    // 2. 車輪旋轉（依實際路面速度，換算 Canonical 輪半徑）
    const scale = Math.max(0.2, this.rigRoot.scale.x)
    const worldWheelRadiusPx = this.layout.wheelRadius * scale
    const angularVelWheel = Math.max(3.5, roadSpeedPxPerSec / Math.max(12, worldWheelRadiusPx))
    this.wheelAngle = (this.wheelAngle + angularVelWheel * dt) % (Math.PI * 2)
    this.rearWheelSprite.rotation = this.wheelAngle
    this.frontWheelSprite.rotation = this.wheelAngle

    // 3. 曲柄踩踏角速度（優先讀真實踏頻，無踏頻時依 powerRatio 平滑預設 72–108 RPM）
    const effectiveRpm =
      cadenceRpm > 10
        ? Math.max(40, Math.min(140, cadenceRpm))
        : Math.max(60, Math.min(115, 78 + (powerRatio - 1) * 32))
    const crankRadPerSec = (effectiveRpm / 60) * Math.PI * 2
    this.crankAngle = (this.crankAngle + crankRadPerSec * dt) % (Math.PI * 2)

    // 4. 求解軀幹、頭部與 2-Bone IK 四肢姿態
    this._solvePose(elapsed)

    // 5. 頭部表情切換
    this.headCruise.visible = nextState === 'cruise'
    this.headSprint.visible = nextState === 'sprint'
    this.headDanger.visible = nextState === 'danger'

    // 6. 畫質控制（ULTRA / HIGH / BALANCED / PERFORMANCE）
    this.shadowLayer.visible = quality.enableDynamicShadows
    const showGlows = quality.tier !== 'PERFORMANCE'
    this.headlightCone.visible = showGlows
    this.rimGlow.visible = showGlows

    // 尾燈：平時微亮，危險時急促閃爍
    this.taillightGlow.visible = true
    this.taillightGlow.alpha = isDanger
      ? 0.55 + 0.45 * Math.sin(elapsed * 14)
      : 0.55

    // 衝刺氣流線
    const showSprintFx = this.sprintBlend > 0.05 && quality.tier !== 'PERFORMANCE'
    this.sprintLinesLayer.visible = showSprintFx
    if (showSprintFx) {
      this.sprintLinesLayer.alpha = this.sprintBlend * 0.7
      for (let i = 0; i < this.sprintLines.length; i++) {
        const line = this.sprintLines[i]
        line.x = -165 - ((elapsed * 650 + i * 73) % 160)
      }
    }
  }

  private _solvePose(elapsed: number): void {
    const L = this.layout
    const sin2 = Math.sin(this.crankAngle * 2)

    // 身體隨踩踏產生自然微幅上下呼吸與衝刺前傾
    const bodyBobY = sin2 * (3.5 + this.sprintBlend * 5.0)
    const torsoLeanRad = this.sprintBlend * 0.14 + sin2 * (0.015 + this.sprintBlend * 0.03)
    const hipX = L.hipJoint.x + this.sprintBlend * 8
    const hipY = L.hipJoint.y + bodyBobY - this.sprintBlend * 6

    this.torsoContainer.position.set(hipX, hipY)
    this.torsoContainer.rotation = torsoLeanRad

    // 頭部微幅穩定補償（避免過度點頭）＋危險回頭小幅微震
    this.headContainer.rotation =
      -torsoLeanRad * 0.55 +
      (this.dangerBlend > 0.5 ? Math.sin(elapsed * 10) * 0.035 : 0)

    // 計算肩關節在 rigRoot 下的即時座標（供手臂 2-Bone IK 鎖定把手）
    const cosT = Math.cos(torsoLeanRad)
    const sinT = Math.sin(torsoLeanRad)
    const shoulderPos: Vec2 = {
      x: hipX + L.shoulderOffsetFromHip.x * cosT - L.shoulderOffsetFromHip.y * sinT,
      y: hipY + L.shoulderOffsetFromHip.x * sinT + L.shoulderOffsetFromHip.y * cosT,
    }

    // ── 近側腿 2-Bone IK（鎖定 nearPedal）──
    const nearPedal: Vec2 = {
      x: L.crankCenter.x + Math.cos(this.crankAngle) * L.crankRadius,
      y: L.crankCenter.y + Math.sin(this.crankAngle) * L.crankRadius,
    }
    this.nearCrank.rotation = this.crankAngle
    const nearLegIK = solveTwoBoneIK(
      { x: hipX, y: hipY },
      nearPedal,
      L.thighLength,
      L.shinLength,
      1, // 膝蓋向前（+X）彎曲
    )
    this.nearThigh.position.set(hipX, hipY)
    this.nearThigh.rotation = nearLegIK.upperAngle
    this.nearShin.position.set(nearLegIK.joint.x, nearLegIK.joint.y)
    this.nearShin.rotation = nearLegIK.lowerAngle

    // ── 遠側腿 2-Bone IK（相位差 π，鎖定 farPedal）──
    const farAngle = this.crankAngle + Math.PI
    const farPedal: Vec2 = {
      x: L.crankCenter.x + Math.cos(farAngle) * L.crankRadius,
      y: L.crankCenter.y + Math.sin(farAngle) * L.crankRadius,
    }
    this.farCrank.rotation = farAngle
    const farHip: Vec2 = { x: hipX + 6, y: hipY - 3 }
    const farLegIK = solveTwoBoneIK(
      farHip,
      farPedal,
      L.thighLength,
      L.shinLength,
      1,
    )
    this.farThigh.position.set(farHip.x, farHip.y)
    this.farThigh.rotation = farLegIK.upperAngle
    this.farShin.position.set(farLegIK.joint.x, farLegIK.joint.y)
    this.farShin.rotation = farLegIK.lowerAngle

    // ── 近側臂 2-Bone IK（鎖定 handlebarGrip，手肘微向後彎）──
    const nearArmIK = solveTwoBoneIK(
      shoulderPos,
      L.handlebarGrip,
      L.upperArmLength,
      L.forearmLength,
      -1, // 手肘向後（-X）微彎
    )
    this.nearUpperArm.position.set(shoulderPos.x, shoulderPos.y)
    this.nearUpperArm.rotation = nearArmIK.upperAngle
    this.nearForearm.position.set(nearArmIK.joint.x, nearArmIK.joint.y)
    this.nearForearm.rotation = nearArmIK.lowerAngle

    // ── 遠側臂 2-Bone IK（微偏移露出深度）──
    const farShoulder: Vec2 = { x: shoulderPos.x + 8, y: shoulderPos.y - 4 }
    const farGrip: Vec2 = { x: L.handlebarGrip.x + 6, y: L.handlebarGrip.y - 5 }
    const farArmIK = solveTwoBoneIK(
      farShoulder,
      farGrip,
      L.upperArmLength,
      L.forearmLength,
      -1,
    )
    this.farUpperArm.position.set(farShoulder.x, farShoulder.y)
    this.farUpperArm.rotation = farArmIK.upperAngle
    this.farForearm.position.set(farArmIK.joint.x, farArmIK.joint.y)
    this.farForearm.rotation = farArmIK.lowerAngle
  }

  destroy(): void {
    this.root.destroy({ children: true })
  }
}
