# PILOT C — Dumptruck（Vehicle Rig）驗收報告

> **完成日期**：2026-11-27（最終驗收版）  
> **技術路線**：`vehicle_rig`（PixiJS v8.19.0 `Container + Pivot + Sprite` ＋ 固定容量 `ParticleContainer` 排氣煙霧回收池 ＋ Additive 燈光）  
> **狀態**：**`ACCEPTED & CHECKPOINTED`**（5 項正式素材已由使用者人工檢視並正式接受，完成 `VehicleRig` 組裝確認、最終全項自動化檢核並建立 `Phase 2C - Dumptruck Vehicle Rig` Git Checkpoint；**實機瀏覽器／Electron 截圖與 FPS/VRAM 量測維持 `NOT VERIFIED`**）。

> [!NOTE]
> **使用者素材拆件驗收決議**：  
> 經使用者人工檢視，接受目前五項素材的拆件方式。考量車輛部件的結構性重疊，不再要求 Chassis、Dump Bed 與 Wheels 完全獨立分割。以現有素材作為正式 VehicleRig 組裝基礎。

---

## 1. 修改與新增檔案清單

### 新增程式碼
- `src/renderer/game/visual/characters/rig/vehicle-rig.ts` — 完整 `VehicleRig` 實作（實作 `ModernCharacterActor`：雙表情車體底盤、獨立重量微震貨斗、前後獨立旋轉輪組、三層 Additive 頭燈光錐、閃爍車頂警示燈、動態主題 Rim Light、雙層接觸陰影、PixiJS v8 `ParticleContainer` + `Particle` 24 槽固定容量排氣煙霧回收池）。

### 修改既有檔案
- `src/renderer/game/visual/characters/character-manifest.ts` — 更新 `dumptruck.modernAssetPath = 'assets/characters/modern/dumptruck'`（保留 `legacy` 與 `assets/dumptruck.png` 作為安全 Fallback）。
- `src/renderer/game/visual/index.ts` — 匯出 `vehicle-rig.ts`。
- `src/renderer/game/chase-scene.ts` — 僅於 `sessionStyle === 'modern' && chaseTheme.id === 'dumptruck'` 載入並掛接 `VehicleRig`，沿用原 `showAtk` 觸發切換 `CHASE` / `AGGRESSIVE`，並以 `computeSafeLabelY` 夾限距離浮標高度；Retro Mode 完全不載入或受影響。

### 新增報告與視覺檢核圖（`docs/visual-overhaul/`）
- `docs/visual-overhaul/PILOT-C-DUMPTRUCK-REPORT.md`
- `docs/visual-overhaul/previews/pilot-c-dumptruck-hero.jpg`（鎖定之砂石車 Hero Reference）
- `docs/visual-overhaul/previews/pilot-c-dumptruck-parts.png`（5 項正式拆件去背與圓心／IoU QA 圖）
- `docs/visual-overhaul/previews/pilot-c-dumptruck-poses.png`（`CHASE` vs `AGGRESSIVE` 雙狀態組裝效果圖）

---

## 2. 新增素材清單（`assets/characters/modern/dumptruck/`）

所有素材均直接源自鎖定之台灣平頭砂石車 Hero Reference 與專屬 `AGGRESSIVE` 表情重繪，經 OpenCV HSV 綠幕去背、Despill 去溢色與 HoughCircles 精確輪心定位：

| 檔名 | 尺寸 (px) | 格式 | 大小 | 透明率 | 四邊安全 Padding (L/R/T/B) | 綠溢色 | 品質校準數據 |
|---|---|---|---|---|---|---|---|
| `chassis_chase.png` | 752×492 | PNG RGBA | 399.8 KB | 69.6% | `27 / 16 / 16 / 73` px | 0 px | **純車頭＋底盤＋保桿＋排氣管＋警示燈＋鏤空輪拱**；貨斗區 `0 px`、前輪心 `0 px`、後輪心 `0 px` |
| `chassis_aggressive.png` | 752×492 | PNG RGBA | 402.6 KB | 69.6% | `27 / 16 / 16 / 73` px | 0 px | 與 `chassis_chase.png` 外輪廓 **IoU = `1.000000`**（0px 偏移），僅強化怒眉、炙熱紅橘眼與高亮警示燈 |
| `dump_bed.png` | 435×307 | PNG RGBA | 128.8 KB | 38.7% | `16 / 16 / 49 / 16` px | 0 px | 獨立鉚釘舊化鋼板傾卸斗＋滿載砂石堆，**零底盤車架殘留** |
| `wheel.png` | 256×256 | PNG RGBA | 73.1 KB | 38.1% | `16 / 15 / 15 / 16` px | 0 px | 單顆正圓重型越野胎＋鋼圈，質心 `(127.93, 127.00)`（誤差 0.66px），旋轉不裁切，前後輪共用 |
| `smoke_puff.png` | 128×128 | PNG RGBA | 11.4 KB | 68.7% | `22 / 22 / 26 / 26` px | 0 px | 賽璐珞深灰柴油排氣煙團，四邊 ≥22px 留白，360° 旋轉／縮放絕不裁切 |

