// Phase 4B — Modern Mode 統一動態光影與固定容量粒子池系統（ModernVfxSystem）
//
// 嚴格僅供 Modern Mode 使用（Retro Mode 100% 獨立隔離）。
// 核心職責：
// 1. 動態光影（roadLightContainer）：騎士前燈光錐、危險脈衝尾燈、路面濕反光光帶。
// 2. 速度演出（fxContainer）：依 powerRatio / speedKmh 驅動之預分配速度線與衝刺氣流（零每幀新建物件）。
// 3. 零重繪危險呼吸邊框（dangerVignette）：建置一次、每幀僅調變 alpha。
// 4. 統一固定容量 PixiJS v8 ParticleContainer 回收池：
//    - 現代透明汗珠池（assets/fx/modern/sweat-sheet.png 256×64 4幀 9KB，取代 6.2MB 損壞棋盤格）
//    - 輪胎揚塵／水花粒子池
//    - 主題氛圍環境粒子池（依 4 級畫質動態縮放上限）

import * as PIXI from 'pixi.js'
import type { QualitySettings, SafePlayArea } from '../visual-types'
import type { VfxEffectProfile } from '../visual-effects'
import type { ModernEnvironmentConfig } from '../environments/environment-types'
import type { ModernVisualModule } from '../modern/modern-renderer-boundary'

export const MODERN_SWEAT_SHEET_PATH = 'assets/fx/modern/sweat-sheet.png'
export const MODERN_SWEAT_FRAMES = 4
export const MODERN_SWEAT_CELL = 64

export interface ModernVfxGameplaySnapshot {
  readonly speedKmh: number
  readonly powerRatio: number
  readonly isNervous: boolean
  readonly isDanger: boolean
  readonly threatRatio: number
  readonly riderX: number
  readonly riderY: number
  readonly riderHeight: number
  readonly chaserX: number
  readonly chaserY: number
}

interface PooledParticleSlot {
  readonly particle: PIXI.Particle
  active: boolean
  life: number
  maxLife: number
  vx: number
  vy: number
  gravity: number
  baseScale: number
  isSweat: boolean
}

interface AmbientParticleSlot {
  readonly particle: PIXI.Particle
  vx: number
  vy: number
  phase: number
  baseAlpha: number
}

interface SpeedLineSlot {
  readonly gfx: PIXI.Graphics
  x: number
  yRatio: number
  speedMul: number
  length: number
}

export async function loadModernSweatTextures(): Promise<PIXI.Texture[]> {
  const alias = 'modern-fx-sweat-sheet'
  try {
    let base = PIXI.Assets.get(alias) as PIXI.Texture | undefined
    if (!base) {
      base = (await PIXI.Assets.load({ alias, src: MODERN_SWEAT_SHEET_PATH })) as PIXI.Texture
    }
    if (!base?.source) return []
    base.source.scaleMode = 'linear'
    return Array.from({ length: MODERN_SWEAT_FRAMES }, (_, i) =>
      new PIXI.Texture({
        source: base!.source,
        frame: new PIXI.Rectangle(i * MODERN_SWEAT_CELL, 0, MODERN_SWEAT_CELL, MODERN_SWEAT_CELL),
      }),
    )
  } catch {
    return []
  }
}

export class ModernVfxSystem implements ModernVisualModule {
  readonly id = 'modern-vfx-system'

  /** 掛載於 roadLayer（路面光影與騎士頭尾燈） */
  readonly roadLightContainer = new PIXI.Container()
  /** 掛載於 fxLayer（速度線、汗珠／塵土／氛圍粒子池、零重繪危險呼吸邊框） */
  readonly fxContainer = new PIXI.Container()

  private readonly env: ModernEnvironmentConfig
  private readonly quality: QualitySettings
  private readonly vfx: VfxEffectProfile
  private readonly sweatFrames: readonly PIXI.Texture[]

  private area: SafePlayArea
  private elapsed = 0
  private dangerAlpha = 0
  private sweatAccum = 0
  private dustAccum = 0

  // 路面與騎士主動光影（建置一次、僅更新座標與 alpha）
  private headlightCone = new PIXI.Graphics()
  private taillightGlow = new PIXI.Graphics()
  private roadSheenContainer = new PIXI.Container()
  private sheenBars: Array<{ gfx: PIXI.Graphics; x: number; yOffset: number }> = []

