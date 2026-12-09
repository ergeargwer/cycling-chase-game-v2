// Phase 4A — Modern Mode 六層電影感視差環境引擎（ModernParallaxWorld）
//
// 嚴格僅供 Modern Mode 使用（Retro Mode 維持 retro-parallax.ts 100% 獨立隔離）。
// 層級架構（對齊 ART-BIBLE.md §8）：
// - L0 Sky (0.05×)：多段夜空漸層＋合批星塵＋安全區月亮（恆低於 topHudSafeY）
// - L1 Far (0.18×)：無縫橫向 TilingSprite 遠景山巒／城市天際線
// - L2 Mid (0.45×)：無縫橫向 TilingSprite 中景建築／地貌（底部含延伸路基，徹底消除黑帶斷層）
// - L3 Near (0.88×)：等比例高大路燈（~320px @ 760p）＋預烘焙柔和光錐與路面光斑
// - L4 Road (1.00×)：由 ChaseScene 依 TerrainModel 繪製之平滑坡道路面與接觸陰影
// - L6 Fore (1.25×)：高速掠過之前景暗剪影／散景光斑（依 QualitySettings 自動開關）

import * as PIXI from 'pixi.js'
import type { QualitySettings, SafePlayArea } from '../visual-types'
import type { ModernEnvironmentConfig } from './environment-types'
import type { ModernVisualModule } from '../modern/modern-renderer-boundary'
import { unloadAssetAlias } from '../../asset-loader'

export interface ModernEnvironmentTextures {
  readonly themeId: string
  readonly l1Far: PIXI.Texture
  readonly l2Mid: PIXI.Texture
  readonly l3Lamp: PIXI.Texture | null
  readonly loadedAliases: readonly string[]
}

/** 檢查主題是否已具備正式 Modern 多層視差素材（Pilot 期間僅已升級主題啟用） */
export function hasModernEnvironmentAssets(env: ModernEnvironmentConfig): boolean {
  const l1 = env.parallaxLayers.find(l => l.layer === 'L1')?.assetPath
  const l2 = env.parallaxLayers.find(l => l.layer === 'L2')?.assetPath
  return Boolean(l1 && l2)
}

/** 載入主題專屬 Modern 視差貼圖包（失敗時回傳 null，安全退回既有背景） */
export async function loadModernEnvironmentTextures(
  env: ModernEnvironmentConfig,
): Promise<ModernEnvironmentTextures | null> {
  const l1Path = env.parallaxLayers.find(l => l.layer === 'L1')?.assetPath
  const l2Path = env.parallaxLayers.find(l => l.layer === 'L2')?.assetPath
  const l3Path = env.parallaxLayers.find(l => l.layer === 'L3')?.assetPath
  if (!l1Path || !l2Path) return null

  const loadedAliases: string[] = []
  const loadOne = async (suffix: string, src: string): Promise<PIXI.Texture | null> => {
    const alias = `modern-env-${env.themeId}-${suffix}`
    try {
      const existing = PIXI.Assets.get(alias) as PIXI.Texture | undefined
      if (existing) {
        existing.source.scaleMode = 'linear'
        return existing
      }
      const tex = (await PIXI.Assets.load({ alias, src })) as PIXI.Texture
      if (tex?.source) tex.source.scaleMode = 'linear'
      loadedAliases.push(alias)
      return tex
    } catch {
      return null
    }
  }

  const [l1Far, l2Mid, l3Lamp] = await Promise.all([
    loadOne('l1', l1Path),
    loadOne('l2', l2Path),
    l3Path ? loadOne('l3', l3Path) : Promise.resolve(null),
  ])

  if (!l1Far || !l2Mid) return null
  return { themeId: env.themeId, l1Far, l2Mid, l3Lamp, loadedAliases }
}

/** 主題切換時安全卸載 Modern 環境貼圖，避免跨主題 VRAM 累積 */
export async function unloadModernEnvironmentTextures(
  bundle: ModernEnvironmentTextures | null,
): Promise<void> {
  if (!bundle) return
  await Promise.all(bundle.loadedAliases.map(a => unloadAssetAlias(a)))
}

interface LampInstance {
  readonly container: PIXI.Container
  readonly glow: PIXI.Graphics
  x: number
}

interface ForeSilhouette {
  readonly gfx: PIXI.Graphics
  x: number
  baseYRatio: number
}