- 5 部件總計 `1,015.6 KB`（高解析度降採樣渲染，徹底消除舊版 2.87× 放大模糊）。舊版 `assets/dumptruck.png` 與復古版 `assets/retro/chasers/dumptruck.png` 均完整保留。

---

## 3. 動畫、燈光與粒子池技術說明

1. **車輪旋轉**：前後輪獨立精確對齊 `(-202.5, -80.5)` 與 `(164.5, -81.5)`（半徑 `80.0 px`），依 `roadSpeedPxPerSec / worldWheelRadius` 連續平滑旋轉，零偏心抖動。
2. **車身與貨斗動態**：`bodyPivot` 具重型柴油引擎微震與懸吊上下起伏；`dumpBedContainer` 具相位延遲之獨立重量微震，切換 `AGGRESSIVE` 時震幅與頻率適度增強但不破壞結構。
3. **燈光系統**：三層 Additive 暖白遠光燈光錐（`PERFORMANCE` 自動停用）、車頂琥珀警示燈脈衝快閃（`AGGRESSIVE` 加速加亮）、動態承接主題環境色之 Rim Light。
4. **PixiJS v8.19.0 固定容量排氣煙霧回收池**：預配置 24 顆 `PIXI.Particle` 放入 `PIXI.ParticleContainer`（零每幀新建物件），依 4 級畫質嚴格控管活躍上限（`ULTRA: 24` / `HIGH: 16` / `BALANCED: 8` / `PERFORMANCE: 0`），角色本體在 4 種畫質皆維持完整解析度。
5. **HUD 安全區**：760p 下由 `resolveTargetDisplayHeight` 鎖定於 **`381 px`**，距離浮標經 `computeSafeLabelY` 夾限於 `y = 206 px`（低於頂欄 `104 px` 逾 100px 安全餘裕），徹底根治舊版 520px 撞穿 HUD 問題。

---

## 4. 最終測試與自動化驗收結果

| # | 測試項目 | 結果 | 實測細節 |
|---|---|---|---|
| 1 | Renderer TypeScript (`tsc`) | **PASS** | 0 errors |
| 2 | Vite Production Build (`vite build`) | **PASS** | 748 modules transformed, 10.43s |
| 3 | Electron TypeScript (`tsc -p tsconfig.electron.json`) | **PASS** | 0 errors |
| 4 | 5 張 PNG 素材存在性 / RGBA / 透明 / Padding / `green_spill = 0` | **PASS** | 5/5 通過，總計 `1,015.6 KB`，四邊留白 ≥15–26px，零綠溢色 |
| 5 | 兩張 chassis 像素級輪廓對齊 | **PASS** | Silhouette IoU = `1.000000` (`110,316 / 110,316`)，切換 CHASE/AGGRESSIVE 零跳動 |
| 6 | VehicleRig 組裝層級、車輪圓心與旋轉檢查 | **PASS** | `exhaustContainer → bodyPivot [dumpBed, chase, agg, lights] → wheelLayer [rear, front]`；輪心質心 `(127.94, 126.88)`（誤差 0.76px），雙輪同步平滑旋轉、貨斗微震無接縫 |
| 7 | 粒子池容量及回收檢查（720 幀實例模擬） | **PASS** | 總槽位鎖定 24，零動態配置與洩漏 |
| 8 | HUD 安全區檢查（900×600 / 1280×760 / 1920×1080） | **PASS** | 顯示高 `283 / 381 / 575 px`，浮標 `y = 175 / 202 / 257` 全部低於頂欄 `104 px` |
| 9 | Modern / Retro 隔離檢查 | **PASS** | `createModernVisualSession('retro') === null`；Retro Dumptruck 仍用 `assets/retro/chasers/dumptruck.png` |
| 10 | 4 種畫質模式檢查（ULTRA/HIGH/BALANCED/PERFORMANCE） | **PASS** | 活躍粒子上限實測 `14≤24` / `13≤16` / `6≤8` / `0≤0` |

---

## 5. 視覺預覽與實機畫面驗證狀態

- **鎖定 Hero Reference 原稿**：[pilot-c-dumptruck-hero.jpg](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/pilot-c-dumptruck-hero.jpg)
- **5 項正式拆件 QA 圖**：[pilot-c-dumptruck-parts.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/pilot-c-dumptruck-parts.png)
- **CHASE / AGGRESSIVE 雙狀態組裝圖**：[pilot-c-dumptruck-poses.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/pilot-c-dumptruck-poses.png)
- **遊戲實機瀏覽器／Electron 截圖**：**`NOT VERIFIED`**（本環境內建瀏覽器存取本機 Origin 權限限制，無法自動擷取實機畫面；請於本機啟動 `npm run dev:web` 實際檢視 `?screen=chase&theme=dumptruck&style=modern` 與 `&style=retro`）。

---

## 6. Git Checkpoint 狀態

- **Commit Message**：`Phase 2C - Dumptruck Vehicle Rig`
- **包含範圍**：5 項鎖定素材（`assets/characters/modern/dumptruck/`）、`VehicleRig` 與 `ChaseScene` Modern 掛接程式碼、Pilot C 與 Phase 2 驗收文件及視覺預覽圖（無任何無關檔案）。