  // 零重繪危險紅光邊框
  private dangerVignette = new PIXI.Graphics()

  // 預分配速度線池
  private speedLinesContainer = new PIXI.Container()
  private speedLines: SpeedLineSlot[] = []

  // 固定容量 ParticleContainer 回收池
  private vfxPoolContainer!: PIXI.ParticleContainer
  private vfxSlots: PooledParticleSlot[] = []
  private ambientPoolContainer!: PIXI.ParticleContainer
  private ambientSlots: AmbientParticleSlot[] = []

  private snap: ModernVfxGameplaySnapshot = {
    speedKmh: 24,
    powerRatio: 1.0,
    isNervous: false,
    isDanger: false,
    threatRatio: 0.2,
    riderX: 800,
    riderY: 590,
    riderHeight: 275,
    chaserX: 300,
    chaserY: 590,
  }

  constructor(
    env: ModernEnvironmentConfig,
    area: SafePlayArea,
    quality: QualitySettings,
    vfx: VfxEffectProfile,
    sweatFrames: readonly PIXI.Texture[],
  ) {
    this.env = env
    this.area = area
    this.quality = quality
    this.vfx = vfx
    this.sweatFrames = sweatFrames

    this._buildRoadLights()
    this._buildDangerVignette()
    this._buildSpeedLines()
    this._buildParticlePools()
    this._layout(area)
  }

  private _buildRoadLights(): void {
    this.headlightCone.blendMode = 'add'
    this.headlightCone.poly([0, -6, 260, -56, 260, 74, 0, 10]).fill({ color: 0xfff3c4, alpha: 0.14 })
    this.headlightCone.poly([0, -3, 180, -30, 180, 42, 0, 5]).fill({ color: 0xfffbeb, alpha: 0.12 })

    this.taillightGlow.blendMode = 'add'
    this.taillightGlow.circle(0, 0, 26).fill({ color: 0xef4444, alpha: 0.14 })
    this.taillightGlow.circle(0, 0, 12).fill({ color: 0xf87171, alpha: 0.28 })
    this.taillightGlow.circle(0, 0, 5).fill({ color: 0xfee2e2, alpha: 0.55 })

    // 濕滑柏油路面柔和環境反光條（PERFORMANCE 自動精簡關閉）
    this.roadSheenContainer.visible = this.quality.tier !== 'PERFORMANCE'
    if (this.roadSheenContainer.visible) {
      const sheenCol = this.env.palette.focalLight.rimLight
      const count = this.quality.tier === 'ULTRA' ? 6 : 4
      for (let i = 0; i < count; i++) {
        const g = new PIXI.Graphics()
        const w = 90 + (i % 3) * 55
        g.roundRect(0, 0, w, 4, 2).fill({ color: sheenCol, alpha: 0.08 })
        g.blendMode = 'add'
        this.roadSheenContainer.addChild(g)
        this.sheenBars.push({
          gfx: g,
          x: (i / count) * this.area.viewportWidth,
          yOffset: 24 + (i % 3) * 26,
        })
      }
    }

    this.roadLightContainer.addChild(this.roadSheenContainer, this.headlightCone, this.taillightGlow)
  }

  private _buildDangerVignette(): void {
    this.dangerVignette.alpha = 0
    this.fxContainer.addChild(this.dangerVignette)
  }

  private _redrawDangerVignetteGeometry(): void {
    const W = this.area.viewportWidth
    const H = this.area.viewportHeight
    const bw = W / 7
    const bh = H / 9
    this.dangerVignette.clear()
    for (let i = 0; i < 6; i++) {
      const t = i / 6
      const aa = (1 - t) * 0.7
      this.dangerVignette.rect(0, 0, bw * (1 - t * 0.5), H).fill({ color: this.vfx.dangerVignetteColor, alpha: aa * 0.16 })
      this.dangerVignette.rect(W - bw * (1 - t * 0.5), 0, bw * (1 - t * 0.5), H).fill({ color: this.vfx.dangerVignetteColor, alpha: aa * 0.16 })
      this.dangerVignette.rect(0, 0, W, bh * (1 - t * 0.5)).fill({ color: this.vfx.dangerVignetteColor, alpha: aa * 0.12 })
      this.dangerVignette.rect(0, H - bh * (1 - t * 0.5), W, bh * (1 - t * 0.5)).fill({ color: this.vfx.dangerVignetteColor, alpha: aa * 0.12 })
    }
  }

