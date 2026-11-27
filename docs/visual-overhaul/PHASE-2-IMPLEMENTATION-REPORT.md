# PHASE 2 — Character Art & Animation Pilot 實作報告

> **報告狀態**：**`PARTIAL`**（Pilot A、Pilot B、Pilot C 三條技術路線與正式美術素材均已通過使用者視覺驗收並完成各自獨立 Git Checkpoint；標記 `PARTIAL` 係因三個 Pilot 之實機瀏覽器／Electron 動態截圖與實機 FPS/VRAM 量測在本環境皆為 `NOT VERIFIED`）  
> **更新日期**：2026-11-27

---

## 1. Executive Summary

| Pilot | 角色 | 技術路線 | 狀態 | Git Checkpoint | 實機瀏覽器截圖 |
|---|---|---|---|---|---|
| **Pilot A** | Player Rider | `cyclist_rig`（10 部件 + 2-Bone IK） | **DONE & APPROVED** | `f024979` (`Phase 2A - Rider Cyclist Rig`) | `NOT VERIFIED` |
| **Pilot B** | Shiba | `creature_sheet`（8 Run + 4 Attack） | **DONE & APPROVED** | `db063e2` (`Phase 2B - Shiba Creature Animation`) | `NOT VERIFIED` |
| **Pilot C** | Dumptruck | `vehicle_rig`（5 部件 + v8 排氣粒子池） | **DONE & APPROVED** | `Phase 2C - Dumptruck Vehicle Rig` | `NOT VERIFIED` |

- **整體美術升級成果**：三種代表性角色全部達成統一的 *Stylized Cinematic Night-Ride 2D Illustration* 視覺水準，純側面 2D 視角、統一 `#121426` / `#1c120e` 墨線與 3 層賽璐珞厚塗、40° 頂前主光、零綠幕溢色、零輪內黑塊與零 HUD 撞穿。
- **技術架構成果**：完整落地三條可重複擴充的角色管線（`CyclistRig`、`CreatureSpriteActor`、`VehicleRig`），共用 `ModernCharacterActor` 只讀契約、`ModernPartBundleSpec` 載入器、Phase 1 安全遊戲區計算與 4 級畫質系統，且與 Retro Mode 嚴格隔離。

---

## 2. Pilot A — Player Rider

- **報告**：[PILOT-A-RIDER-REPORT.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/PILOT-A-RIDER-REPORT.md)
- **素材**：`assets/characters/modern/rider/`（10 張 RGBA PNG，689.3 KB，`green_spill = 0`）。
- **動畫**：2-Bone Analytical IK 驅動雙腿鎖定旋轉踏板與雙臂鎖定下把位，支援 `CRUISE` / `SPRINT` / `DANGER (LOOK BACK)`、前後輪獨立旋轉、前燈光錐、尾燈脈衝與動態主題 Rim Light。
- **預覽**：[pilot-a-rider-parts.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/pilot-a-rider-parts.png)、[pilot-a-rider-poses.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/pilot-a-rider-poses.png)（實機截圖 `NOT VERIFIED`）。
- **Git Checkpoint**：`f024979` (`Phase 2A - Rider Cyclist Rig`)。

---

## 3. Pilot B — Shiba

- **報告**：[PILOT-B-SHIBA-REPORT.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/PILOT-B-SHIBA-REPORT.md)
- **素材**：`assets/characters/modern/shiba/`（`run-sheet.png` 1536×768 8 幀 597.3 KB、`attack-sheet.png` 1536×384 4 幀 308.5 KB，單格 384×384，`green_spill = 0`）。
- **動畫**：`CreatureSpriteActor` 單一等比縮放（著地幀高 216–222px、水平重心 191.5–192.3px）、鎖定 `baselineRatio = 356/384`、沿用原有 `showAtk` 觸發切換。
- **預覽**：[pilot-b-shiba-overview.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/pilot-b-shiba-overview.png)、[pilot-b-shiba-run-8f.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/pilot-b-shiba-run-8f.png)、[pilot-b-shiba-attack-4f.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/pilot-b-shiba-attack-4f.png)（實機截圖 `NOT VERIFIED`）。
- **Git Checkpoint**：`db063e2` (`Phase 2B - Shiba Creature Animation`)。

---

## 4. Pilot C — Dumptruck

