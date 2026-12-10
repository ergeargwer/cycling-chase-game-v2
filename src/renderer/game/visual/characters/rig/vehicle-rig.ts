// Pilot C — Modern Mode Vehicle Rig（PixiJS v8.19.0）
//
// 座標系規範（Canonical Space）：
// - 原點 (0, 0) 位於前後輪觸地線中點（等同 anchor(0.5, 1.0)）
// - +X 為前進方向（向右），-Y 為向上
// - 固定容量 PixiJS v8 ParticleContainer 排氣煙霧回收池（零每幀新建物件）
// - 嚴格只讀遊戲狀態，絕不回寫 GameState；嚴格僅用於 Modern Mode。

import * as PIXI from 'pixi.js'
import type { LightingProfile, QualityTier, Vec2 } from '../../visual-types'
import type {
  CharacterUpdateInput,
  ModernCharacterActor,
} from '../renderers/character-actor'
import type {
  LoadedPartTextures,
  ModernPartBundleSpec,
} from '../assets/modern-character-assets'

export type VehicleVisualState = 'chase' | 'aggressive'
export type VehicleBeaconMode = 'amber_single' | 'red_blue_alternating' | 'none'
export type VehicleParticleMode = 'exhaust_smoke' | 'water_cannon' | 'none'
export type VehicleAttachmentMode = 'dump_bed' | 'turret_recoil' | 'none'

export const DUMPTRUCK_MODERN_PARTS: ModernPartBundleSpec = {
  characterId: 'dumptruck',
  parts: {
    chassisChase: 'assets/characters/modern/dumptruck/chassis_chase.png',
    chassisAggressive: 'assets/characters/modern/dumptruck/chassis_aggressive.png',
    dumpBed: 'assets/characters/modern/dumptruck/dump_bed.png',
    wheel: 'assets/characters/modern/dumptruck/wheel.png',
    smokePuff: 'assets/characters/modern/dumptruck/smoke_puff.png',
  },
}

export const FIRETRUCK_MODERN_PARTS: ModernPartBundleSpec = {
  characterId: 'firetruck',
  parts: {
    chassisChase: 'assets/characters/modern/firetruck/chassis_chase.png',
    chassisAggressive: 'assets/characters/modern/firetruck/chassis_aggressive.png',
    dumpBed: 'assets/characters/modern/firetruck/turret.png',
    wheel: 'assets/characters/modern/firetruck/wheel.png',
    smokePuff: 'assets/characters/modern/firetruck/water_spray.png',
  },
}

export const AMBULANCE_MODERN_PARTS: ModernPartBundleSpec = {
  characterId: 'ambulance',
  parts: {
    chassisChase: 'assets/characters/modern/ambulance/chassis_chase.png',
    chassisAggressive: 'assets/characters/modern/ambulance/chassis_aggressive.png',
    wheel: 'assets/characters/modern/ambulance/wheel.png',
  },
}

export const REDLADY_MODERN_PARTS: ModernPartBundleSpec = {
  characterId: 'redlady',
  parts: {
    chassisChase: 'assets/characters/modern/redlady/chassis_chase.png',
    chassisAggressive: 'assets/characters/modern/redlady/chassis_aggressive.png',
    wheel: 'assets/characters/modern/redlady/wheel.png',
  },
}

export const GRANDMA_MODERN_PARTS: ModernPartBundleSpec = {
  characterId: 'grandma',
  parts: {
    chassisChase: 'assets/characters/modern/grandma/chassis_chase.png',
    chassisAggressive: 'assets/characters/modern/grandma/chassis_aggressive.png',
    wheel: 'assets/characters/modern/grandma/wheel.png',
  },
}

export const BEAR_MODERN_PARTS: ModernPartBundleSpec = {
  characterId: 'bear',
  parts: {
    chassisChase: 'assets/characters/modern/bear/chassis_chase.png',
    chassisChasePush: 'assets/characters/modern/bear/chassis_chase_push.png',
    chassisChaseGlide: 'assets/characters/modern/bear/chassis_chase_glide.png',
    chassisAggressive: 'assets/characters/modern/bear/chassis_aggressive.png',
    wheel: 'assets/characters/modern/bear/wheel.png',
  },
}

export const FOODPANDA_MODERN_PARTS: ModernPartBundleSpec = {
  characterId: 'foodpanda',
  parts: {
    chassisChase: 'assets/characters/modern/foodpanda/chassis_chase.png',
    chassisChaseAlt: 'assets/characters/modern/foodpanda/chassis_chase_alt.png',
    chassisAggressive: 'assets/characters/modern/foodpanda/chassis_aggressive.png',
    wheel: 'assets/characters/modern/foodpanda/wheel.png',
  },
}