  private _buildSpeedLines(): void {
    this.speedLinesContainer.alpha = 0
    const count = this.vfx.speedLineMaxCount
    for (let i = 0; i < count; i++) {
      const g = new PIXI.Graphics()
      const length = 90 + (i % 4) * 48
      g.roundRect(0, 0, length, 2.2, 1.1).fill({ color: 0xe0f2fe, alpha: 0.45 })
      g.blendMode = 'add'
      // 避開中央角色主體區：分布於上方安全帶 (0.16..0.34) 與路面下方帶 (0.82..0.95)
      const isTop = i % 2 === 0
      const yRatio = isTop ? 0.16 + ((i * 7) % 18) * 0.01 : 0.82 + ((i * 5) % 13) * 0.01
      const x = ((i * 197) % 1000) / 1000 * this.area.viewportWidth
      g.x = x
      g.y = this.area.viewportHeight * yRatio
      this.speedLinesContainer.addChild(g)
      this.speedLines.push({
        gfx: g,
        x,
        yRatio,
        speedMul: 1.5 + (i % 3) * 0.45,
        length,
      })
    }
    this.fxContainer.addChild(this.speedLinesContainer)
  }

  private _buildParticlePools(): void {
    // 1. 統一 VFX 粒子池（汗珠 + 輪胎揚塵／水花）
    this.vfxPoolContainer = new PIXI.ParticleContainer({
      dynamicProperties: {
        position: true,
        scale: true,
        color: true,
        rotation: false,
        uvs: true,
      },
    })
    const totalVfx = Math.max(12, Math.min(this.quality.maxVfxParticles, 64))
    const sweatCap = Math.min(this.vfx.sweatMaxParticles, Math.floor(totalVfx * 0.45))
    const defaultSweatTex = this.sweatFrames[0] ?? PIXI.Texture.WHITE

    for (let i = 0; i < totalVfx; i++) {
      const isSweat = i < sweatCap
      const particle = new PIXI.Particle({
        texture: isSweat ? defaultSweatTex : PIXI.Texture.WHITE,
        x: -9999,
        y: -9999,
        scaleX: 0,
        scaleY: 0,
        alpha: 0,
        anchorX: 0.5,
        anchorY: 0.5,
        tint: isSweat ? 0xffffff : 0xcbd5e1,
      })
      this.vfxPoolContainer.addParticle(particle)
      this.vfxSlots.push({
        particle,
        active: false,
        life: 0,
        maxLife: 1,
        vx: 0,
        vy: 0,
        gravity: isSweat ? 240 : 60,
        baseScale: isSweat ? 0.5 : 0.35,
        isSweat,
      })
    }

    // 2. 主題氛圍粒子池（合批繪製，依 4 級畫質縮放）
    this.ambientPoolContainer = new PIXI.ParticleContainer({
      dynamicProperties: {
        position: true,
        scale: false,
        color: true,
        rotation: false,
        uvs: false,
      },
    })
    const primaryStyle = this.env.particleStyles.find(p => p.type !== 'stars')
    if (primaryStyle && this.quality.enableAmbientEffects) {
      const count = Math.min(
        this.quality.maxAmbientParticles,
        Math.max(8, Math.round(28 * primaryStyle.density)),
      )
      if (primaryStyle.additive) {
        this.ambientPoolContainer.blendMode = 'add'
      }
      for (let i = 0; i < count; i++) {
        const sx = ((i * 2654435761) % 1000) / 1000 * this.area.viewportWidth
        const sy = this.area.topHudSafeY + ((i * 1597334677) % 1000) / 1000 * (this.area.groundBaselineY - this.area.topHudSafeY)
        const sz = (3 + (i % 4) * 1.4) / 16
        const baseAlpha = 0.16 + (i % 4) * 0.08
        const particle = new PIXI.Particle({
          texture: PIXI.Texture.WHITE,
          x: sx,
          y: sy,
          scaleX: sz,
          scaleY: sz,
          alpha: baseAlpha,
          anchorX: 0.5,
          anchorY: 0.5,
          tint: primaryStyle.color,
        })
        this.ambientPoolContainer.addParticle(particle)
        this.ambientSlots.push({
          particle,
          vx: -18 - (i % 5) * 9,
          vy: (i % 2 === 0 ? -1 : 1) * (6 + (i % 3) * 4),
          phase: i * 0.9,
          baseAlpha,
        })
      }
    }

    this.fxContainer.addChild(this.ambientPoolContainer, this.vfxPoolContainer)
  }

