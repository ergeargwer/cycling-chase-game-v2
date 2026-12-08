// Phase 4D — Modern Mode 電影動態相機與演出控制器（CameraController）
//
// 嚴格僅供 Modern Mode 使用（Retro Mode 100% 獨立隔離）。
// 核心職責：
// 1. 解決 Phase 0「震動只震 gameLayer 造成角色與路面分離」缺陷：
//    roadLayer 與 gameLayer 1:1 同步微震、bg/midLayer 採 0.35× 景深微震、hudLayer 絕對穩定。
// 2. 依既有只讀 GameState 狀態提供平順鏡頭演出：
//    - 開場 0.75s 電影平順定鏡（1.04 → 1.00）
//    - DANGER 狀態平順微推鏡（zoom → 1.035）＋微幅克制震動（不干擾辨識）
//    - SPRINT 狀態（powerRatio >= 1.15）微幅前瞻構圖偏移（看到更多前方夜路）
//    - 進入 DANGER / RETURNING 邊緣觸發柔和阻尼衝擊波
//    - PAUSE / FINISH 立即平順歸零，絕不殘留抖動

import * as PIXI from 'pixi.js'
import type { SafePlayArea } from '../visual-types'
import type { ModernVisualModule } from './modern-renderer-boundary'

export interface CameraWorldTargets {
  readonly bgLayer: PIXI.Container
  readonly midLayer: PIXI.Container
  readonly roadLayer: PIXI.Container
  readonly gameLayer: PIXI.Container
  readonly fxLayer: PIXI.Container
}

export interface CameraGameplaySnapshot {
  readonly isRunning: boolean
  readonly isPaused: boolean
  readonly isFinished: boolean
  readonly isDanger: boolean
  readonly powerRatio: number
  readonly dogState: string
  readonly shakeMul: number
}

export class CameraController implements ModernVisualModule {
  readonly id = 'modern-camera-controller'

  private readonly targets: CameraWorldTargets
  private area: SafePlayArea

  private zoom = 1.04
  private offsetX = 0
  private offsetY = 0
  private trauma = 0
  private introTimer = 0.75
  private elapsed = 0

  private wasDanger = false
  private prevDogState = 'chasing'

  private snap: CameraGameplaySnapshot = {
    isRunning: true,
    isPaused: false,
    isFinished: false,
    isDanger: false,
    powerRatio: 1.0,
    dogState: 'chasing',
    shakeMul: 1.0,
  }

  constructor(targets: CameraWorldTargets, area: SafePlayArea) {
    this.targets = targets
    this.area = area
  }

  get currentZoom(): number {
    return this.zoom
  }

  get currentTrauma(): number {
    return this.trauma
  }

  /** 只讀同步遊戲狀態快照，偵測狀態切換邊緣給予克制阻尼提示 */
  syncGameplayState(snapshot: CameraGameplaySnapshot): void {
    if (snapshot.isDanger && !this.wasDanger) {
      this.addTrauma(0.32 * snapshot.shakeMul)
    }
    if (snapshot.dogState === 'returning' && this.prevDogState !== 'returning') {
      this.addTrauma(0.24 * snapshot.shakeMul)
    }
    this.wasDanger = snapshot.isDanger
    this.prevDogState = snapshot.dogState
    this.snap = snapshot
  }

  addTrauma(amount: number): void {
    this.trauma = Math.min(1.0, this.trauma + Math.max(0, amount))
  }

  update(dt: number, _roadDeltaPx: number): void {
    this.elapsed += dt
    if (this.introTimer > 0) {
      this.introTimer = Math.max(0, this.introTimer - dt)
    }

    const active = this.snap.isRunning && !this.snap.isPaused && !this.snap.isFinished

    // 1. 計算目標縮放（始終 >= 1.00，確保絕不露出畫面黑邊）
    let targetZoom = 1.0
    let targetOffsetX = 0
    if (this.introTimer > 0) {
      const t = this.introTimer / 0.75
      targetZoom = 1.0 + 0.035 * t * t
    } else if (active) {
      if (this.snap.isDanger) {
        targetZoom = 1.035
      } else if (this.snap.powerRatio >= 1.15) {
        targetZoom = 1.012
        targetOffsetX = -12 * this.area.viewportScale
      }
    }

    // 2. 平順阻尼追蹤
    const lerp = Math.min(1, dt * 4.2)
    this.zoom += (targetZoom - this.zoom) * lerp
    this.offsetX += (targetOffsetX - this.offsetX) * lerp

    // 3. 克制微震（危急時維持低頻微震，不影響玩家判讀位置）
    if (active && this.snap.isDanger) {
      const floor = Math.min(0.42, 0.24 * this.snap.shakeMul)
      this.trauma = Math.max(this.trauma * Math.exp(-dt * 3.8), floor)
    } else {
      this.trauma *= Math.exp(-dt * 6.5)
      if (this.trauma < 0.005) this.trauma = 0
    }

    const shakeMag = this.trauma * this.trauma * 7.5
    // 使用多頻平滑 sin 組合取代生硬高頻隨機亂跳
    const shakeX = shakeMag * (Math.sin(this.elapsed * 37.0) * 0.65 + Math.cos(this.elapsed * 23.0) * 0.35)
    const shakeY = shakeMag * 0.55 * (Math.sin(this.elapsed * 43.0) * 0.6 + Math.cos(this.elapsed * 29.0) * 0.4)

    this._applyToWorld(shakeX, shakeY)
  }

  private _applyToWorld(shakeX: number, shakeY: number): void {
    const W = this.area.viewportWidth
    const H = this.area.viewportHeight
    // 縮放錨點鎖定在畫面中下方騎乘焦點（0.55W, 0.72H），確保角色始終位於最佳視線區且不露黑邊
    const pivotX = W * 0.55
    const pivotY = H * 0.72
    const z = this.zoom

    const baseDx = pivotX * (1 - z) + this.offsetX
    const baseDy = pivotY * (1 - z) + this.offsetY

    // roadLayer + gameLayer + fxLayer 1:1 同步微震，徹底消除角色與路面分離浮動！
    for (const layer of [this.targets.roadLayer, this.targets.gameLayer, this.targets.fxLayer]) {
      layer.scale.set(z, z)
      layer.x = baseDx + shakeX
      layer.y = baseDy + shakeY
    }

    // bgLayer + midLayer 採 0.35× 景深微震，增加空間立體感
    for (const layer of [this.targets.bgLayer, this.targets.midLayer]) {
      layer.scale.set(z, z)
      layer.x = baseDx + shakeX * 0.35
      layer.y = baseDy + shakeY * 0.35
    }
  }

  resize(area: SafePlayArea): void {
    this.area = area
    this._applyToWorld(0, 0)
  }

  resetTransforms(): void {
    this.zoom = 1.0
    this.offsetX = 0
    this.offsetY = 0
    this.trauma = 0
    for (const layer of [
      this.targets.bgLayer,
      this.targets.midLayer,
      this.targets.roadLayer,
      this.targets.gameLayer,
      this.targets.fxLayer,
    ]) {
      layer.scale.set(1, 1)
      layer.x = 0
      layer.y = 0
    }
  }

  destroy(): void {
    this.resetTransforms()
  }
}