export class ModernParallaxWorld implements ModernVisualModule {
  readonly id = 'modern-parallax-world'

  /** 掛載於 bgLayer（位於路面與角色後方） */
  readonly backContainer = new PIXI.Container()
  /** 掛載於 fxLayer（位於角色前方，依畫質決定是否顯示 L6） */
  readonly foreContainer = new PIXI.Container()

  private readonly env: ModernEnvironmentConfig
  private readonly textures: ModernEnvironmentTextures
  private readonly quality: QualitySettings
  private readonly getGroundYAt: (screenX: number) => number

  private area: SafePlayArea
  private skyGfx = new PIXI.Graphics()
  private starGfx = new PIXI.Graphics()
  private moonContainer = new PIXI.Container()
  private l1Tile!: PIXI.TilingSprite
  private l2Tile!: PIXI.TilingSprite
  private fogBandGfx = new PIXI.Graphics()
  private lampLayer = new PIXI.Container()
  private lamps: LampInstance[] = []
  private foreItems: ForeSilhouette[] = []

  private l1Speed: number
  private l2Speed: number
  private l3Speed: number
  private l6Speed: number
  private elapsed = 0
  private lampSpacing = 540

  constructor(
    env: ModernEnvironmentConfig,
    textures: ModernEnvironmentTextures,
    area: SafePlayArea,
    quality: QualitySettings,
    getGroundYAt: (screenX: number) => number,
  ) {
    this.env = env
    this.textures = textures
    this.area = area
    this.quality = quality
    this.getGroundYAt = getGroundYAt

    this.l1Speed = env.parallaxLayers.find(l => l.layer === 'L1')?.speed ?? 0.18
    this.l2Speed = env.parallaxLayers.find(l => l.layer === 'L2')?.speed ?? 0.45
    this.l3Speed = env.parallaxLayers.find(l => l.layer === 'L3')?.speed ?? 0.88
    this.l6Speed = env.parallaxLayers.find(l => l.layer === 'L6')?.speed ?? 1.25

    this.backContainer.addChild(this.skyGfx, this.starGfx, this.moonContainer)

    this.l1Tile = new PIXI.TilingSprite({
      texture: textures.l1Far,
      width: area.viewportWidth,
      height: textures.l1Far.height,
    })
    this.l2Tile = new PIXI.TilingSprite({
      texture: textures.l2Mid,
      width: area.viewportWidth,
      height: textures.l2Mid.height,
    })

    this.backContainer.addChild(this.l1Tile, this.fogBandGfx, this.l2Tile, this.lampLayer)

    this._buildStarsAndMoon()
    this._buildLamps()
    this._buildForeground()
    this._layout(area)
  }

  private _buildStarsAndMoon(): void {
    const W = this.area.viewportWidth
    const horizonY = this.area.groundBaselineY * 0.62

    // 單一合批 Graphics 繪製星塵（取代舊版 55 個獨立 Graphics 節點）
    this.starGfx.clear()
    const count = this.quality.tier === 'PERFORMANCE' ? 24 : 52
    for (let i = 0; i < count; i++) {
      // 確定性偽隨機，避免 resize 時閃跳
      const sx = ((i * 2654435761) % 1000) / 1000 * W
      const sy = ((i * 1597334677) % 1000) / 1000 * horizonY
      const r = 0.6 + (i % 3) * 0.45
      const alpha = 0.25 + (i % 5) * 0.13
      this.starGfx.circle(sx, sy, r).fill({ color: 0xfff8e7, alpha })
    }

    // 月亮（固定位於 topHudSafeY 下方安全區，絕不被頂部 HUD 遮擋）
    this.moonContainer.removeChildren()
    const accent = this.env.palette.focalLight.rimLight
    const glow = new PIXI.Graphics()
    for (let r = 46; r >= 22; r -= 8) {
      glow.circle(0, 0, r).fill({ color: accent, alpha: ((50 - r) / 50) * 0.09 })
    }
    glow.circle(0, 0, 18).fill({ color: 0xfff1c9, alpha: 0.96 })
    const cutout = new PIXI.Graphics()
    cutout.circle(10, -4, 15).fill({ color: this.env.palette.environment.skyTop })
    this.moonContainer.addChild(glow, cutout)
  }

