// Modern Mode Hovering UFO Actor — Classic Flying Saucer with Glass Dome & Tractor Beam
//
// 座標系規範（Canonical Space）：
// - 原點 (0, 0) 位於地面光影中心（anchor(0.5, 1.0)，與 CyclistRig / VehicleRig / CreatureSpriteActor 一致）
// - +X 為前進方向（向右追趕騎士），-Y 為向上
// - 飛碟本體懸浮於空中，底部與路面保有明確懸浮高度，並透過牽引光束與反重力光環催促騎士加速
// - 嚴格只讀遊戲狀態，絕不回寫 GameState；嚴格僅用於 Modern Mode（Retro Mode 外星人不受影響）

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

export type UfoVisualState = 'chase' | 'aggressive'

export const ALIEN_UFO_MODERN_PARTS: ModernPartBundleSpec = {
  characterId: 'alien',
  parts: {
    ufoChase: 'assets/characters/modern/alien/ufo_chase.png',
    ufoChaseAlt: 'assets/characters/modern/alien/ufo_chase_alt.png',
    ufoAggressive: 'assets/characters/modern/alien/ufo_aggressive.png',
    ufoAggressiveAlt: 'assets/characters/modern/alien/ufo_aggressive_alt.png',
  },
}

/** 依畫質層級決定反重力光環數量（飛碟本體四種畫質皆維持完整解析度） */
export const UFO_RING_COUNT_BY_QUALITY: Record<QualityTier, number> = {
  ULTRA: 4,
  HIGH: 3,
  BALANCED: 2,
  PERFORMANCE: 0,
}

