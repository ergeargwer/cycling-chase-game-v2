// Phase 4E — 單一共享 AudioContext 音畫同步管理器（AudioManager）
//
// 設計原則：
// 1. 全應用程式嚴格共享單一 AudioContext（切畫面、resize、重開局絕不重複建立）。
// 2. 完整相容瀏覽器自動播放限制（首次 pointerdown / keydown 自動 resume）。
// 3. 完整音量與靜音控制（持久化至 localStorage）。
// 4. 在正式錄音檔到位前，以克制乾淨之 Web Audio 提示音對應遊戲事件；
//    正式錄音需求清單見 docs/visual-overhaul/PHASE-4E-AUDIO-ASSET-SPEC.md。

export type GameAudioEvent =
  | 'game_start'
  | 'sprint_enter'
  | 'danger_pulse'
  | 'chaser_attack'
  | 'vehicle_warning'
  | 'pause'
  | 'resume'
  | 'game_finish'

export interface AudioSettings {
  readonly masterVolume: number
  readonly sfxVolume: number
  readonly muted: boolean
}

const STORAGE_KEY = 'cycling-chase-audio-settings-v1'

class AudioManagerImpl {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private sfxGain: GainNode | null = null
  private unlockBound = false

  private settings: AudioSettings = {
    masterVolume: 0.7,
    sfxVolume: 0.85,
    muted: false,
  }

  private lastEventTime = new Map<GameAudioEvent, number>()

  constructor() {
    this._loadSettings()
    this._bindAutoplayUnlock()
  }

  private _loadSettings(): void {
    try {
      if (typeof localStorage === 'undefined') return
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw) as Partial<AudioSettings>
      this.settings = {
        masterVolume: clamp01(parsed.masterVolume ?? 0.7),
        sfxVolume: clamp01(parsed.sfxVolume ?? 0.85),
        muted: Boolean(parsed.muted),
      }
    } catch {
      // ignore storage errors
    }
  }

  private _saveSettings(): void {
    try {
      if (typeof localStorage === 'undefined') return
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings))
    } catch {
      // ignore storage errors
    }
  }

  private _bindAutoplayUnlock(): void {
    if (this.unlockBound || typeof window === 'undefined') return
    this.unlockBound = true
    const unlock = () => {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {})
      }
    }
    window.addEventListener('pointerdown', unlock, { passive: true })
    window.addEventListener('keydown', unlock, { passive: true })
  }

  private _ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AudioCtor) return null
      this.ctx = new AudioCtor()
      this.masterGain = this.ctx.createGain()
      this.sfxGain = this.ctx.createGain()
      this.sfxGain.connect(this.masterGain)
      this.masterGain.connect(this.ctx.destination)
      this._applyGains()
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  private _applyGains(): void {
    if (!this.masterGain || !this.sfxGain) return
    const now = this.ctx?.currentTime ?? 0
    const master = this.settings.muted ? 0 : this.settings.masterVolume
    this.masterGain.gain.setTargetAtTime(master, now, 0.02)
    this.sfxGain.gain.setTargetAtTime(this.settings.sfxVolume, now, 0.02)
  }

  getSettings(): AudioSettings {
    return { ...this.settings }
  }

  get contextCount(): number {
    return this.ctx ? 1 : 0
  }

  setMasterVolume(vol: number): void {
    this.settings = { ...this.settings, masterVolume: clamp01(vol) }
    this._applyGains()
    this._saveSettings()
  }

  setSfxVolume(vol: number): void {
    this.settings = { ...this.settings, sfxVolume: clamp01(vol) }
    this._applyGains()
    this._saveSettings()
  }

  setMuted(muted: boolean): void {
    this.settings = { ...this.settings, muted }
    this._applyGains()
    this._saveSettings()
  }

  toggleMute(): boolean {
    const next = !this.settings.muted
    this.setMuted(next)
    return next
  }

  /** 依遊戲事件播放同步音效提示（內建節流防止過度觸發） */
  playEvent(event: GameAudioEvent): void {
    if (this.settings.muted || this.settings.masterVolume <= 0.001) return

    const nowMs = Date.now()
    const minGapMs =
      event === 'danger_pulse'
        ? 850
        : event === 'sprint_enter' || event === 'chaser_attack' || event === 'vehicle_warning'
          ? 1400
          : 120
    const prev = this.lastEventTime.get(event) ?? 0
    if (nowMs - prev < minGapMs) return
    this.lastEventTime.set(event, nowMs)

    const ctx = this._ensureContext()
    if (!ctx || !this.sfxGain || ctx.state !== 'running') return
    const t = ctx.currentTime

    switch (event) {
      case 'game_start':
        this._tone(ctx, t, 440, 523.25, 0.14, 'triangle', 0.18)
        this._tone(ctx, t + 0.13, 659.25, 659.25, 0.22, 'triangle', 0.22)
        break
      case 'sprint_enter':
        this._tone(ctx, t, 360, 720, 0.18, 'sine', 0.14)
        break
      case 'danger_pulse':
        this._tone(ctx, t, 98, 62, 0.16, 'sine', 0.24)
        break
      case 'chaser_attack':
        this._tone(ctx, t, 280, 190, 0.16, 'sawtooth', 0.10)
        break
      case 'vehicle_warning':
        this._tone(ctx, t, 310, 310, 0.11, 'sawtooth', 0.08)
        this._tone(ctx, t + 0.13, 246, 246, 0.14, 'sawtooth', 0.08)
        break
      case 'pause':
        this._tone(ctx, t, 420, 320, 0.09, 'sine', 0.12)
        break
      case 'resume':
        this._tone(ctx, t, 340, 480, 0.09, 'sine', 0.12)
        break
      case 'game_finish':
        this._tone(ctx, t, 523.25, 523.25, 0.14, 'triangle', 0.18)
        this._tone(ctx, t + 0.14, 659.25, 659.25, 0.14, 'triangle', 0.18)
        this._tone(ctx, t + 0.28, 783.99, 783.99, 0.34, 'triangle', 0.22)
        break
    }
  }

  private _tone(
    ctx: AudioContext,
    startTime: number,
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    peakGain: number,
  ): void {
    if (!this.sfxGain) return
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freqStart, startTime)
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), startTime + duration)
    }
    gain.gain.setValueAtTime(0.0001, startTime)
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

    osc.connect(gain)
    gain.connect(this.sfxGain)
    osc.start(startTime)
    osc.stop(startTime + duration + 0.02)
  }
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0))
}

/** 全專案唯一共享之 AudioManager 單例 */
export const audioManager = new AudioManagerImpl()