  /** 每幀接收只讀遊戲狀態快照（絕不修改 GameState） */
  syncGameplayState(snapshot: ModernVfxGameplaySnapshot): void {
    this.snap = snapshot
  }

  get activeVfxParticleCount(): number {
    let n = 0
    for (const s of this.vfxSlots) if (s.active) n++
    return n
  }

  get totalPooledCapacity(): number {
    return this.vfxSlots.length + this.ambientSlots.length
  }

  private _spawnFromPool(isSweat: boolean): PooledParticleSlot | null {
    for (const s of this.vfxSlots) {
      if (!s.active && s.isSweat === isSweat) return s
    }
    return null
  }

  private _spawnSweat(): void {
    const slot = this._spawnFromPool(true)
    if (!slot) return
    const sz = this.snap.isDanger ? 38 : 28
    const scale = (sz / MODERN_SWEAT_CELL) * this.area.viewportScale
    slot.active = true
    slot.maxLife = 0.62 + Math.random() * 0.34
    slot.life = slot.maxLife
    slot.vx = -25 + (Math.random() - 0.5) * 65
    slot.vy = -125 - Math.random() * 75
    slot.gravity = 260
    slot.baseScale = scale
    slot.particle.x = this.snap.riderX + (Math.random() - 0.65) * 48
    slot.particle.y = this.snap.riderY - this.snap.riderHeight * 0.80 + Math.random() * 18
    slot.particle.scaleX = scale
    slot.particle.scaleY = scale
    slot.particle.alpha = 0.95
    if (this.sweatFrames.length > 0) {
      slot.particle.texture = this.sweatFrames[0]
    }
  }

  private _spawnTireDust(originX: number, originY: number, roadSpeedPx: number): void {
    const slot = this._spawnFromPool(false)
    if (!slot) return
    const scale = (0.22 + Math.random() * 0.28) * this.area.viewportScale
    slot.active = true
    slot.maxLife = 0.35 + Math.random() * 0.25
    slot.life = slot.maxLife
    slot.vx = -Math.max(90, roadSpeedPx * 0.55) - Math.random() * 55
    slot.vy = -18 - Math.random() * 34
    slot.gravity = 70
    slot.baseScale = scale
    slot.particle.x = originX - 28 * this.area.viewportScale
    slot.particle.y = originY - 4
    slot.particle.scaleX = scale
    slot.particle.scaleY = scale
    slot.particle.alpha = 0.28
  }

  private _layout(area: SafePlayArea): void {
    this.area = area
    this._redrawDangerVignetteGeometry()
    for (const s of this.speedLines) {
      s.gfx.y = area.viewportHeight * s.yRatio
    }
  }

