// Modern Mode Cycling Peloton Crowd Actor — 單車競速大軍（14 位職業公路車手三景深集團演出）
//
// 座標系規範（Canonical Space）：
// - 原點 (0, 0) 位於集團地面輪胎接觸線中心（anchor(0.5, 1.0)）
// - +X 為前進方向（向右追趕騎士），-Y 為向上
// - 由 3 位獨立 4 幀職業公路車手原型（#025 紅黑領騎主將、#108 螢光黃衝刺副將、#214 藍白爬坡女車手）
//   即時在 PixiJS 內以三層景深、獨立踩踏相位、主將舉手示意讓道與集團低趴衝刺構成高張力職業集團
// - 依畫質層級動態縮放車手人數（ULTRA 14 / HIGH 11 / BALANCED 8 / PERFORMANCE 5），零每幀新建物件
// - 嚴格只讀遊戲狀態，絕不回寫 GameState；嚴格僅用於 Modern Mode。

import * as PIXI from 'pixi.js'
import type { LightingProfile, QualityTier } from '../../visual-types'
import type {
  CharacterUpdateInput,
  ModernCharacterActor,
} from '../renderers/character-actor'
import type {
  LoadedPartTextures,
  ModernPartBundleSpec,
} from '../assets/modern-character-assets'

export type PelotonCrowdState = 'chase' | 'aggressive'

export const PELOTON_CROWD_MODERN_PARTS: ModernPartBundleSpec = {
  characterId: 'peloton',
  parts: {
    leader: 'assets/characters/modern/peloton/leader_4f.png',
    sprinter: 'assets/characters/modern/peloton/sprinter_4f.png',
    climber: 'assets/characters/modern/peloton/climber_4f.png',
  },
}

/** 依畫質層級決定同屏集團人數（領騎主將與前排車手永遠優先保留） */
export const PELOTON_RIDER_COUNT_BY_QUALITY: Record<QualityTier, number> = {
  ULTRA: 14,
  HIGH: 11,
  BALANCED: 8,
  PERFORMANCE: 5,
}

type PelotonArchetype = 'leader' | 'sprinter' | 'climber'
type PelotonRole = 'leader' | 'complainer' | 'pack'

interface PelotonRiderSpec {
  readonly archetype: PelotonArchetype
  readonly role: PelotonRole
  readonly offsetX: number
  readonly offsetY: number
  readonly scale: number
  readonly tint: number
  readonly phaseOffset: number
  readonly speedMul: number
  readonly priority: number
}

// 14 位三景深職業公路車集團編隊（後排 -> 中排 -> 前排，領騎主將 #025 居於最前緣）
const PELOTON_PACK_SPECS: readonly PelotonRiderSpec[] = [
  // ── 後排（5 位，景深微縮＋微暗）──────────────────────────
  { archetype: 'climber',  role: 'pack',       offsetX: -278, offsetY: -30, scale: 0.78, tint: 0xfed7aa, phaseOffset: 0.15, speedMul: 0.96, priority: 10 },
  { archetype: 'sprinter', role: 'pack',       offsetX: -175, offsetY: -30, scale: 0.79, tint: 0xbbf7d0, phaseOffset: 0.45, speedMul: 1.02, priority: 11 },
  { archetype: 'climber',  role: 'pack',       offsetX:  -72, offsetY: -30, scale: 0.78, tint: 0xfca5a5, phaseOffset: 0.75, speedMul: 0.98, priority: 12 },
  { archetype: 'sprinter', role: 'pack',       offsetX:   32, offsetY: -30, scale: 0.79, tint: 0xbae6fd, phaseOffset: 0.05, speedMul: 1.04, priority: 13 },
  { archetype: 'climber',  role: 'pack',       offsetX:  125, offsetY: -30, scale: 0.78, tint: 0xfef08a, phaseOffset: 0.55, speedMul: 1.00, priority: 14 },

  // ── 中排（5 位）──────────────────────────────────────────
  { archetype: 'sprinter', role: 'pack',       offsetX: -242, offsetY: -15, scale: 0.88, tint: 0xfdba74, phaseOffset: 0.30, speedMul: 0.97, priority: 6 },
  { archetype: 'climber',  role: 'pack',       offsetX: -134, offsetY: -15, scale: 0.88, tint: 0xe2e8f0, phaseOffset: 0.65, speedMul: 1.01, priority: 7 },
  { archetype: 'sprinter', role: 'complainer', offsetX:  -26, offsetY: -15, scale: 0.89, tint: 0xffffff, phaseOffset: 0.00, speedMul: 1.05, priority: 8 },
  { archetype: 'climber',  role: 'pack',       offsetX:   78, offsetY: -15, scale: 0.88, tint: 0x86efac, phaseOffset: 0.85, speedMul: 0.99, priority: 9 },
  { archetype: 'sprinter', role: 'complainer', offsetX:  162, offsetY: -15, scale: 0.89, tint: 0xfda4af, phaseOffset: 0.40, speedMul: 1.06, priority: 5 },

  // ── 前排主角群（4 位，最前緣由 #025 紅黑領騎主將率領！）──
  { archetype: 'climber',  role: 'pack',       offsetX: -206, offsetY: 0, scale: 0.96, tint: 0xffffff, phaseOffset: 0.20, speedMul: 1.00, priority: 4 },
  { archetype: 'sprinter', role: 'complainer', offsetX:  -84, offsetY: 0, scale: 0.97, tint: 0xffffff, phaseOffset: 0.55, speedMul: 1.04, priority: 2 },
  { archetype: 'climber',  role: 'pack',       offsetX:   38, offsetY: 0, scale: 0.97, tint: 0xfed7aa, phaseOffset: 0.80, speedMul: 1.02, priority: 3 },
  { archetype: 'leader',   role: 'leader',     offsetX:  164, offsetY: 0, scale: 1.02, tint: 0xffffff, phaseOffset: 0.00, speedMul: 1.06, priority: 1 },
]