/** 依畫質層級決定粒子池上限（角色本身四種畫質皆維持完整解析度） */
export const VEHICLE_EXHAUST_BUDGET: Record<QualityTier, number> = {
  ULTRA: 24,
  HIGH: 16,
  BALANCED: 8,
  PERFORMANCE: 0,
}

export const MAX_VEHICLE_EXHAUST_POOL = 24

export interface VehicleRigLayout {
  readonly canonicalHeight: number
  readonly wheelRadius: number
  /** wheel.png 中實際輪胎直徑佔貼圖寬高的比例（保留旋轉安全 padding） */
  readonly wheelContentRatio: number
  readonly rearWheel: Vec2
  readonly frontWheel: Vec2
  /** chassis 圖片對齊原點 (0,0) 之偏移 */
  readonly chassisPos: Vec2
  readonly chassisTargetWidth: number
  /** 附屬結構（砂石貨斗／車頂水砲等）在 bodyPivot 下之樞紐位置 */
  readonly dumpBedPivot: Vec2
  readonly dumpBedTargetWidth: number
  readonly dumpBedAnchorY: number
  /** 粒子發射點（排氣管頂端／水砲噴嘴，位於 bodyPivot 局部座標中） */
  readonly exhaustTip: Vec2
  /** 車頭大燈發射點 */
  readonly headlightPos: Vec2
  /** 車頂警示燈中心點 */
  readonly beaconPos: Vec2
  /** 車頂警示燈模式（預設琥珀單燈；消防車／救護車採紅藍交替） */
  readonly beaconMode?: VehicleBeaconMode
  /** 固定容量粒子池行為模式（預設柴油排煙；消防車為 AGGRESSIVE 高壓噴水柱） */
  readonly particleMode?: VehicleParticleMode
  /** 附屬部件動態模式（預設貨斗微震；消防車為水砲後座力微震） */
  readonly attachmentMode?: VehicleAttachmentMode
  /** 車輪是否繪製於車體後方（適用於粉紅淑女車等前叉／鏈蓋位於輪前的載具） */
  readonly wheelsBehindBody?: boolean
  /** 是否啟用車頭遠光燈光錐（預設 true；無車燈單車為 false） */
  readonly enableHeadlight?: boolean
}

/** 依 Hero Reference (dumptruck_concept_hero_v2) 與四邊 >=16px 安全留白實測校準的標準佈局 */
export const DEFAULT_DUMPTRUCK_LAYOUT: VehicleRigLayout = {
  canonicalHeight: 460,
  wheelRadius: 80.0,
  wheelContentRatio: 228 / 256,
  rearWheel: { x: -202.5, y: -80.5 },
  frontWheel: { x: 164.5, y: -81.5 },
  chassisPos: { x: 0, y: 16 },
  chassisTargetWidth: 752,
  dumpBedPivot: { x: -158.5, y: -182.0 },
  dumpBedTargetWidth: 435,
  dumpBedAnchorY: 0.9479,
  exhaustTip: { x: 58, y: -442 },
  headlightPos: { x: 318, y: -140 },
  beaconPos: { x: 195, y: -406 },
  beaconMode: 'amber_single',
  particleMode: 'exhaust_smoke',
  attachmentMode: 'dump_bed',
}

/** Phase 3A — 依 Firetruck Hero Reference 與四邊 >=16px 安全留白實測校準的標準佈局 */
export const FIRETRUCK_LAYOUT: VehicleRigLayout = {
  canonicalHeight: 460,
  wheelRadius: 76.9,
  wheelContentRatio: 216 / 256,
  rearWheel: { x: -194.4, y: -74.9 },
  frontWheel: { x: 160.9, y: -79.7 },
  chassisPos: { x: 0, y: 16 },
  chassisTargetWidth: 816,
  dumpBedPivot: { x: 168.9, y: -384.1 },
  dumpBedTargetWidth: 250,
  dumpBedAnchorY: 0.8519,
  exhaustTip: { x: 278, y: -436 },
  headlightPos: { x: 333, y: -166 },
  beaconPos: { x: 254, y: -372 },
  beaconMode: 'red_blue_alternating',
  particleMode: 'water_cannon',
  attachmentMode: 'turret_recoil',
}

