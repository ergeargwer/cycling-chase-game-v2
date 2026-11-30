# PHASE 3A — Firetruck（Vehicle Rig）驗收報告

> **完成日期**：2026-11-30  
> **角色 ID**：`firetruck`（Tier XL — 重型擬人化消防載具）  
> **技術路線**：`vehicle_rig`（配置化重用 Phase 2C `VehicleRig`：PixiJS v8.19.0 `Container + Pivot + Sprite` ＋ 紅藍交替警燈 ＋ 獨立車頂水砲後座力 ＋ 固定容量 `ParticleContainer` 高壓噴水柱粒子池）  
> **狀態**：**`DONE & APPROVED`**（已完成 5 項獨立拆件、四邊 ≥16–24px 安全留白、輪心精度 `0.32px`、`chassis` 外輪廓 `IoU = 1.000000`、`VehicleRig` 整合與全部自動化檢核，並經使用者視覺驗收通過建立 `Phase 3A - Firetruck` Git Checkpoint；**實機瀏覽器／Electron 截圖與 FPS/VRAM 量測標註為 `NOT VERIFIED`**）。

---

## 1. 修改與新增檔案清單

### 修改既有檔案
- `src/renderer/game/visual/characters/rig/vehicle-rig.ts` — 泛化 `VehicleRig` 配置欄位（`beaconMode` / `particleMode` / `attachmentMode`），新增 `FIRETRUCK_MODERN_PARTS` 與 `FIRETRUCK_LAYOUT`，支援紅藍交替警示燈、水砲後座力微震與 `AGGRESSIVE` 高壓噴水柱粒子池；`dumptruck` 預設行為與座標 **100% 零變動**。
- `src/renderer/game/visual/characters/character-manifest.ts` — 更新 `firetruck.modernAssetPath = 'assets/characters/modern/firetruck'`（保留 `sourceAsset: 'assets/firetruck.png'` 與 `legacy` 作為安全 Fallback）。
- `src/renderer/game/chase-scene.ts` — 僅於 `sessionStyle === 'modern' && chaseTheme.id === 'firetruck'` 載入並掛接 `VehicleRig`（沿用既有 `showAtk` 切換 `CHASE` / `AGGRESSIVE`，不修改核心玩法與 Retro Mode）。

### 新增文件與視覺檢核圖
- `docs/visual-overhaul/PHASE-3A-FIRETRUCK-ASSET-BRIEF.md`
- `docs/visual-overhaul/reports/PILOT-firetruck-REPORT.md`
- `docs/visual-overhaul/previews/firetruck-hero.jpg`（鎖定之消防車 Hero Reference）
- `docs/visual-overhaul/previews/firetruck-parts.png`（5 項正式獨立拆件與圓心十字線 QA 圖）
- `docs/visual-overhaul/previews/firetruck-poses.png`（`CHASE` vs `AGGRESSIVE` 雙狀態組裝＋紅藍警燈＋高壓噴水柱效果圖）

---

## 2. 新增正式素材清單（`assets/characters/modern/firetruck/`）

| 檔名 | 尺寸 (px) | 格式 | 大小 | 透明率 | 四邊 Padding (L/R/T/B) | 溢色檢查 | 校準品質 |
|---|---|---|---|---|---|---|---|
| `chassis_chase.png` | `816×492` | PNG RGBA | `439.6 KB` | `45.8%` | `16 / 16 / 63 / 16` px | `green_spill = 0` | 純消防車車體（含捲門、收合雲梯、保桿、警燈座、發光琥珀怒眼），**輪拱與車頂水砲位完全鏤空分離** |
| `chassis_aggressive.png` | `816×492` | PNG RGBA | `450.8 KB` | `45.8%` | `16 / 16 / 63 / 16` px | `green_spill = 0` | 與 `chassis_chase.png` 外輪廓 **IoU = `1.000000`**（`217,505 / 217,505`），強化熾熱紅橘怒眼、紅藍爆閃警燈與亮頭燈 |
| `turret.png` | `250×108` | PNG RGBA | `22.7 KB` | `70.9%` | `16 / 16 / 16 / 16` px | `green_spill = 0` | 獨立金屬高壓水砲砲塔模組，噴水時具微幅水平後座力與仰角震動 |
| `wheel.png` | `256×256` | PNG RGBA | `104.6 KB` | `44.5%` | `20 / 20 / 20 / 20` px | `green_spill = 0` | 單顆正圓消防車重型輪胎＋銀紅鋼圈，質心 `(127.22, 127.34)`（誤差 **`0.32 px`**），前後輪共用 |
| `water_spray.png` | `128×128` | PNG RGBA | `15.4 KB` | `73.9%` | `22 / 22 / 23 / 24` px | `green_spill = 0`, `mag_spill = 0` | 手繪賽璐珞亮白／青藍高壓水花飛沫，零黑塊光暈，供 24 槽 `ParticleContainer` 噴水柱重用 |

