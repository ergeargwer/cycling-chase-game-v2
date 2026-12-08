# PHASE 4E — 正式音效素材需求清單（Audio Asset Specification）

> **建立日期**：2026-12-08  
> **實作現況**：已於 `src/renderer/game/audio/audio-manager.ts` 完成單一共享 `AudioContext`、瀏覽器自動播放解鎖、音量／靜音持久化設定、事件節流與音畫同步接口；目前以乾淨克制之 Web Audio 合成提示音作為功能驗證，正式商業錄音檔待未來導入（絕不以隨機雜訊冒充完成）。

## 建議導入之正式音效資產（`assets/audio/`）

| 事件 / 頻道 | 建議路徑 | 格式與長度 | 循環 | 響度目標 | 觸發條件 |
|---|---|---|---|---|---|
| **夜騎主配樂（BGM）** | `assets/audio/bgm-night-ride.ogg` | OGG/MP3, 90–120s | Loop | `-16 LUFS` | 遊戲進行中（暫停自動淡出） |
| **公路車鍊條與風切聲** | `assets/audio/loop-bike-wind.ogg` | OGG, 4–6s | Loop | `-22 LUFS` | 隨 `speed` 調整 pitch 與音量 |
| **衝刺進入提示 (`sprint_enter`)** | `assets/audio/sfx-sprint-whoosh.ogg` | OGG, 0.4s | One-shot | `-10 LUFS` | `powerRatio` 跨過 `1.15` |
| **危險心跳脈衝 (`danger_pulse`)** | `assets/audio/sfx-danger-heartbeat.ogg` | OGG, 0.5s | Throttled | `-12 LUFS` | `isDanger === true`（`distance <= 10m`） |
| **追逐者發動攻擊 (`chaser_attack`)** | `assets/audio/sfx-chaser-alert.ogg` | OGG, 0.5s | One-shot | `-10 LUFS` | 進入 `showAtk` 或 `returning` |
| **載具警示喇叭 (`vehicle_warning`)** | `assets/audio/sfx-vehicle-horn.ogg` | OGG, 0.6s | One-shot | `-10 LUFS` | `dumptruck`/`firetruck`/`ambulance`/`grandma` 逼近 |
| **開始 / 暫停 / 完賽** | `assets/audio/sfx-ui-*.ogg` | OGG, 0.3–1.2s | One-shot | `-12 LUFS` | `game_start` / `pause` / `resume` / `game_finish` |
