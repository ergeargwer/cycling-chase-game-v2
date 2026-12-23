// Modern Mode Marathon Crowd Actor — 路跑大軍（15 位獨立跨步跑者三景深群組演出）
//
// 座標系規範（Canonical Space）：
// - 原點 (0, 0) 位於群組地面基準中心（anchor(0.5, 1.0)）
// - +X 為前進方向（向右追趕騎士），-Y 為向上
// - 由 3 位獨立 4 幀解剖跨步原型（領跑怒喊指路男 #1950、馬尾揮手女 #1673、流汗大叔 #3172）
//   即時在 PixiJS 內以三層景深、各自獨立步頻相位、配色變化與微幅前後超車漂移組成路跑集團
// - 依畫質層級動態縮放人數（ULTRA 15 / HIGH 12 / BALANCED 9 / PERFORMANCE 6），零每幀新建物件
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

export type MarathonCrowdState = 'chase' | 'aggressive'

export const MARATHON_CROWD_MODERN_PARTS: ModernPartBundleSpec = {
  characterId: 'marathon',
  parts: {
    runnerLead: 'assets/characters/modern/marathon/runner_lead_4f.png',
    runnerFemale: 'assets/characters/modern/marathon/runner_female_4f.png',
    runnerUncle: 'assets/characters/modern/marathon/runner_uncle_4f.png',
  },
}

/** 依畫質層級決定同屏路跑人數（前排核心跑者永遠優先保留，零每幀重建） */
export const MARATHON_RUNNER_COUNT_BY_QUALITY: Record<QualityTier, number> = {
  ULTRA: 15,
  HIGH: 12,
  BALANCED: 9,
  PERFORMANCE: 6,
}

type RunnerArchetype = 'lead' | 'female' | 'uncle'

interface CrowdMemberSpec {
  readonly archetype: RunnerArchetype
  /** 相對群組原點 (0,0) 的水平位置（canonical px，領跑者靠 +X 前緣） */
  readonly offsetX: number
  /** 景深列垂直微調（後排略高，營造透視縱深） */
  readonly offsetY: number
  /** 景深縮放倍率 */
  readonly scale: number
  /** 輕微色彩差異與景深壓暗（保持白號碼布清晰） */
  readonly tint: number
  /** 獨立起始步頻相位 [0..1) */
  readonly phaseOffset: number
  /** 獨立步頻倍率 */
  readonly speedMul: number
  /** 優先級（越小越優先保留於低畫質層級） */
  readonly priority: number
}

// 15 位三景深路跑集團編隊（繪製順序：後排 -> 中排 -> 前排，確保正確前後遮擋）
const CROWD_PACK_SPECS: readonly CrowdMemberSpec[] = [
  // ── 後排（5 位，景深微縮＋微暗）──────────────────────────
  { archetype: 'female', offsetX: -270, offsetY: -26, scale: 0.78, tint: 0xd6e4ff, phaseOffset: 0.25, speedMul: 0.96, priority: 11 },
  { archetype: 'uncle',  offsetX: -175, offsetY: -26, scale: 0.80, tint: 0xcbd5e1, phaseOffset: 0.62, speedMul: 0.92, priority: 12 },
  { archetype: 'lead',   offsetX:  -80, offsetY: -26, scale: 0.80, tint: 0xfde68a, phaseOffset: 0.10, speedMul: 1.04, priority: 13 },
  { archetype: 'female', offsetX:   15, offsetY: -26, scale: 0.79, tint: 0xa5f3fc, phaseOffset: 0.80, speedMul: 1.00, priority: 14 },
  { archetype: 'uncle',  offsetX:  105, offsetY: -26, scale: 0.80, tint: 0xd8b4fe, phaseOffset: 0.45, speedMul: 0.94, priority: 15 },

  // ── 中排（5 位）──────────────────────────────────────────
  { archetype: 'uncle',  offsetX: -225, offsetY: -13, scale: 0.88, tint: 0xfef08a, phaseOffset: 0.75, speedMul: 0.95, priority: 7 },
  { archetype: 'lead',   offsetX: -125, offsetY: -13, scale: 0.89, tint: 0xfca5a5, phaseOffset: 0.35, speedMul: 1.05, priority: 8 },
  { archetype: 'female', offsetX:  -28, offsetY: -13, scale: 0.88, tint: 0xbae6fd, phaseOffset: 0.05, speedMul: 1.02, priority: 9 },
  { archetype: 'uncle',  offsetX:   68, offsetY: -13, scale: 0.89, tint: 0xbbf7d0, phaseOffset: 0.55, speedMul: 0.96, priority: 10 },
  { archetype: 'female', offsetX:  155, offsetY: -13, scale: 0.89, tint: 0xfed7aa, phaseOffset: 0.90, speedMul: 1.08, priority: 6 },

  // ── 前排主角群（5 位，清晰呈現 1950 / 1673 / 3172 號碼布與手勢）──
  { archetype: 'female', offsetX: -245, offsetY: 0, scale: 0.96, tint: 0xffffff, phaseOffset: 0.50, speedMul: 1.00, priority: 5 },
  { archetype: 'uncle',  offsetX: -140, offsetY: 0, scale: 0.98, tint: 0xffffff, phaseOffset: 0.15, speedMul: 0.94, priority: 3 },
  { archetype: 'lead',   offsetX:  -32, offsetY: 0, scale: 0.98, tint: 0xfef08a, phaseOffset: 0.82, speedMul: 1.06, priority: 4 },
  { archetype: 'female', offsetX:   66, offsetY: 0, scale: 0.97, tint: 0xffffff, phaseOffset: 0.30, speedMul: 1.04, priority: 2 },
  { archetype: 'lead',   offsetX:  168, offsetY: 0, scale: 1.02, tint: 0xffffff, phaseOffset: 0.00, speedMul: 1.08, priority: 1 },
]