/** Phase 3B — 依 Ambulance Hero Reference 與四邊 >=16px 安全留白實測校準的標準佈局 */
export const AMBULANCE_LAYOUT: VehicleRigLayout = {
  canonicalHeight: 460,
  wheelRadius: 66.0,
  wheelContentRatio: 216 / 256,
  rearWheel: { x: -249.4, y: -66.0 },
  frontWheel: { x: 264.2, y: -66.0 },
  chassisPos: { x: 0, y: 16 },
  chassisTargetWidth: 849,
  dumpBedPivot: { x: 0, y: 0 },
  dumpBedTargetWidth: 1,
  dumpBedAnchorY: 0.5,
  exhaustTip: { x: 0, y: 0 },
  headlightPos: { x: 371, y: -170 },
  beaconPos: { x: 96, y: -408 },
  beaconMode: 'red_blue_alternating',
  particleMode: 'none',
  attachmentMode: 'none',
}

/** Phase 3I — 依 Redlady（粉紅淑女車猛鬼紅衣小姐）Hero Reference 實測校準的標準佈局 */
export const REDLADY_LAYOUT: VehicleRigLayout = {
  canonicalHeight: 460,
  wheelRadius: 84.2,
  wheelContentRatio: 224 / 256,
  rearWheel: { x: -120.2, y: -84.0 },
  frontWheel: { x: 158.9, y: -84.5 },
  chassisPos: { x: 0, y: 16 },
  chassisTargetWidth: 541,
  dumpBedPivot: { x: 0, y: 0 },
  dumpBedTargetWidth: 1,
  dumpBedAnchorY: 0.5,
  exhaustTip: { x: 0, y: 0 },
  headlightPos: { x: 0, y: 0 },
  beaconPos: { x: 0, y: 0 },
  beaconMode: 'none',
  particleMode: 'none',
  attachmentMode: 'none',
  wheelsBehindBody: true,
  enableHeadlight: false,
}

/** Phase 3J — 依 Grandma（電動助行車飆速阿嬤）Hero Reference 實測校準的標準佈局 */
export const GRANDMA_LAYOUT: VehicleRigLayout = {
  canonicalHeight: 460,
  wheelRadius: 52.1,
  wheelContentRatio: 224 / 256,
  rearWheel: { x: -163.1, y: -52.1 },
  frontWheel: { x: 136.4, y: -52.1 },
  chassisPos: { x: 0, y: 16 },
  chassisTargetWidth: 491,
  dumpBedPivot: { x: 0, y: 0 },
  dumpBedTargetWidth: 1,
  dumpBedAnchorY: 0.5,
  exhaustTip: { x: 0, y: 0 },
  headlightPos: { x: 154.2, y: -132.8 },
  beaconPos: { x: 0, y: 0 },
  beaconMode: 'none',
  particleMode: 'none',
  attachmentMode: 'none',
  wheelsBehindBody: true,
  enableHeadlight: true,
}

/** 台灣黑熊滑板車（茄芷袋＋台啤造型瓶，三動作循環）Hero Reference 實測校準佈局 */
export const BEAR_SCOOTER_LAYOUT: VehicleRigLayout = {
  canonicalHeight: 460,
  wheelRadius: 26.3,
  wheelContentRatio: 224 / 256,
  rearWheel: { x: -51.1, y: -26.4 },
  frontWheel: { x: 161.5, y: -26.4 },
  chassisPos: { x: 0, y: 15.5 },
  chassisTargetWidth: 402.0,
  dumpBedPivot: { x: 0, y: 0 },
  dumpBedTargetWidth: 1,
  dumpBedAnchorY: 0.5,
  exhaustTip: { x: 0, y: 0 },
  headlightPos: { x: 0, y: 0 },
  beaconPos: { x: 0, y: 0 },
  beaconMode: 'none',
  particleMode: 'none',
  attachmentMode: 'none',
  wheelsBehindBody: true,
  enableHeadlight: false,
}

/** Foodpanda 外送員（SYM 4MICA 商用機車＋後座方形粉紅外送箱）Hero Reference 實測校準佈局 */
export const FOODPANDA_4MICA_LAYOUT: VehicleRigLayout = {
  canonicalHeight: 460,
  wheelRadius: 65.7,
  wheelContentRatio: 224 / 256,
  rearWheel: { x: -175.8, y: -65.7 },
  frontWheel: { x: 206.4, y: -65.7 },
  chassisPos: { x: 0, y: 15.6 },
  chassisTargetWidth: 573.4,
  dumpBedPivot: { x: 0, y: 0 },
  dumpBedTargetWidth: 1,
  dumpBedAnchorY: 0.5,
  exhaustTip: { x: 0, y: 0 },
  headlightPos: { x: 212.7, y: -213.5 },
  beaconPos: { x: 0, y: 0 },
  beaconMode: 'none',
  particleMode: 'none',
  attachmentMode: 'none',
  wheelsBehindBody: true,
  enableHeadlight: true,
}