  private _buildLamps(): void {
    this.lampLayer.removeChildren()
    this.lamps = []
    const W = this.area.viewportWidth
    const lampColor = this.env.palette.focalLight.keyLight
    const spacing = Math.max(420, Math.round(540 * this.area.viewportScale))
    this.lampSpacing = spacing
    const count = Math.ceil((W + spacing * 2) / spacing)

    for (let i = 0; i < count; i++) {
      const container = new PIXI.Container()
      const glow = new PIXI.Graphics()
      glow.blendMode = 'add'
      container.addChild(glow)

      if (this.textures.l3Lamp) {
        const sp = new PIXI.Sprite(this.textures.l3Lamp)
        // 燈桿基座位於貼圖下方中心偏左（cx=56/160=0.35, bottom=404/420=0.962）
        sp.anchor.set(0.35, 0.962)
        container.addChild(sp)
      }

      const x = i * spacing
      container.x = x
      container.y = this.getGroundYAt(x)
      this.lampLayer.addChild(container)
      this.lamps.push({ container, glow, x })
    }
    this._redrawLampGlows(lampColor)
  }

  private _redrawLampGlows(lampColor: number): void {
    const lampH = Math.round(320 * this.area.viewportScale)
    const lampW = Math.round(lampH * (160 / 420))
    const bulbX = lampW * 0.41
    const bulbY = -lampH * 0.855
    const coneAlpha = this.quality.glowQuality === 'high' ? 0.14 : this.quality.glowQuality === 'medium' ? 0.10 : 0.07

    for (const item of this.lamps) {
      if (item.container.children.length > 1) {
        const sp = item.container.children[1] as PIXI.Sprite
        sp.width = lampW
        sp.height = lampH
      }
      const g = item.glow
      g.clear()
      // 柔和燈頭光暈（多層低透明圓取代耗能 BlurFilter）
      g.circle(bulbX, bulbY, 34 * this.area.viewportScale).fill({ color: lampColor, alpha: coneAlpha * 0.7 })
      g.circle(bulbX, bulbY, 18 * this.area.viewportScale).fill({ color: 0xfff5d6, alpha: coneAlpha * 1.4 })
      // 向下投射光錐
      g.poly([
        bulbX - 10 * this.area.viewportScale, bulbY + 4,
        bulbX + 10 * this.area.viewportScale, bulbY + 4,
        bulbX + 135 * this.area.viewportScale, 26,
        bulbX - 115 * this.area.viewportScale, 26,
      ]).fill({ color: lampColor, alpha: coneAlpha })
      // 路面溫暖光斑
      g.ellipse(bulbX, 18, 110 * this.area.viewportScale, 18 * this.area.viewportScale)
        .fill({ color: lampColor, alpha: coneAlpha * 0.95 })
    }
  }

  private _buildForeground(): void {
    this.foreContainer.removeChildren()
    this.foreItems = []
    this.foreContainer.visible = this.quality.enableForegroundOcclusion
    if (!this.quality.enableForegroundOcclusion) return

    const W = this.area.viewportWidth
    const accent = this.env.palette.focalLight.rimLight
    const count = this.quality.tier === 'ULTRA' ? 5 : 3
    for (let i = 0; i < count; i++) {
      const gfx = new PIXI.Graphics()
      // 柔和高速前景散景光斑（不遮擋騎士與追逐者剪影）
      const r = 16 + (i % 3) * 10
      gfx.circle(0, 0, r).fill({ color: accent, alpha: 0.08 })
      gfx.circle(0, 0, r * 0.5).fill({ color: 0xffe4a0, alpha: 0.06 })
      gfx.blendMode = 'add'
      const x = (i / count) * (W + 400)
      const baseYRatio = 0.84 + (i % 3) * 0.04
      gfx.x = x
      gfx.y = this.area.viewportHeight * baseYRatio
      this.foreContainer.addChild(gfx)
      this.foreItems.push({ gfx, x, baseYRatio })
    }
  }