  update(dt: number, roadDeltaPx: number): void {
    this.elapsed += dt
    const W = this.area.viewportWidth
    const roadSpeedPx = dt > 0.0001 ? roadDeltaPx / dt : 0

    // 1. 騎士前燈光錐＋危險脈衝尾燈
    const scale = this.area.viewportScale
    this.headlightCone.x = this.snap.riderX + 42 * scale
    this.headlightCone.y = this.snap.riderY - this.snap.riderHeight * 0.44
    this.headlightCone.scale.set(scale * (this.snap.powerRatio >= this.vfx.sprintPowerRatioThreshold ? 1.15 : 1.0), scale)
    this.headlightCone.alpha = this.snap.powerRatio >= this.vfx.sprintPowerRatioThreshold ? 1.0 : 0.78

    this.taillightGlow.x = this.snap.riderX - 54 * scale
    this.taillightGlow.y = this.snap.riderY - this.snap.riderHeight * 0.38
    const pulseHz = this.snap.isDanger ? 9.5 : 3.2
    const pulse = 0.55 + 0.45 * Math.sin(this.elapsed * pulseHz)
    this.taillightGlow.alpha = this.snap.isDanger ? 0.55 + 0.45 * pulse : 0.35 + 0.25 * pulse

    // 路面環境反光條捲動
    if (this.roadSheenContainer.visible) {
      for (const bar of this.sheenBars) {
        bar.x -= roadDeltaPx * 0.92
        if (bar.x < -160) bar.x += W + 240
        bar.gfx.x = bar.x
        bar.gfx.y = this.area.groundBaselineY + bar.yOffset
      }
    }

    // 2. 零重繪危險呼吸邊框（僅調變 alpha）
    if (this.snap.isDanger) {
      const target = this.vfx.dangerMaxAlpha * (0.72 + 0.28 * Math.sin(this.elapsed * 7.5))
      this.dangerAlpha = Math.min(this.vfx.dangerMaxAlpha, this.dangerAlpha + (target - this.dangerAlpha) * Math.min(1, dt * 8))
    } else {
      this.dangerAlpha = Math.max(0, this.dangerAlpha - dt * 1.4)
    }
    this.dangerVignette.alpha = this.dangerAlpha

    // 3. 衝刺速度線
    const sprintIntensity = Math.max(0, Math.min(1, (this.snap.powerRatio - 1.02) / 0.25))
    this.speedLinesContainer.alpha = sprintIntensity * 0.75
    if (sprintIntensity > 0.02) {
      for (const s of this.speedLines) {
        s.x -= Math.max(roadDeltaPx, 10) * s.speedMul
        if (s.x < -s.length - 40) s.x = W + 40 + Math.random() * 140
        s.gfx.x = s.x
      }
    }

    // 4. 固定容量汗珠與輪胎揚塵粒子池更新
    const sweatRate = this.snap.isDanger ? 4.2 : this.snap.isNervous ? 1.6 : 0
    if (sweatRate > 0) {
      this.sweatAccum += dt * sweatRate
      while (this.sweatAccum >= 1) {
        this._spawnSweat()
        this.sweatAccum -= 1
      }
    }

    const dustRate = this.snap.powerRatio >= this.vfx.sprintPowerRatioThreshold ? 14 : roadSpeedPx > 140 ? 6 : 0
    if (dustRate > 0 && this.quality.tier !== 'PERFORMANCE') {
      this.dustAccum += dt * dustRate
      while (this.dustAccum >= 1) {
        this._spawnTireDust(this.snap.riderX, this.snap.riderY, roadSpeedPx)
        this.dustAccum -= 1
      }
    }

    const frameCount = this.sweatFrames.length
    for (const s of this.vfxSlots) {
      if (!s.active) continue
      s.life -= dt
      if (s.life <= 0) {
        s.active = false
        s.particle.alpha = 0
        s.particle.scaleX = 0
        s.particle.scaleY = 0
        continue
      }
      s.vy += s.gravity * dt
      s.particle.x += s.vx * dt
      s.particle.y += s.vy * dt
      const progress = 1 - s.life / s.maxLife
      s.particle.alpha = (s.isSweat ? 0.95 : 0.30) * (1 - progress)
      if (s.isSweat && frameCount > 0) {
        const idx = Math.min(frameCount - 1, Math.floor(progress * frameCount))
        s.particle.texture = this.sweatFrames[idx]
      }
    }

    // 5. 主題氛圍環境粒子池更新
    for (const a of this.ambientSlots) {
      a.particle.x += (a.vx - roadDeltaPx * 0.25) * dt * 10
      a.particle.y += Math.sin(this.elapsed * 1.6 + a.phase) * a.vy * dt
      if (a.particle.x < -20) a.particle.x = W + 20
      a.particle.alpha = a.baseAlpha * (0.65 + 0.35 * Math.sin(this.elapsed * 2.2 + a.phase))
    }
  }

  resize(area: SafePlayArea): void {
    this._layout(area)
  }

  destroy(): void {
    this.roadLightContainer.destroy({ children: true })
    this.fxContainer.destroy({ children: true })
    this.sheenBars = []
    this.speedLines = []
    this.vfxSlots = []
    this.ambientSlots = []
  }
}