const CELL_H = 340
const BASELINE_RATIO = 322 / 340
const CANONICAL_HEIGHT = 296

interface PelotonRiderNode {
  readonly spec: PelotonRiderSpec
  readonly sprite: PIXI.Sprite
  readonly frames: PIXI.Texture[]
  phase: number
  lastFrameIdx: number
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function slice4Frames(baseTex: PIXI.Texture): PIXI.Texture[] {
  const source = baseTex.source
  const texW = Math.max(4, baseTex.width)
  const texH = Math.max(4, baseTex.height)
  const fw = Math.floor(texW / 4)
  if (fw < 8 || texH < 8) {
    return [baseTex, baseTex, baseTex, baseTex]
  }
  const frames: PIXI.Texture[] = []
  for (let i = 0; i < 4; i++) {
    frames.push(
      new PIXI.Texture({
        source,
        frame: new PIXI.Rectangle(i * fw, 0, fw, texH),
      }),
    )
  }
  return frames
}

export class PelotonCrowdActor implements ModernCharacterActor {
  readonly id: string
  readonly root: PIXI.Container

  private readonly scaleRoot: PIXI.Container
  private readonly shadowLayer: PIXI.Graphics
  private readonly riders: PelotonRiderNode[] = []
  private readonly slicedTextures: PIXI.Texture[] = []
  private readonly animSpeedMultiplier: number

  private currentScale = 1
  private pelotonState: PelotonCrowdState = 'chase'
  private aggressiveBlend = 0
  private gestureClock = 0
  private lastQualityTier: QualityTier = 'ULTRA'

  constructor(
    id: string,
    textures: LoadedPartTextures,
    displayHeightPx: number,
    animSpeedMultiplier = 1,
  ) {
    this.id = id
    this.animSpeedMultiplier = clamp(animSpeedMultiplier, 0.6, 1.8)

    this.root = new PIXI.Container()
    this.root.label = `modern-peloton-crowd-${id}`

    this.scaleRoot = new PIXI.Container()
    this.root.addChild(this.scaleRoot)

    // 1. 集團地面接觸陰影
    this.shadowLayer = new PIXI.Graphics()
    this.shadowLayer
      .ellipse(-48, 4, 305, 22)
      .fill({ color: 0x040710, alpha: 0.34 })
    this.shadowLayer
      .ellipse(-42, 2, 248, 11)
      .fill({ color: 0x02040a, alpha: 0.54 })
    this.scaleRoot.addChild(this.shadowLayer)

    // 2. 切分 3 張 4 幀職業車手橫條精靈表
    const frameSets: Record<PelotonArchetype, PIXI.Texture[]> = {
      leader: slice4Frames(textures.leader ?? PIXI.Texture.WHITE),
      sprinter: slice4Frames(textures.sprinter ?? PIXI.Texture.WHITE),
      climber: slice4Frames(textures.climber ?? PIXI.Texture.WHITE),
    }
    this.slicedTextures.push(
      ...frameSets.leader,
      ...frameSets.sprinter,
      ...frameSets.climber,
    )

    // 3. 建立 14 位職業車手節點（依後排 -> 中排 -> 前排順序加入容器）
    const baseSpriteScale = CANONICAL_HEIGHT / (CELL_H * 0.90)
    for (const spec of PELOTON_PACK_SPECS) {
      const frames = frameSets[spec.archetype]
      const initIdx = Math.floor(spec.phaseOffset * 4) % 4
      const sp = new PIXI.Sprite(frames[initIdx])
      sp.anchor.set(0.5, BASELINE_RATIO)
      sp.scale.set(baseSpriteScale * spec.scale)
      sp.position.set(spec.offsetX, spec.offsetY)
      sp.tint = spec.tint
      this.scaleRoot.addChild(sp)

      this.riders.push({
        spec,
        sprite: sp,
        frames,
        phase: spec.phaseOffset,
        lastFrameIdx: initIdx,
      })
    }

    this.setDisplayHeight(displayHeightPx)
  }