const CELL_W = 320
const CELL_H = 384
const BASELINE_RATIO = 362 / 384
const CANONICAL_HEIGHT = 312

interface CrowdMemberNode {
  readonly spec: CrowdMemberSpec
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

export class MarathonCrowdActor implements ModernCharacterActor {
  readonly id: string
  readonly root: PIXI.Container

  private readonly scaleRoot: PIXI.Container
  private readonly shadowLayer: PIXI.Graphics
  private readonly members: CrowdMemberNode[] = []
  private readonly slicedTextures: PIXI.Texture[] = []
  private readonly animSpeedMultiplier: number

  private currentScale = 1
  private crowdState: MarathonCrowdState = 'chase'
  private aggressiveBlend = 0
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
    this.root.label = `modern-marathon-crowd-${id}`

    this.scaleRoot = new PIXI.Container()
    this.root.addChild(this.scaleRoot)

    // 1. 群組地面接觸陰影
    this.shadowLayer = new PIXI.Graphics()
    this.shadowLayer
      .ellipse(-48, 4, 290, 22)
      .fill({ color: 0x040710, alpha: 0.34 })
    this.shadowLayer
      .ellipse(-42, 2, 235, 11)
      .fill({ color: 0x02040a, alpha: 0.52 })
    this.scaleRoot.addChild(this.shadowLayer)

    // 2. 將 3 張 4 幀橫條精靈表切分為獨立 Frame Textures
    const frameSets: Record<RunnerArchetype, PIXI.Texture[]> = {
      lead: slice4Frames(textures.runnerLead ?? PIXI.Texture.WHITE),
      female: slice4Frames(textures.runnerFemale ?? PIXI.Texture.WHITE),
      uncle: slice4Frames(textures.runnerUncle ?? PIXI.Texture.WHITE),
    }
    this.slicedTextures.push(
      ...frameSets.lead,
      ...frameSets.female,
      ...frameSets.uncle,
    )

    // 3. 建立 15 位獨立跑者節點（依後排 -> 中排 -> 前排順序加入容器）
    const baseSpriteScale = CANONICAL_HEIGHT / (CELL_H * 0.84)
    for (const spec of CROWD_PACK_SPECS) {
      const frames = frameSets[spec.archetype]
      const initIdx = Math.floor(spec.phaseOffset * 4) % 4
      const sp = new PIXI.Sprite(frames[initIdx])
      sp.anchor.set(0.5, BASELINE_RATIO)
      sp.scale.set(baseSpriteScale * spec.scale)
      sp.position.set(spec.offsetX, spec.offsetY)
      sp.tint = spec.tint
      this.scaleRoot.addChild(sp)

      this.members.push({
        spec,
        sprite: sp,
        frames,
        phase: spec.phaseOffset,
        lastFrameIdx: initIdx,
      })
    }

    this.setDisplayHeight(displayHeightPx)
  }

  getCrowdState(): MarathonCrowdState {
    return this.crowdState
  }

  setCrowdState(state: MarathonCrowdState): void {
    this.crowdState = state
  }

  getVisibleRunnerCount(): number {
    let n = 0
    for (const m of this.members) if (m.sprite.visible) n++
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
      this.crowdState === 'aggressive' ||
      input.isDanger ||
      input.dogState === 'returning'

    const targetBlend = wantAgg ? 1 : 0
    this.aggressiveBlend = lerp(this.aggressiveBlend, targetBlend, Math.min(1, dt * 6.0))

    // 依畫質層級決定同屏顯示人數
    const maxRunners = MARATHON_RUNNER_COUNT_BY_QUALITY[tier]
    this.shadowLayer.visible = input.quality.enableDynamicShadows

    // 依路面速度與催促狀態計算步頻（每秒完整 4 幀循環次數）
    const speedFactor = clamp(input.roadSpeedPxPerSec / 420, 0.75, 1.55)
    const baseCyclesPerSec =
      lerp(2.15, 3.05, this.aggressiveBlend) * speedFactor * this.animSpeedMultiplier

    const surgeForwardX = this.aggressiveBlend * 16.0
    const aggLeanRad = this.aggressiveBlend * 0.052

    for (const m of this.members) {
      const visible = m.spec.priority <= maxRunners
      m.sprite.visible = visible
      if (!visible) continue

      m.phase = (m.phase + dt * baseCyclesPerSec * m.spec.speedMul) % 1
      const frameIdx = Math.floor(m.phase * 4) % 4
      if (frameIdx !== m.lastFrameIdx) {
        m.lastFrameIdx = frameIdx
        m.sprite.texture = m.frames[frameIdx]
      }

      // 每位跑者各自微幅前後漂移＋衝刺前傾，營造真實集團互相超車與壓境感
      const driftX =
        Math.sin(input.elapsed * (1.8 * m.spec.speedMul) + m.spec.phaseOffset * Math.PI * 2) *
        lerp(7.5, 11.5, this.aggressiveBlend)
      const strideBob = Math.abs(Math.sin(m.phase * Math.PI * 2)) * lerp(3.0, 5.2, this.aggressiveBlend)

      m.sprite.position.set(
        m.spec.offsetX + driftX + surgeForwardX * (m.spec.scale * 0.9),
        m.spec.offsetY - strideBob,
      )
      m.sprite.rotation = aggLeanRad + Math.sin(m.phase * Math.PI * 2) * 0.018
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