interface ExhaustParticleSlot {
  readonly particle: PIXI.Particle
  active: boolean
  life: number
  maxLife: number
  vx: number
  vy: number
  rotSpeed: number
  startScale: number
  endScale: number
}

export class VehicleRig implements ModernCharacterActor {
  readonly id: string
  readonly root = new PIXI.Container()

  private readonly layout: VehicleRigLayout
  private readonly rigRoot = new PIXI.Container()
  private readonly shadowLayer = new PIXI.Container()
  private readonly shadowSoft = new PIXI.Graphics()
  private readonly shadowCore = new PIXI.Graphics()

  // 獨立車體震動層 + 貨斗獨立重量微震容器
  private readonly bodyPivot = new PIXI.Container()
  private readonly dumpBedContainer = new PIXI.Container()
  private readonly dumpBedSprite: PIXI.Sprite
  private readonly chassisChaseSprite: PIXI.Sprite
  private readonly chassisAggressiveSprite: PIXI.Sprite
  private readonly chassisChaseCycle: PIXI.Texture[]
  private chaseAnimPhase = 0
  private lastChaseFrameIdx = 0

  // 獨立旋轉輪組
  private readonly wheelLayer = new PIXI.Container()
  private readonly rearWheelSprite: PIXI.Sprite
  private readonly frontWheelSprite: PIXI.Sprite

  // 燈光與動態邊光（全部預先建立，零每幀重建）
  private readonly headlightCone = new PIXI.Graphics()
  private readonly beaconGlow = new PIXI.Graphics()
  private readonly beaconGlowAlt = new PIXI.Graphics()
  private readonly rimGlow = new PIXI.Graphics()
  private readonly beaconMode: VehicleBeaconMode
  private readonly particleMode: VehicleParticleMode
  private readonly attachmentMode: VehicleAttachmentMode

  // PixiJS v8 ParticleContainer 固定容量排氣煙霧回收池
  private readonly exhaustContainer: PIXI.ParticleContainer
  private readonly exhaustPool: ExhaustParticleSlot[] = []
  private exhaustSpawnAccum = 0

  private displayHeightPx: number
  private wheelAngle = 0
  private vehicleState: VehicleVisualState = 'chase'
  private rimColor = 0xfbbf24
  private rimAlpha = 0.65

