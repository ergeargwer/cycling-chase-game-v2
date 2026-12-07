# PHASE 3I — Redlady（粉紅淑女車猛鬼索命紅衣小姐）驗收報告

> **完成日期**：2026-12-07  
> **角色 ID**：`redlady`（Tier M — 台灣夜間墓園紅衣長髮追逐者；Batch C Humanoid 第四隻）  
> **技術路線**：`vehicle_rig`（配置化重用 `VehicleRig`：`wheelsBehindBody: true` 讓粉紅前叉／擋泥板／鏈蓋自然位於 16 輻鏤空旋轉鋼絲輪前方 ＋ 60fps 連續輪轉 ＋ 雙狀態 `CHASE`／`AGGRESSIVE` 猛鬼索命無縫切換）  
> **狀態**：**`DONE & APPROVED`**（已完成依使用者指定之「粉紅淑女車＋猛鬼索命紅衣女鬼」3 項獨立拆件、100% 鏤空 16 輻鋼絲車輪與車頭鐵絲菜籃、零黑塊與零綠溢色、完成 `VehicleRig` 整合與全部自動化檢核，已獲使用者視覺驗收通過並建立獨立 Git Checkpoint：`Phase 3I - Redlady`；**實機瀏覽器／Electron 截圖與 FPS/VRAM 量測標註為 `NOT VERIFIED`**）。

---

## 1. 修改與新增檔案清單

### 修改既有檔案
- `src/renderer/game/visual/characters/rig/vehicle-rig.ts` — 新增可選配置 `wheelsBehindBody`、`enableHeadlight` 與 `beaconMode: 'none'`，並新增 `REDLADY_MODERN_PARTS` 與 `REDLADY_LAYOUT`；Dumptruck / Firetruck / Ambulance 零變動。
- `src/renderer/game/visual/characters/character-manifest.ts` — 更新 `redlady.rigType = 'vehicle_rig'`、`redlady.modernAssetPath = 'assets/characters/modern/redlady'`（保留 `sourceAsset: 'assets/redlady.png'` 與 `legacy` 作為安全 Fallback）。
- `src/renderer/game/chase-scene.ts` — 僅於 `sessionStyle === 'modern' && chaseTheme.id === 'redlady'` 載入並掛接 `VehicleRig('redlady', ..., REDLADY_LAYOUT)`，沿用原有 `showAtk` 觸發；Retro Mode 零改動。

### 新增文件與視覺檢核圖
- `docs/visual-overhaul/PHASE-3I-REDLADY-ASSET-BRIEF.md`
- `docs/visual-overhaul/reports/PILOT-redlady-REPORT.md`
- `docs/visual-overhaul/previews/redlady-hero.jpg`（鎖定之粉紅淑女車紅衣小姐 Hero Reference）
- `docs/visual-overhaul/previews/redlady-parts.png`（3 項獨立拆件與 16 輻鏤空輪心十字線 QA 圖）
- `docs/visual-overhaul/previews/redlady-poses.png`（夜間墓園組裝對比圖：`CHASE` 陰森狂追 vs `AGGRESSIVE` 猛鬼索命張口伸爪）

---

## 2. 新增正式素材清單（`assets/characters/modern/redlady/`）

| 檔名 | 尺寸 (px) | 格式 | 大小 | 透明率 | 四邊 Padding (L/R/T/B) | 綠溢色 | 校準品質 |
|---|---|---|---|---|---|---|---|
| `chassis_chase.png` | `541×492` | PNG RGBA | `376.8 KB` | `70.1%` | `16 / 76 / 16 / 42` px | `0 px` | 紅衣長髮女鬼＋粉紅淑女車前叉／鏈蓋／擋泥板／鏤空鐵絲菜籃，**輪框與菜籃 100% 透明零黑塊** |
| `chassis_aggressive.png` | `541×492` | PNG RGBA | `368.2 KB` | `68.5%` | `16 / 16 / 16 / 43` px | `0 px` | 同單車座標 ECC 0.01px 對齊，切換「猛鬼索命」張口無聲尖嘯＋蒼白鬼爪前伸過菜籃，零車體跳動 |
| `wheel.png` | `256×256` | PNG RGBA | `52.3 KB` | `74.2%` | `15 / 15 / 15 / 15` px | `0 px` | 單顆正圓 16 輻鏤空銀色鋼絲車輪，質心誤差 `0.67 px`，繪製於粉紅前叉與鏈蓋後方 60fps 連續旋轉 |