- **報告與 Brief**：[PILOT-C-DUMPTRUCK-REPORT.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/PILOT-C-DUMPTRUCK-REPORT.md)、[PILOT-C-DUMPTRUCK-ASSET-BRIEF.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/PILOT-C-DUMPTRUCK-ASSET-BRIEF.md)
- **素材**：`assets/characters/modern/dumptruck/`（5 張 RGBA PNG，1,015.6 KB：`chassis_chase` & `chassis_aggressive` 752×492 輪廓 IoU=`1.000000`、`dump_bed` 435×307、`wheel` 256×256 質心誤差 0.76px、`smoke_puff` 128×128，四邊留白 ≥15–26px，`green_spill = 0`；經使用者人工檢視正式接受現有 5 項拆件方案作為 `VehicleRig` 組裝基礎）。
- **動畫與特效**：`VehicleRig` 獨立前後輪旋轉、車身與貨斗分離重量微震、`CHASE` / `AGGRESSIVE` 表情切換、Additive 遠光燈光錐、閃爍車頂警示燈、雙層接觸陰影，以及 PixiJS v8.19.0 `ParticleContainer` 固定 24 槽排氣煙霧回收池（ULTRA 24 / HIGH 16 / BALANCED 8 / PERFORMANCE 0）。
- **預覽**：[pilot-c-dumptruck-hero.jpg](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/pilot-c-dumptruck-hero.jpg)、[pilot-c-dumptruck-parts.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/pilot-c-dumptruck-parts.png)、[pilot-c-dumptruck-poses.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/pilot-c-dumptruck-poses.png)（實機截圖 `NOT VERIFIED`）。
- **Git Checkpoint**：`Phase 2C - Dumptruck Vehicle Rig`。

---

## 5. Architecture Changes

### 新增模組
- `src/renderer/game/visual/characters/renderers/character-actor.ts`
- `src/renderer/game/visual/characters/assets/modern-character-assets.ts`
- `src/renderer/game/visual/characters/rig/ik-solver.ts`
- `src/renderer/game/visual/characters/rig/cyclist-rig.ts`
- `src/renderer/game/visual/characters/rig/vehicle-rig.ts`
- `src/renderer/game/visual/characters/animation/creature-sprite-actor.ts`

### 修改模組
- `src/renderer/game/visual/characters/character-manifest.ts`（接通 `rider`、`shiba`、`dumptruck` 之 `modernAssetPath`）
- `src/renderer/game/visual/index.ts`
- `src/renderer/game/chase-scene.ts`（Modern Mode 專屬掛接 Pilot A/B/C，加入 `computeSafeLabelY` HUD 浮標安全夾限，保留 Legacy Fallback 與 Retro Mode 零侵入）

---

## 6. Performance

- **靜態素材體積實測**：
  - Pilot A Rider（10 部件）：`689.3 KB`
  - Pilot B Shiba（2 張 Sheet / 12 幀）：`905.8 KB`
  - Pilot C Dumptruck（5 部件）：`1,015.6 KB`
  - 執行期 DisplayObject 配置：三個 Pilot 每幀均為 **0 次動態新建物件**（含 `VehicleRig` 24 槽固定容量粒子回收池）。
- **實機 FPS / GPU / CPU / VRAM**：**`NOT VERIFIED`**（尚未於本機瀏覽器／Electron 實機執行 Profiler 量測，不進行推估）。

---

## 7. Regression

- **Modern Mode（Build + 靜態與模擬測試）**：PASS（`tsc`、`vite build` 748 modules、Electron `tsc`、全部資產與粒子池模擬皆 PASS；實機瀏覽器截圖 `NOT VERIFIED`）。
- **Retro Mode**：PASS — `createModernVisualSession('retro') === null`、不載入 `assets/characters/modern/`、三個角色 Retro 素材與 `RETRO_RUN_FRAMES` / `RETRO_ATTACK_FRAMES` 完全未修改（實機截圖 `NOT VERIFIED`）。
- **BLE FTMS 與訓練計算**：`ble-manager.ts`、`preload.ts`、`ble-bridge.ts` 與 `game-state.ts` 零修改（實體硬體 `NOT VERIFIED`）。

---

## 8. Remaining Issues

1. 三個 Pilot 與 Retro Mode 之本機瀏覽器／Electron 實機畫面截圖與 FPS/VRAM 量測（`NOT VERIFIED`，需於具瀏覽器授權之本機執行 `npm run dev:web` 驗收）。

---

## 9. Recommendation for Remaining 9 Chasers & Phase 3

三條技術路線皆已驗證可穩定重用，後續 9 隻追逐者可直接沿用本階段管線量產：
1. **Batch 1（嚴重破損優先）**：`bear`（`CyclistRig`）、`alien`（`CyclistRig`）、`firetruck`（`VehicleRig` — 直接複用 `VehicleRig`＋擬人化側面消防車與水柱特效）。
2. **Batch 2（台灣特色人氣角色）**：`grandma`、`foodpanda`、`redlady`、`jiangshi`（皆採 `CyclistRig`）。
3. **Batch 3（其餘補完）**：`godzilla`、`bikini`（`CyclistRig`）、`ambulance`（`VehicleRig` — 直接複用 `VehicleRig`＋紅藍交替警燈）。