  constructor(
    id: string,
    textures: LoadedPartTextures,
    initialDisplayHeight: number,
    layout: VehicleRigLayout = DEFAULT_DUMPTRUCK_LAYOUT,
  ) {
    this.id = id
    this.layout = layout
    this.displayHeightPx = initialDisplayHeight
    this.beaconMode = layout.beaconMode ?? 'amber_single'
    this.particleMode = layout.particleMode ?? 'exhaust_smoke'
    this.attachmentMode = layout.attachmentMode ?? 'dump_bed'

    const baseChaseTex = textures.chassisChase ?? PIXI.Texture.WHITE
    if (textures.chassisChasePush && textures.chassisChaseGlide) {
      // 滑板車自然節奏：單腳著地蹬推 -> 後腳抬離 -> 雙腳站立滑行（短暫保持）
      this.chassisChaseCycle = [
        textures.chassisChasePush,
        baseChaseTex,
        textures.chassisChaseGlide,
        textures.chassisChaseGlide,
      ]
    } else if (textures.chassisChaseAlt) {
      // 雙幀急趕循環（如 SYM 4MICA 外送員：常態急趕 <-> 手機導航超時閃紅／催油門）
      this.chassisChaseCycle = [baseChaseTex, textures.chassisChaseAlt]
    } else {
      this.chassisChaseCycle = [baseChaseTex]
    }

    // 1. 雙層重型接觸陰影
    this.shadowSoft
      .ellipse(-6, 4, 340, 28)
      .fill({ color: 0x05060c, alpha: 0.28 })
    this.shadowCore
      .ellipse(-6, 2, 275, 13)
      .fill({ color: 0x020308, alpha: 0.58 })
    this.shadowLayer.addChild(this.shadowSoft, this.shadowCore)

    // 2. 排氣煙霧粒子回收池（PixiJS v8 ParticleContainer API，置於車體後方）
    this.exhaustContainer = new PIXI.ParticleContainer({
      dynamicProperties: {
        position: true,
        scale: true,
        rotation: true,
        color: true,
      },
    })
    for (let i = 0; i < MAX_VEHICLE_EXHAUST_POOL; i++) {
      const p = new PIXI.Particle({
        texture: textures.smokePuff ?? PIXI.Texture.EMPTY,
        x: layout.exhaustTip.x,
        y: layout.exhaustTip.y,
        scaleX: 0.01,
        scaleY: 0.01,
        rotation: 0,
        alpha: 0,
        anchorX: 0.5,
        anchorY: 0.5,
      })
      this.exhaustContainer.addParticle(p)
      this.exhaustPool.push({
        particle: p,
        active: false,
        life: 0,
        maxLife: 1,
        vx: 0,
        vy: 0,
        rotSpeed: 0,
        startScale: 0.25,
        endScale: 0.95,
      })
    }

    // 3. 獨立附屬結構（貨斗／車頂水砲；無附屬件時隱藏）
    this.dumpBedContainer.position.set(layout.dumpBedPivot.x, layout.dumpBedPivot.y)
    this.dumpBedSprite = new PIXI.Sprite(textures.dumpBed ?? PIXI.Texture.EMPTY)
    this.dumpBedSprite.anchor.set(0.5, layout.dumpBedAnchorY)
    const bedScale = layout.dumpBedTargetWidth / Math.max(1, this.dumpBedSprite.texture.width)
    this.dumpBedSprite.scale.set(bedScale)
    this.dumpBedContainer.addChild(this.dumpBedSprite)
    this.dumpBedContainer.visible = this.attachmentMode !== 'none' && Boolean(textures.dumpBed)

    // 4. 雙表情車體底盤（像素級 100% 輪廓對齊，僅切換 visible）
    const chassisScale = layout.chassisTargetWidth / Math.max(1, textures.chassisChase.width)
    this.chassisChaseSprite = new PIXI.Sprite(textures.chassisChase)
    this.chassisChaseSprite.anchor.set(0.5, 1)
    this.chassisChaseSprite.scale.set(chassisScale)
    this.chassisChaseSprite.position.set(layout.chassisPos.x, layout.chassisPos.y)

    this.chassisAggressiveSprite = new PIXI.Sprite(textures.chassisAggressive)
    this.chassisAggressiveSprite.anchor.set(0.5, 1)
    this.chassisAggressiveSprite.scale.set(chassisScale)
    this.chassisAggressiveSprite.position.set(layout.chassisPos.x, layout.chassisPos.y)
    this.chassisAggressiveSprite.visible = false

    // 5. 燈光與動態 Rim Light
    this._buildLightingOverlays()

    if (this.beaconMode === 'red_blue_alternating') {
      this.bodyPivot.addChild(
        this.dumpBedContainer,
        this.chassisChaseSprite,
        this.chassisAggressiveSprite,
        this.headlightCone,
        this.beaconGlow,
        this.beaconGlowAlt,
        this.rimGlow,
      )
    } else {
      this.bodyPivot.addChild(
        this.dumpBedContainer,
        this.chassisChaseSprite,
        this.chassisAggressiveSprite,
        this.headlightCone,
        this.beaconGlow,
        this.rimGlow,
      )
    }

    // 6. 獨立旋轉前後輪（共用單張 256×256 正圓 wheel.png，圓心精確對齊）
    this.rearWheelSprite = this._makeWheelSprite(textures.wheel, layout.wheelRadius)
    this.rearWheelSprite.position.set(layout.rearWheel.x, layout.rearWheel.y)

    this.frontWheelSprite = this._makeWheelSprite(textures.wheel, layout.wheelRadius)
    this.frontWheelSprite.position.set(layout.frontWheel.x, layout.frontWheel.y)

    this.wheelLayer.addChild(this.rearWheelSprite, this.frontWheelSprite)

    if (this.particleMode === 'water_cannon') {
      this.rigRoot.addChild(
        this.bodyPivot,
        this.wheelLayer,
        this.exhaustContainer,
      )
    } else if (layout.wheelsBehindBody) {
      this.rigRoot.addChild(
        this.exhaustContainer,
        this.wheelLayer,
        this.bodyPivot,
      )
    } else {
      this.rigRoot.addChild(
        this.exhaustContainer,
        this.bodyPivot,
        this.wheelLayer,
      )
    }
    this.root.addChild(this.shadowLayer, this.rigRoot)

    this.setDisplayHeight(initialDisplayHeight)
  }