  getPelotonState(): PelotonCrowdState {
    return this.pelotonState
  }

  setPelotonState(state: PelotonCrowdState): void {
    this.pelotonState = state
  }

  getVisibleRiderCount(): number {
    let n = 0
    for (const r of this.riders) if (r.sprite.visible) n++
    return n
  }

  setDisplayHeight(heightPx: number): void {
    const safeH = Math.max(80, heightPx)
    this.currentScale = safeH / CANONICAL_HEIGHT
    this.scaleRoot.scale.set(this.currentScale)
  }

  getVisualHeight(): number {
    return CANONICAL_HEIGHT * this.currentScale
  }

  applyLighting(lighting: LightingProfile): void {
    this.shadowLayer.alpha = clamp(lighting.contactShadowCoreAlpha * 1.45, 0.25, 0.9)
  }

  update(input: CharacterUpdateInput): void {
    const dt = clamp(input.dt, 0, 0.05)
    const tier = input.quality.tier
    this.lastQualityTier = tier

    const wantAgg =
      this.pelotonState === 'aggressive' ||
      input.isDanger ||
      input.dogState === 'returning'

    const targetBlend = wantAgg ? 1 : 0
    this.aggressiveBlend = lerp(this.aggressiveBlend, targetBlend, Math.min(1, dt * 6.0))
    this.gestureClock += dt * lerp(1.1, 2.2, this.aggressiveBlend)

    const maxRiders = PELOTON_RIDER_COUNT_BY_QUALITY[tier]
    this.shadowLayer.visible = input.quality.enableDynamicShadows

    const speedFactor = clamp(input.roadSpeedPxPerSec / 440, 0.75, 1.55)
    const baseCyclesPerSec =
      lerp(1.9, 2.8, this.aggressiveBlend) * speedFactor * this.animSpeedMultiplier

    const surgeForwardX = this.aggressiveBlend * 18.0
    const aggLeanRad = this.aggressiveBlend * 0.042

    // 領騎主將與急躁副將的手勢節奏（CHASE 時偶爾示意，AGGRESSIVE 時高頻怒喊＋揮手＋握下把衝刺）
    const gestureStep = Math.floor(this.gestureClock) % 4

    for (const r of this.riders) {
      const visible = r.spec.priority <= maxRiders
      r.sprite.visible = visible
      if (!visible) continue

      r.phase = (r.phase + dt * baseCyclesPerSec * r.spec.speedMul) % 1

      let frameIdx: number
      if (r.spec.role === 'leader') {
        if (wantAgg) {
          // 1=怒喊 -> 2=舉手示意讓道 -> 2=持續示意 -> 3=握下把低趴衝刺
          frameIdx = gestureStep === 0 ? 1 : gestureStep === 3 ? 3 : 2
        } else {
          // 常態高速巡航偶爾舉手示意（0=巡航, 3=低趴, 偶爾 1/2）
          frameIdx = gestureStep === 2 ? 2 : (Math.floor(r.phase * 2) === 0 ? 0 : 3)
        }
      } else if (r.spec.role === 'complainer') {
        if (wantAgg) {
          // 2=單手急躁催促 <-> 1=怒喊 <-> 3=低趴衝刺
          frameIdx = gestureStep === 1 ? 2 : gestureStep === 2 ? 2 : (gestureStep === 3 ? 3 : 1)
        } else {
          frameIdx = Math.floor(r.phase * 2) === 0 ? 0 : 1
        }
      } else {
        // 集團其他車手維持流暢 4 幀真實踩踏循環
        frameIdx = Math.floor(r.phase * 4) % 4
      }

      if (frameIdx !== r.lastFrameIdx) {
        r.lastFrameIdx = frameIdx
        r.sprite.texture = r.frames[frameIdx]
      }

      // 職業集團高速跟車微幅輪車錯位＋路面微震
      const draftDriftX =
        Math.sin(input.elapsed * (1.5 * r.spec.speedMul) + r.spec.phaseOffset * Math.PI * 2) *
        lerp(5.5, 9.5, this.aggressiveBlend)
      const roadVibY = Math.sin(input.elapsed * 18 + r.spec.priority) * 1.2

      r.sprite.position.set(
        r.spec.offsetX + draftDriftX + surgeForwardX * (r.spec.scale * 0.92),
        r.spec.offsetY + roadVibY,
      )
      r.sprite.rotation = aggLeanRad + Math.sin(r.phase * Math.PI * 2) * 0.01
    }
  }

  getQualityTier(): QualityTier {
    return this.lastQualityTier
  }

  destroy(): void {
    for (const tex of this.slicedTextures) {
      tex.destroy(false)
    }
    this.slicedTextures.length = 0
    this.root.destroy({ children: true })
  }
}
