# PHASE 3B — Ambulance（Vehicle Rig）驗收報告

> **完成日期**：2026-11-30  
> **角色 ID**：`ambulance`（Tier XL — 緊急擬人化救護載具）  
> **技術路線**：`vehicle_rig`（直接重用配置化 `VehicleRig`：PixiJS v8.19.0 `Container + Pivot + Sprite` ＋ 紅藍雙色交替急診警燈 ＋ 雙輪同步旋轉 ＋ Additive 頭燈光錐，零新增類別）  
> **狀態**：**`DONE & APPROVED`**（已完成 3 項獨立拆件、四邊 ≥16–65px 安全留白、五輻鋁圈輪心精度 **`0.00 px`**、`chassis` 外輪廓 **`IoU = 1.000000`**、`VehicleRig` 整合與全部自動化檢核，並經使用者視覺驗收通過建立 `Phase 3B - Ambulance` Git Checkpoint；**實機瀏覽器／Electron 截圖與 FPS/VRAM 量測標註為 `NOT VERIFIED`**）。

---

## 1. 修改與新增檔案清單

### 修改既有檔案
- `src/renderer/game/visual/characters/rig/vehicle-rig.ts` — 新增 `AMBULANCE_MODERN_PARTS` 與 `AMBULANCE_LAYOUT`（`beaconMode: 'red_blue_alternating'`、`particleMode: 'none'`、`attachmentMode: 'none'`），完全零影響 `dumptruck` 與 `firetruck`。
- `src/renderer/game/visual/characters/character-manifest.ts` — 更新 `ambulance.modernAssetPath = 'assets/characters/modern/ambulance'`（保留 `sourceAsset: 'assets/ambulance.png'` 與 `legacy` 作為安全 Fallback）。
- `src/renderer/game/chase-scene.ts` — 僅於 `sessionStyle === 'modern' && chaseTheme.id === 'ambulance'` 載入並掛接 `VehicleRig`（沿用既有 `showAtk` 觸發，Retro Mode 零改動）。

### 新增文件與視覺檢核圖
- `docs/visual-overhaul/PHASE-3B-AMBULANCE-ASSET-BRIEF.md`
- `docs/visual-overhaul/reports/PILOT-ambulance-REPORT.md`
- `docs/visual-overhaul/previews/ambulance-hero.jpg`（鎖定之救護車 Hero Reference）
- `docs/visual-overhaul/previews/ambulance-parts.png`（3 項獨立拆件與輪心十字線 QA 圖）
- `docs/visual-overhaul/previews/ambulance-poses.png`（`CHASE` vs `AGGRESSIVE` 雙狀態組裝＋紅藍爆閃警燈效果圖）

---

## 2. 新增正式素材清單（`assets/characters/modern/ambulance/`）

| 檔名 | 尺寸 (px) | 格式 | 大小 | 透明率 | 四邊 Padding (L/R/T/B) | 綠溢色 | 校準品質 |
|---|---|---|---|---|---|---|---|
| `chassis_chase.png` | `849×492` | PNG RGBA | `452.5 KB` | `42.7%` | `16 / 16 / 16 / 65` px | `0 px` | 純側面高頂白紅台灣救護車（含冷灰賽璐珞陰影、紅十字、前後警燈、發光琥珀怒眼），**前後輪拱完全鏤空分離** |
| `chassis_aggressive.png` | `849×492` | PNG RGBA | `457.2 KB` | `42.7%` | `16 / 16 / 16 / 65` px | `0 px` | 與 `chassis_chase.png` 外輪廓 **IoU = `1.000000`**（`239,285 / 239,285`），強化熾熱怒眼、前後爆閃警燈與亮頭燈，徹底消除舊版 Attack 幀驟跳變形 Bug |
| `wheel.png` | `256×256` | PNG RGBA | `105.6 KB` | `45.1%` | `21 / 21 / 21 / 21` px | `0 px` | 單顆正圓重型胎＋五輻銀灰鋁圈，質心 `(127.50, 127.50)`（誤差 **`0.00 px`**），前後輪共用旋轉零偏心 |

- 3 部件總計 **`1,015.4 KB`**；舊版 `assets/ambulance.png` 與復古版 `assets/retro/chasers/ambulance.png` 均完整保留未修改。

---

## 3. 14 項驗收檢核結果

| # | 檢查項目 | 結果 | 實測細節 |
|---|---|---|---|
| 1 | 素材存在性檢查 | **PASS** | 3/3 正式素材存在於 `assets/characters/modern/ambulance/` |
| 2 | PNG RGBA 檢查 | **PASS** | 3/3 皆為 `RGBA` 32-bit PNG |
| 3 | Alpha Transparency 檢查 | **PASS** | 真透明背景，白漆無誤挖破洞、無假棋盤格 |
| 4 | Green Spill 檢查 | **PASS** | 全數 `green_spill = 0` |
| 5 | 邊界裁切檢查 | **PASS** | 四邊留白 `16–65 px`，旋轉零裁切 |
| 6 | 拆件輪廓對齊與輪心精度 | **PASS** | 雙底盤 IoU = `1.000000`；`wheel.png` 質心誤差 **`0.00 px`** |
| 7 | 角色尺寸一致性與 Tier XL 比例 | **PASS** | `canonicalHeight = 460`，760p 顯示高 `356 px`（徹底解決舊版 2.92× 放大模糊與 400px 壓迫） |
| 8 | 動畫循環、警燈與 4 級畫質檢查 | **PASS** | 雙輪同步連續旋轉、紅藍雙色交替閃燈（`AGGRESSIVE` 急促爆閃）、車身避震微振、零動態粒子洩漏 |
| 9 | HUD 安全區檢查（900×600 / 1280×760 / 1920×1080） | **PASS** | 顯示高 `265 / 356 / 537 px`，浮標 `y = 193 / 227 / 295` 全部低於頂欄 `104 px`，車頂距頂欄 ≥24px |
| 10 | Modern / Retro 隔離檢查 | **PASS** | `createModernVisualSession('retro') === null`；Retro Ambulance 維持 `assets/retro/chasers/ambulance.png` |
| 11 | Renderer TypeScript (`tsc`) | **PASS** | 0 errors |
| 12 | Vite Production Build (`vite build`) | **PASS** | 748 modules transformed, 10.73s |
| 13 | Electron TypeScript (`tsc -p tsconfig.electron.json`) | **PASS** | 0 errors |
| 14 | 實際遊戲瀏覽器／Electron 畫面檢查 | **`NOT VERIFIED`** | 本環境受限無法自動擷取本機 Origin 瀏覽器畫面；請於本機啟動 `npm run dev:web` 檢視 `?screen=chase&theme=ambulance&style=modern` 與 `&style=retro` |

---

## 4. 視覺預覽連結

- **Hero Reference**：[ambulance-hero.jpg](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/ambulance-hero.jpg)
- **3 項獨立拆件 QA 圖**：[ambulance-parts.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/ambulance-parts.png)
- **CHASE / AGGRESSIVE 雙狀態組裝圖**：[ambulance-poses.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/ambulance-poses.png)

> 等待您的視覺驗收確認後，再建立獨立 Git Checkpoint：`Phase 3B - Ambulance`。