  private _makeWheelSprite(tex: PIXI.Texture, radius: number): PIXI.Sprite {
    const s = new PIXI.Sprite(tex)
    s.anchor.set(0.5, 0.5)
    // 依 wheelContentRatio 補償安全留白，使實際輪胎半徑精準等於 radius
    const spriteDiam = (radius * 2) / Math.max(0.1, this.layout.wheelContentRatio)
    const scale = spriteDiam / Math.max(1, Math.max(tex.width, tex.height))
    s.scale.set(scale)
    return s
  }

  private _buildLightingOverlays(): void {
    const hl = this.layout.headlightPos
    this.headlightCone.position.set(hl.x, hl.y)
    // 三層暖白遠光燈光錐（Additive，零 BlurFilter 負擔）
    this.headlightCone
      .poly([0, -14, 480, -82, 480, 170, 0, 20])
      .fill({ color: 0xfef08a, alpha: 0.06 })
    this.headlightCone
      .poly([0, -8, 320, -40, 320, 108, 0, 12])
      .fill({ color: 0xfffbeb, alpha: 0.11 })
    this.headlightCone
      .circle(0, 0, 18)
      .fill({ color: 0xffffff, alpha: 0.55 })
    this.headlightCone.blendMode = 'add'

    const bc = this.layout.beaconPos
    if (this.beaconMode === 'red_blue_alternating') {
      // 紅藍雙色交替緊急警示燈（左紅右藍）
      this.beaconGlow.position.set(bc.x - 16, bc.y)
      this.beaconGlow.circle(0, 0, 54).fill({ color: 0xef4444, alpha: 0.22 })
      this.beaconGlow.circle(0, 0, 26).fill({ color: 0xf87171, alpha: 0.44 })
      this.beaconGlow.circle(0, 0, 11).fill({ color: 0xffffff, alpha: 0.78 })
      this.beaconGlow.blendMode = 'add'

      this.beaconGlowAlt.position.set(bc.x + 16, bc.y)
      this.beaconGlowAlt.circle(0, 0, 54).fill({ color: 0x3b82f6, alpha: 0.22 })
      this.beaconGlowAlt.circle(0, 0, 26).fill({ color: 0x60a5fa, alpha: 0.44 })
      this.beaconGlowAlt.circle(0, 0, 11).fill({ color: 0xffffff, alpha: 0.78 })
      this.beaconGlowAlt.blendMode = 'add'
    } else {
      this.beaconGlow.position.set(bc.x, bc.y)
      this.beaconGlow.circle(0, 0, 58).fill({ color: 0xf97316, alpha: 0.16 })
      this.beaconGlow.circle(0, 0, 30).fill({ color: 0xfbbf24, alpha: 0.34 })
      this.beaconGlow.circle(0, 0, 12).fill({ color: 0xfffbeb, alpha: 0.72 })
      this.beaconGlow.blendMode = 'add'
    }

    this.rimGlow.blendMode = 'add'
    this._redrawRimGlow()
  }

  private _redrawRimGlow(): void {
    this.rimGlow.clear()
    this.rimGlow
      .ellipse(-90, -352, 180, 26)
      .fill({ color: this.rimColor, alpha: this.rimAlpha * 0.13 })
    this.rimGlow
      .ellipse(175, -356, 86, 20)
      .fill({ color: this.rimColor, alpha: this.rimAlpha * 0.17 })
  }

  get state(): VehicleVisualState {
    return this.vehicleState
  }

  get activeExhaustCount(): number {
    let n = 0
    for (const s of this.exhaustPool) if (s.active) n++
    return n
  }

  get maxExhaustPoolCapacity(): number {
    return this.exhaustPool.length
  }

  setVehicleState(next: VehicleVisualState): void {
    if (this.vehicleState === next) return
    this.vehicleState = next
    const isAgg = next === 'aggressive'
    this.chassisChaseSprite.visible = !isAgg
    this.chassisAggressiveSprite.visible = isAgg
  }