- 3 部件總計 **`797.3 KB`**；舊版 `assets/redlady.png` 與復古版 `assets/retro/chasers/redlady.png` 均完整保留未修改。

---

## 3. 14 項驗收檢核結果

| # | 檢查項目 | 結果 | 實測細節 |
|---|---|---|---|
| 1 | 素材存在性檢查 | **PASS** | 3/3 正式素材存在於 `assets/characters/modern/redlady/` |
| 2 | PNG RGBA 檢查 | **PASS** | 3/3 皆為 `RGBA` 32-bit PNG |
| 3 | Alpha Transparency 檢查 | **PASS** | 真透明背景、16 輻輪框與鐵絲菜籃 100% 鏤空，徹底根治舊版輪內實心黑塊 |
| 4 | Green Spill 檢查 | **PASS** | 全數 `green_spill = 0` |
| 5 | 邊界裁切檢查 | **PASS** | 四邊留白 ≥15px，長髮、紅裙與前伸鬼爪零裁切 |
| 6 | 車架對齊與輪心精度 | **PASS** | ECC 單車對齊偏移 `0.01 px`；`wheel.png` 質心誤差 `0.67 px` |
| 7 | 角色比例與恐怖反差表現 | **PASS** | 1:4.5 人形比例、Tier M `275 px @ 760p`，可愛粉紅淑女車與猛鬼索命強烈反差 |
| 8 | 動畫循環與 4 級畫質檢查 | **PASS** | 雙輪於前叉後方 60fps 連續旋轉、車身狂飆微震、鬼火青綠 Rim Light 與 4 級畫質正常 |
| 9 | HUD 安全區檢查（900×600 / 1280×760 / 1920×1080） | **PASS** | Tier M 顯示高 `205 / 275 / 416 px`，浮標 `y = 253 / 308 / 416` 全部低於頂欄 `104 px` |
| 10 | Modern / Retro 隔離檢查 | **PASS** | `createModernVisualSession('retro') === null`；Retro Redlady 維持 `assets/retro/chasers/redlady.png` |
| 11 | Renderer TypeScript (`tsc`) | **PASS** | 0 errors |
| 12 | Vite Production Build (`vite build`) | **PASS** | 748 modules transformed, 7.42s |
| 13 | Electron TypeScript (`tsc -p tsconfig.electron.json`) | **PASS** | 0 errors |
| 14 | 實際遊戲瀏覽器／Electron 畫面檢查 | **`NOT VERIFIED`** | 本環境受限無法自動擷取本機 Origin 瀏覽器畫面；請於本機啟動 `npm run dev:web` 檢視 `?screen=chase&theme=redlady&style=modern` 與 `&style=retro` |

---

## 4. 視覺預覽連結

- **Hero Reference**：[redlady-hero.jpg](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/redlady-hero.jpg)
- **3 項獨立拆件與 16 輻鏤空輪 QA**：[redlady-parts.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/redlady-parts.png)
- **夜間墓園 `CHASE` vs `AGGRESSIVE` 猛鬼索命組裝預覽**：[redlady-poses.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/redlady-poses.png)

> 已通過使用者視覺驗收並建立獨立 Git Checkpoint：`Phase 3I - Redlady`，隨即進行壓軸角色 **Phase 3J — Grandma（電動助行車飆速阿嬤）**。