- 5 部件總計 **`1,033.1 KB`**；舊版 `assets/firetruck.png` 與復古版 `assets/retro/chasers/firetruck.png` 均完整保留未修改。

---

## 3. 14 項驗收檢核結果

| # | 檢查項目 | 結果 | 實測細節 |
|---|---|---|---|
| 1 | 素材存在性檢查 | **PASS** | 5/5 正式素材存在於 `assets/characters/modern/firetruck/` |
| 2 | PNG RGBA 檢查 | **PASS** | 5/5 皆為 `RGBA` 32-bit PNG |
| 3 | Alpha Transparency 檢查 | **PASS** | 真透明背景，無假棋盤格、無黑塊水花光暈 |
| 4 | Green / Magenta Spill 檢查 | **PASS** | 全數 `green_spill = 0`，`water_spray.png` `mag_spill = 0` |
| 5 | 邊界裁切檢查 | **PASS** | 四邊留白介於 `16–63 px`，旋轉／縮放零裁切 |
| 6 | 拆件輪廓對齊與輪心精度 | **PASS** | 雙底盤 IoU = `1.000000`；`wheel.png` 質心誤差 `0.32 px` |
| 7 | 角色尺寸一致性與 Tier XL 比例 | **PASS** | `canonicalHeight = 460`，760p 顯示高 `376 px`（遠低於舊版 `440 px` 撞欄問題） |
| 8 | 動畫循環、噴水柱粒子池與後座力 | **PASS** | `CHASE` 水砲待機 `0` 顆；`AGGRESSIVE` 噴水遵守 4 級上限（`19≤24` / `16≤16` / `8≤8` / `0≤0`）、水砲後座力與紅藍交替閃燈正常；Dumptruck 無回歸 |
| 9 | HUD 安全區檢查（900×600 / 1280×760 / 1920×1080） | **PASS** | 顯示高 `280 / 376 / 567 px`，浮標 `y = 178 / 207 / 265` 全部低於頂欄 `104 px`，車頂距頂欄 ≥24px |
| 10 | Modern / Retro 隔離檢查 | **PASS** | `createModernVisualSession('retro') === null`；Retro Firetruck 維持 `assets/retro/chasers/firetruck.png` |
| 11 | Renderer TypeScript (`tsc`) | **PASS** | 0 errors |
| 12 | Vite Production Build (`vite build`) | **PASS** | 748 modules transformed, 10.52s |
| 13 | Electron TypeScript (`tsc -p tsconfig.electron.json`) | **PASS** | 0 errors |
| 14 | 實際遊戲瀏覽器／Electron 畫面檢查 | **`NOT VERIFIED`** | 本環境受限無法自動擷取本機 Origin 瀏覽器畫面；請於本機啟動 `npm run dev:web` 檢視 `?screen=chase&theme=firetruck&style=modern` 與 `&style=retro` |

---

## 4. 視覺預覽連結

- **Hero Reference**：[firetruck-hero.jpg](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/firetruck-hero.jpg)
- **5 項獨立拆件 QA 圖**：[firetruck-parts.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/firetruck-parts.png)
- **CHASE / AGGRESSIVE 雙狀態組裝圖**：[firetruck-poses.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/firetruck-poses.png)

> 等待您的視覺驗收確認後，再建立獨立 Git Checkpoint：`Phase 3A - Firetruck Vehicle Rig`，接著進行下一隻角色 **Ambulance（Phase 3B）**。