  setDisplayHeight(heightPx: number): void {
    this.displayHeightPx = Math.max(120, heightPx)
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
    const { dt, elapsed, roadSpeedPxPerSec, quality, lighting } = input
    this.applyLighting(lighting)

    const isAgg = this.vehicleState === 'aggressive'

    // 1. 前後輪獨立旋轉（依實際路面速度與縮放後輪半徑）
    const scale = Math.max(0.2, this.rigRoot.scale.x)
    const worldWheelRadiusPx = this.layout.wheelRadius * scale
    const angularVel = Math.max(3.0, roadSpeedPxPerSec / Math.max(14, worldWheelRadiusPx))
    this.wheelAngle = (this.wheelAngle + angularVel * dt) % (Math.PI * 2)
    this.rearWheelSprite.rotation = this.wheelAngle
    this.frontWheelSprite.rotation = this.wheelAngle

    // 1b. 多幀 CHASE 動作循環（如滑板車黑熊：單腳著地推行 → 抬腳蹬離 → 雙腳站立滑行）
    if (!isAgg && this.chassisChaseCycle.length > 1) {
      const stepsPerSec = Math.min(4.2, Math.max(2.2, roadSpeedPxPerSec / 160))
      this.chaseAnimPhase = (this.chaseAnimPhase + dt * stepsPerSec) % this.chassisChaseCycle.length
      const frameIdx = Math.floor(this.chaseAnimPhase)
      if (frameIdx !== this.lastChaseFrameIdx) {
        this.lastChaseFrameIdx = frameIdx
        this.chassisChaseSprite.texture = this.chassisChaseCycle[frameIdx]
      }
    }

    // 2. 重型柴油引擎車身微震 + 貨斗獨立重量彈跳（不破壞結構）
    const vibAmp = isAgg ? 3.2 : 1.6
    const vibFreq = isAgg ? 26 : 16
    const suspensionBob = Math.sin(elapsed * 6.5) * (isAgg ? 3.6 : 2.0)
    const engineVib = Math.sin(elapsed * vibFreq) * vibAmp
    this.bodyPivot.y = suspensionBob + engineVib
    this.bodyPivot.rotation = Math.sin(elapsed * 5.2) * (isAgg ? 0.012 : 0.006)

    // 附屬結構動態（貨斗獨立相位微震 / 消防車頂水砲噴水後座力微震）
    if (this.attachmentMode === 'turret_recoil') {
      const recoilX = isAgg ? -2.8 - Math.abs(Math.sin(elapsed * 28)) * 2.2 : 0
      const recoilRot = isAgg ? Math.sin(elapsed * 24) * 0.018 : Math.sin(elapsed * 6.5) * 0.005
      this.dumpBedContainer.x = this.layout.dumpBedPivot.x + recoilX
      this.dumpBedContainer.y = this.layout.dumpBedPivot.y
      this.dumpBedContainer.rotation = recoilRot
    } else if (this.attachmentMode === 'dump_bed') {
      const bedLag = Math.sin(elapsed * 6.5 - 0.8) * (isAgg ? 3.2 : 1.5)
      this.dumpBedContainer.x = this.layout.dumpBedPivot.x
      this.dumpBedContainer.y = this.layout.dumpBedPivot.y + bedLag
      this.dumpBedContainer.rotation = Math.sin(elapsed * 7.8 - 0.5) * (isAgg ? 0.016 : 0.007)
    }

    // 3. 頭燈與車頂警示燈閃爍（依畫質層級控制）
    this.shadowLayer.visible = quality.enableDynamicShadows
    const showFancyGlow = quality.tier !== 'PERFORMANCE'
    const hasHeadlight = this.layout.enableHeadlight !== false
    this.headlightCone.visible = showFancyGlow && hasHeadlight
    this.rimGlow.visible = showFancyGlow
    if (showFancyGlow && hasHeadlight) {
      this.headlightCone.alpha = isAgg ? 1.0 : 0.72
    }

    // 警示燈在所有畫質保留基本閃爍辨識，AGGRESSIVE 時急促快閃（beaconMode === 'none' 時關閉）
    if (this.beaconMode === 'none') {
      this.beaconGlow.visible = false
      this.beaconGlowAlt.visible = false
    } else {
      const flashFreq = isAgg ? 14 : 6.5
      const flashWave = 0.5 + 0.5 * Math.sin(elapsed * flashFreq)
      this.beaconGlow.visible = true
      this.beaconGlow.alpha = (isAgg ? 0.35 : 0.18) + flashWave * (isAgg ? 0.75 : 0.52)
      const beaconScale = (isAgg ? 1.0 : 0.82) + flashWave * (isAgg ? 0.28 : 0.14)
      this.beaconGlow.scale.set(beaconScale)
      if (this.beaconMode === 'red_blue_alternating') {
        const altWave = 1 - flashWave
        this.beaconGlowAlt.visible = true
        this.beaconGlowAlt.alpha = (isAgg ? 0.35 : 0.18) + altWave * (isAgg ? 0.75 : 0.52)
        const altScale = (isAgg ? 1.0 : 0.82) + altWave * (isAgg ? 0.28 : 0.14)
        this.beaconGlowAlt.scale.set(altScale)
      }
    }

    // 4. 固定容量粒子池更新與回收（排氣煙霧 / 高壓噴水柱）
    this._updateExhaustPool(dt, isAgg, quality.tier)
  }