  private _layout(area: SafePlayArea): void {
    this.area = area
    const W = area.viewportWidth
    const H = area.viewportHeight
    const gY = area.groundBaselineY

    // L0 多段夜空漸層（覆蓋至 gY + 60，杜絕任何黑帶縫隙）
    this.skyGfx.clear()
    const topC = this.env.palette.environment.skyTop
    const horC = this.env.palette.environment.skyHorizon
    const bands = 12
    const skyH = gY + 60
    const bandH = Math.ceil(skyH / bands) + 1
    for (let i = 0; i < bands; i++) {
      const t = i / (bands - 1)
      const col = lerpRgb(topC, horC, t)
      this.skyGfx.rect(0, i * (skyH / bands), W, bandH).fill({ color: col })
    }

    // L0 月亮安全座標（保證低於 topHudSafeY 且避開右上路線剖面小地圖）
    this.moonContainer.x = W * 0.70
    this.moonContainer.y = Math.max(area.topHudSafeY + 42, H * 0.19)

    // L1 遠景山巒／天際線（寬高比鎖定無變形，底緣延伸至 gY + 60）
    const l1Scale = (H * 0.56) / this.textures.l1Far.height
    this.l1Tile.width = W
    this.l1Tile.height = this.textures.l1Far.height * l1Scale
    this.l1Tile.tileScale.set(l1Scale, l1Scale)
    this.l1Tile.x = 0
    this.l1Tile.y = gY - this.l1Tile.height + 64

    // L1→L2 大氣薄霧過渡帶
    this.fogBandGfx.clear()
    this.fogBandGfx
      .rect(0, gY - H * 0.34, W, H * 0.24)
      .fill({ color: this.env.fogColor, alpha: this.env.fogAlpha * 0.6 })

    // L2 中景建築群（人行道底緣對齊 gY - 4，延伸路基覆蓋至 gY + 68，徹底消除黑帶斷層）
    const l2Scale = (H * 0.52) / this.textures.l2Mid.height
    this.l2Tile.width = W
    this.l2Tile.height = this.textures.l2Mid.height * l2Scale
    this.l2Tile.tileScale.set(l2Scale, l2Scale)
    this.l2Tile.x = 0
    this.l2Tile.y = gY - this.l2Tile.height * 0.865

    // L3 路燈尺寸與位置重排
    this._redrawLampGlows(this.env.palette.focalLight.keyLight)
    for (const item of this.lamps) {
      item.container.y = this.getGroundYAt(item.x) + 6
    }

    // L6 前景位置更新
    for (const f of this.foreItems) {
      f.gfx.y = H * f.baseYRatio
    }
  }

  update(dt: number, roadDeltaPx: number): void {
    this.elapsed += dt
    const W = this.area.viewportWidth

    // 輕微星塵閃爍（單一 alpha 調變，零重繪）
    this.starGfx.alpha = 0.78 + Math.sin(this.elapsed * 1.4) * 0.14

    // L1 / L2 無縫橫向視差捲動
    this.l1Tile.tilePosition.x -= roadDeltaPx * this.l1Speed
    this.l2Tile.tilePosition.x -= roadDeltaPx * this.l2Speed

    // L3 等比例高大路燈貼地捲動
    const totalSpan = this.lamps.length * this.lampSpacing
    for (const item of this.lamps) {
      item.x -= roadDeltaPx * this.l3Speed
      if (item.x < -this.lampSpacing * 0.6) {
        item.x += totalSpan
      }
      item.container.x = item.x
      item.container.y = this.getGroundYAt(item.x) + 6
    }

    // L6 高速前景散景捲動
    if (this.foreContainer.visible) {
      for (const f of this.foreItems) {
        f.x -= roadDeltaPx * this.l6Speed
        if (f.x < -80) f.x += W + 260
        f.gfx.x = f.x
      }
    }
  }

  resize(area: SafePlayArea): void {
    this._layout(area)
    this._buildStarsAndMoon()
  }

  destroy(): void {
    this.backContainer.destroy({ children: true })
    this.foreContainer.destroy({ children: true })
    this.lamps = []
    this.foreItems = []
  }
}

function lerpRgb(c1: number, c2: number, t: number): number {
  const r1 = (c1 >> 16) & 0xff
  const g1 = (c1 >> 8) & 0xff
  const b1 = c1 & 0xff
  const r2 = (c2 >> 16) & 0xff
  const g2 = (c2 >> 8) & 0xff
  const b2 = c2 & 0xff
  const r = Math.round(r1 + (r2 - r1) * t)
  const g = Math.round(g1 + (g2 - g1) * t)
  const b = Math.round(b1 + (b2 - b1) * t)
  return (r << 16) | (g << 8) | b
}