const CANONICAL_HEIGHT = 290
const SAUCER_TARGET_WIDTH = 304
const SAUCER_HOVER_CENTER_Y = -208
const SAUCER_EMITTER_OFFSET_Y = 58

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export class UfoHoverActor implements ModernCharacterActor {
  readonly id: string
  readonly root: PIXI.Container

  private readonly scaleRoot: PIXI.Container
  private readonly groundGlow: PIXI.Graphics
  private readonly beamOuter: PIXI.Graphics
  private readonly beamCore: PIXI.Graphics
  private readonly ringGraphics: PIXI.Graphics
  private readonly saucerPivot: PIXI.Container
  private readonly saucerSprite: PIXI.Sprite
  private readonly rimPulseGlow: PIXI.Graphics

  private readonly texChase: PIXI.Texture
  private readonly texChaseAlt: PIXI.Texture
  private readonly texAggressive: PIXI.Texture
  private readonly texAggressiveAlt: PIXI.Texture
  private readonly animSpeedMultiplier: number

  private currentScale = 1
  private currentState: UfoVisualState = 'chase'
  private aggressiveBlend = 0
  private ringPhase = 0
  private lightFramePhase = 0
  private isAltLightFrame = false
  private lastAppliedTex: PIXI.Texture
  private lastQualityTier: QualityTier = 'ULTRA'

  constructor(
    id: string,
    textures: LoadedPartTextures,
    displayHeightPx: number,
    animSpeedMultiplier = 1,
  ) {
    this.id = id
    this.animSpeedMultiplier = clamp(animSpeedMultiplier, 0.5, 2)

    this.texChase = textures.ufoChase ?? PIXI.Texture.WHITE
    this.texChaseAlt = textures.ufoChaseAlt ?? this.texChase
    this.texAggressive = textures.ufoAggressive ?? this.texChase
    this.texAggressiveAlt = textures.ufoAggressiveAlt ?? this.texAggressive
    this.lastAppliedTex = this.texChase

    this.root = new PIXI.Container()
    this.root.label = `modern-ufo-${id}`

    this.scaleRoot = new PIXI.Container()
    this.root.addChild(this.scaleRoot)

    // 1. 地面懸浮光暈（位於 y = 0 路面上）
    this.groundGlow = new PIXI.Graphics()
    this.groundGlow.blendMode = 'add'
    this.scaleRoot.addChild(this.groundGlow)

    // 2. 牽引光束外層與核心（位於飛碟本體後方，add 混合模式）
    this.beamOuter = new PIXI.Graphics()
    this.beamOuter.blendMode = 'add'
    this.scaleRoot.addChild(this.beamOuter)

    this.beamCore = new PIXI.Graphics()
    this.beamCore.blendMode = 'add'
    this.scaleRoot.addChild(this.beamCore)

    // 3. 上升反重力能量環
    this.ringGraphics = new PIXI.Graphics()
    this.ringGraphics.blendMode = 'add'
    this.scaleRoot.addChild(this.ringGraphics)

    // 4. 懸浮飛碟本體樞紐（平滑上下浮動＋微傾）
    this.saucerPivot = new PIXI.Container()
    this.saucerPivot.position.set(0, SAUCER_HOVER_CENTER_Y)
    this.scaleRoot.addChild(this.saucerPivot)

    this.saucerSprite = new PIXI.Sprite(this.texChase)
    this.saucerSprite.anchor.set(0.5, 0.5)
    const texW = Math.max(1, this.texChase.width)
    const spriteScale = SAUCER_TARGET_WIDTH / texW
    this.saucerSprite.scale.set(spriteScale)
    this.saucerPivot.addChild(this.saucerSprite)

    // 5. 飛碟環狀跑馬燈光暈（低開銷單一 Graphics）
    this.rimPulseGlow = new PIXI.Graphics()
    this.rimPulseGlow.blendMode = 'add'
    this.saucerPivot.addChild(this.rimPulseGlow)

    this.setDisplayHeight(displayHeightPx)
    this.redrawBeamAndGround(0, 0, 'ULTRA')
  }

  getVisualState(): UfoVisualState {
    return this.currentState
  }

  setUfoState(state: UfoVisualState): void {
    if (state === this.currentState) return
    this.currentState = state
    this.syncSaucerTexture()
  }

  private syncSaucerTexture(): void {
    const targetTex =
      this.currentState === 'aggressive'
        ? (this.isAltLightFrame ? this.texAggressiveAlt : this.texAggressive)
        : (this.isAltLightFrame ? this.texChaseAlt : this.texChase)
    if (targetTex !== this.lastAppliedTex) {
      this.lastAppliedTex = targetTex
      this.saucerSprite.texture = targetTex
    }
  }

  getRingCountForQuality(): number {
    return UFO_RING_COUNT_BY_QUALITY[this.lastQualityTier]
  }

  setDisplayHeight(heightPx: number): void {
    const safeH = Math.max(80, heightPx)
    this.currentScale = safeH / CANONICAL_HEIGHT
    this.scaleRoot.scale.set(this.currentScale)
  }

  getVisualHeight(): number {
    return CANONICAL_HEIGHT * this.currentScale
  }

  applyLighting(_lighting: LightingProfile): void {
    // 保持金屬飛碟與駕駛艙紅燈清晰辨識，不套用過暗著色
    this.saucerSprite.tint = 0xffffff
  }

  update(input: CharacterUpdateInput): void {
    const dt = clamp(input.dt, 0, 0.05)
    const t = input.elapsed * this.animSpeedMultiplier
    const tier = input.quality.tier
    this.lastQualityTier = tier

    const wantAggressive =
      this.currentState === 'aggressive' ||
      input.isDanger ||
      input.dogState === 'returning'

    if (wantAggressive && this.currentState !== 'aggressive') {
      this.setUfoState('aggressive')
    }

    const targetBlend = wantAggressive ? 1 : 0
    const blendRate = Math.min(1, dt * 6.5)
    this.aggressiveBlend = lerp(this.aggressiveBlend, targetBlend, blendRate)

    // 懸浮律動：柔和正弦浮動＋微幅高頻引擎震顫
    const bobAmp = lerp(8.5, 6.0, this.aggressiveBlend)
    const bobY = Math.sin(t * 3.2) * bobAmp + Math.sin(t * 6.4) * 1.5
    const hoverX = Math.sin(t * 1.9) * 3.0 + this.aggressiveBlend * 6.0

    // 速度與催促狀態下的前傾角度（向右微傾，營造追逐壓迫感）
    const speedNorm = clamp(input.roadSpeedPxPerSec / 650, 0, 1.3)
    const pitchRad =
      lerp(0.035, 0.088, this.aggressiveBlend) +
      speedNorm * 0.025 +
      Math.sin(t * 4.6) * 0.014

    this.saucerPivot.position.set(hoverX, SAUCER_HOVER_CENTER_Y + bobY)
    this.saucerPivot.rotation = pitchRad

    // 推進反重力光環相位移（由路面往飛碟底部上升）
    this.ringPhase = (this.ringPhase + dt * lerp(0.55, 1.15, this.aggressiveBlend)) % 1

    // 飛碟燈光與駕駛動作幀輪換：CHASE 柔和交替（約 2.6 Hz）、AGGRESSIVE 急閃警示（約 5.8 Hz）
    const lightHz = lerp(2.6, 5.8, this.aggressiveBlend)
    this.lightFramePhase = (this.lightFramePhase + dt * lightHz) % 2
    const nextAlt = this.lightFramePhase >= 1
    if (nextAlt !== this.isAltLightFrame) {
      this.isAltLightFrame = nextAlt
      this.syncSaucerTexture()
    }

    this.redrawBeamAndGround(t, bobY, tier)
    this.redrawRimPulse(t, tier)
  }

  private redrawBeamAndGround(t: number, bobY: number, tier: QualityTier): void {
    const aggr = this.aggressiveBlend
    const alt = this.isAltLightFrame
    const emitterX = this.saucerPivot.position.x + lerp(2, 10, aggr)
    const emitterY = SAUCER_HOVER_CENTER_Y + bobY + SAUCER_EMITTER_OFFSET_Y
    const pulse = 0.88 + 0.12 * Math.sin(t * 9.5)

    // 依當前燈光幀同步牽引光束與地面光池色溫
    const outerColor =
      aggr > 0.4
        ? (alt ? 0xfb923c : 0x2dd4bf)
        : (alt ? 0xc084fc : 0x22d3ee)
    const coreColor =
      aggr > 0.4
        ? (alt ? 0xfef08a : 0xcffafe)
        : (alt ? 0xf5d0fe : 0xa5f3fc)
    const ringColor = alt ? 0xfde047 : 0xa5f3fc

    // ── 地面懸浮／牽引光池 ──
    const groundCenterX = lerp(emitterX + 10, emitterX + 64, aggr)
    const groundRx = lerp(74, 126, aggr) * (0.96 + 0.04 * pulse)
    const groundRy = lerp(14, 21, aggr)
    const groundOuterAlpha = lerp(0.22, 0.44, aggr) * pulse
    const groundInnerAlpha = lerp(0.16, 0.36, aggr) * pulse

    this.groundGlow.clear()
    this.groundGlow
      .ellipse(groundCenterX, 0, groundRx, groundRy)
      .fill({ color: outerColor, alpha: groundOuterAlpha })
    if (tier !== 'PERFORMANCE') {
      this.groundGlow
        .ellipse(groundCenterX + 4, 0, groundRx * 0.56, groundRy * 0.58)
        .fill({ color: coreColor, alpha: groundInnerAlpha })
    }

    // ── 牽引光束外錐 ──
    const topHalf = lerp(24, 42, aggr)
    const botLeft = groundCenterX - groundRx * 0.86
    const botRight = groundCenterX + groundRx * 0.94
    const outerBeamAlpha = lerp(0.14, 0.32, aggr) * pulse

    this.beamOuter.clear()
    this.beamOuter
      .poly([
        emitterX - topHalf, emitterY,
        emitterX + topHalf, emitterY,
        botRight, 4,
        botLeft, 4,
      ])
      .fill({ color: outerColor, alpha: outerBeamAlpha })

    // ── 牽引光束內層亮核 ──
    this.beamCore.clear()
    if (tier !== 'PERFORMANCE') {
      const coreTopHalf = lerp(11, 22, aggr)
      const coreBotLeft = groundCenterX - groundRx * 0.44
      const coreBotRight = groundCenterX + groundRx * 0.50
      const coreAlpha = lerp(0.11, 0.30, aggr) * pulse

      this.beamCore
        .poly([
          emitterX - coreTopHalf, emitterY,
          emitterX + coreTopHalf, emitterY,
          coreBotRight, 2,
          coreBotLeft, 2,
        ])
        .fill({ color: coreColor, alpha: coreAlpha })
    }

    // ── 反重力上升光環（主要於 AGGRESSIVE 強光催促時浮現）──
    this.ringGraphics.clear()
    const ringCount = UFO_RING_COUNT_BY_QUALITY[tier]
    if (ringCount > 0 && aggr > 0.08) {
      const spanY = -emitterY // emitterY 為負，spanY 為正距離
      for (let i = 0; i < ringCount; i++) {
        // u = 0（路面）-> 1（飛碟底部），營造向上牽引吸力感
        const u = (this.ringPhase + i / ringCount) % 1
        const ringY = lerp(-8, emitterY + 10, u)
        const ringX = lerp(groundCenterX, emitterX, u)
        const rx = lerp(groundRx * 0.72, topHalf * 1.05, u)
        const ry = lerp(14, 6, u)
        const edgeFade = Math.sin(u * Math.PI)
        const alpha = aggr * edgeFade * 0.62 * (spanY > 10 ? 1 : 0)

        if (alpha > 0.02) {
          this.ringGraphics
            .ellipse(ringX, ringY, rx, ry)
            .stroke({ width: lerp(2.8, 1.8, u), color: ringColor, alpha })
        }
      }
    }
  }

  private redrawRimPulse(t: number, tier: QualityTier): void {
    this.rimPulseGlow.clear()
    if (tier === 'PERFORMANCE') return

    // 沿飛碟中段環形艙燈順時針輪動高亮光點（7 顆燈珠位置，色溫與動作幀同步）
    const podCount = 7
    const activeFloat = (t * lerp(4.5, 9.5, this.aggressiveBlend)) % podCount
    for (let i = 0; i < podCount; i++) {
      const frac = i / (podCount - 1) // 0..1 左到右
      const angle = (frac - 0.5) * Math.PI * 0.86
      const px = Math.sin(angle) * 126
      const py = 21 + Math.cos(angle) * 13
      const dist = Math.min(
        Math.abs(i - activeFloat),
        podCount - Math.abs(i - activeFloat),
      )
      const glow = clamp(1 - dist * 0.65, 0, 1)
      if (glow > 0.05) {
        const podColor =
          this.aggressiveBlend > 0.5
            ? (this.isAltLightFrame ? (i % 2 === 0 ? 0xf97316 : 0xe0f2fe) : 0x67e8f9)
            : (this.isAltLightFrame ? (i % 2 === 0 ? 0xfbbf24 : 0xe879f9) : 0x38bdf8)
        this.rimPulseGlow
          .ellipse(px, py, 12 + glow * 4, 4.5 + glow * 1.5)
          .fill({
            color: podColor,
            alpha: glow * lerp(0.32, 0.56, this.aggressiveBlend),
          })
      }
    }
  }

  destroy(): void {
    this.root.destroy({ children: true })
  }
}