  private _updateExhaustPool(dt: number, isAgg: boolean, tier: QualityTier): void {
    const budget = this.particleMode === 'none' ? 0 : VEHICLE_EXHAUST_BUDGET[tier]
    if (budget <= 0) {
      this.exhaustContainer.visible = false
      for (const s of this.exhaustPool) {
        if (s.active) {
          s.active = false
          s.particle.alpha = 0
        }
      }
      return
    }
    this.exhaustContainer.visible = true

    // 計算發射頻率（water_cannon 僅於 AGGRESSIVE 高壓噴水；exhaust_smoke 常態低頻、AGGRESSIVE 高頻）
    if (this.particleMode === 'water_cannon') {
      if (isAgg) {
        const spawnRate = 28 * (budget / MAX_VEHICLE_EXHAUST_POOL)
        this.exhaustSpawnAccum += dt * spawnRate
        while (this.exhaustSpawnAccum >= 1) {
          this.exhaustSpawnAccum -= 1
          this._spawnExhaustParticle(true, budget)
        }
      } else {
        this.exhaustSpawnAccum = 0
      }
    } else {
      const spawnRate = (isAgg ? 11 : 5.5) * (budget / MAX_VEHICLE_EXHAUST_POOL)
      this.exhaustSpawnAccum += dt * spawnRate
      while (this.exhaustSpawnAccum >= 1) {
        this.exhaustSpawnAccum -= 1
        this._spawnExhaustParticle(isAgg, budget)
      }
    }

    // 更新所有活躍粒子並回收到期槽位
    const isWater = this.particleMode === 'water_cannon'
    for (let i = 0; i < this.exhaustPool.length; i++) {
      const s = this.exhaustPool[i]
      if (!s.active) continue

      s.life += dt
      if (s.life >= s.maxLife || i >= budget) {
        s.active = false
        s.particle.alpha = 0
        s.particle.scaleX = 0.01
        s.particle.scaleY = 0.01
        continue
      }

      const t = s.life / s.maxLife
      s.particle.x += s.vx * dt
      s.particle.y += s.vy * dt
      if (isWater) {
        s.vy += 420 * dt // 高壓水柱拋物線重力微彎
      } else {
        s.vx -= 35 * dt // 向後風阻拉長煙尾
      }
      s.particle.rotation += s.rotSpeed * dt

      const sc = s.startScale + (s.endScale - s.startScale) * t
      s.particle.scaleX = sc
      s.particle.scaleY = sc
      const fadeIn = Math.min(1, t / (isWater ? 0.08 : 0.15))
      const fadeOut = 1 - t
      s.particle.alpha = fadeIn * fadeOut * (isWater ? 0.92 : isAgg ? 0.72 : 0.54)
    }
  }

  private _spawnExhaustParticle(isAgg: boolean, budget: number): void {
    // 只在 [0, budget) 區間尋找空閒槽位，嚴格遵守各畫質粒子上限
    const limit = Math.min(budget, this.exhaustPool.length)
    const isWater = this.particleMode === 'water_cannon'
    for (let i = 0; i < limit; i++) {
      const s = this.exhaustPool[i]
      if (s.active) continue

      s.active = true
      s.life = 0
      if (isWater) {
        s.maxLife = 0.45 + Math.random() * 0.25
        s.vx = 480 + Math.random() * 140
        s.vy = -(75 + Math.random() * 55)
        s.rotSpeed = (Math.random() - 0.5) * 6.5
        s.startScale = 0.32 + Math.random() * 0.10
        s.endScale = 0.95 + Math.random() * 0.25
      } else {
        s.maxLife = isAgg ? 0.95 + Math.random() * 0.45 : 1.15 + Math.random() * 0.5
        s.vx = -(115 + Math.random() * 75)
        s.vy = -(70 + Math.random() * 55)
        s.rotSpeed = (Math.random() - 0.5) * 2.4
        s.startScale = isAgg ? 0.34 : 0.26
        s.endScale = isAgg ? 1.25 : 0.95
      }

      const p = s.particle
      p.x = this.layout.exhaustTip.x + (Math.random() - 0.5) * (isWater ? 6 : 10)
      p.y = this.layout.exhaustTip.y + this.bodyPivot.y + (Math.random() - 0.5) * (isWater ? 6 : 8)
      p.rotation = Math.random() * Math.PI * 2
      p.scaleX = s.startScale
      p.scaleY = s.startScale
      p.alpha = isWater ? 0.45 : 0.05
      return
    }
  }

  destroy(): void {
    this.exhaustPool.length = 0
    this.root.destroy({ children: true })
  }
}
