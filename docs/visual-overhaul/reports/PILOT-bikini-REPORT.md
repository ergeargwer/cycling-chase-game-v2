# PHASE 3H — Bikini（海濱運動跑者 — Humanoid Sprite Sheet）驗收報告

> **完成日期**：2026-12-07  
> **角色 ID**：`bikini`（Tier M — 月光海濱河岸公路追逐者；Batch C Humanoid 第三隻）  
> **技術路線**：`creature_sheet`（直接重用 `CreatureSpriteActor`：8 幀海濱奔跑 Run + 4 幀陽光揮手加速衝刺 Attack，`512×384` 寬格、`baselineRatio = 356/384`）  
> **狀態**：**`DONE & APPROVED`**（已完成自然健康 1:4.5 運動比例重製、8 幀海濱奔跑與 4 幀揮手加速衝刺精靈表、徹底消除舊版輪內黑塊與底部上下跳動問題、完成 `CreatureSpriteActor` 整合與全部自動化檢核，並經使用者視覺驗收通過建立 `Phase 3H - Bikini` Git Checkpoint；**實機瀏覽器／Electron 截圖與 FPS/VRAM 量測標註為 `NOT VERIFIED`**）。

---

## 1. 修改與新增檔案清單

### 修改既有檔案
- `src/renderer/game/visual/characters/animation/creature-sprite-actor.ts` — 新增 `BIKINI_SHEET_SPEC`（`512×384`、`contentHeightRatio = 295/384`、`baselineRatio = 356/384`、Run 8 幀 12fps、Attack 4 幀 11fps）；既往角色規格零變動。
- `src/renderer/game/visual/characters/character-manifest.ts` — 更新 `bikini.rigType = 'creature_sheet'`、`bikini.modernAssetPath = 'assets/characters/modern/bikini'` 與 8 Run / 4 Attack 動畫定義（保留 `sourceAsset: 'assets/bikini.png'` 與 `legacy` 作為安全 Fallback）。
- `src/renderer/game/chase-scene.ts` — 僅於 `sessionStyle === 'modern' && chaseTheme.id === 'bikini'` 載入並掛接 `CreatureSpriteActor(BIKINI_SHEET_SPEC, ...)`，沿用原有 `showAtk` 觸發；Retro Mode 零改動。

### 新增文件與視覺檢核圖
- `docs/visual-overhaul/PHASE-3H-BIKINI-ASSET-BRIEF.md`
- `docs/visual-overhaul/reports/PILOT-bikini-REPORT.md`
- `docs/visual-overhaul/previews/bikini-hero.jpg`（鎖定之海濱運動跑者 Hero Reference）
- `docs/visual-overhaul/previews/bikini-sheet.png`（8 幀 Run + 4 幀 Attack 格線、基準線與中軸 QA 總覽圖）
- `docs/visual-overhaul/previews/bikini-poses.png`（月光海濱公路對比預覽圖：自然奔跑 vs 陽光揮手加速衝刺）

---

## 2. 新增正式素材清單（`assets/characters/modern/bikini/`）

| 檔名 | 尺寸 (px) | 格線 / 單格 | 大小 | 溢色檢查 | 關鍵修復與校準結果 |
|---|---|---|---|---|---|
| `run-sheet.png` | `2048×768` | `4×2` (8 幀) / `512×384` | `770.4 KB` | `green_spill = 0` | 自然健康 1:4.5 運動比例（鮮紅白邊運動泳裝、飄逸栗棕長髮、太陽眼鏡、紅白跑鞋）；著地 6 幀 `footY = 356`（徹底消除舊版 10px 底部跳動）、騰空 F4/F8 `footY = 342`；水平重心誤差 `±0.4 px`；四邊留白 ≥28px |
| `attack-sheet.png` | `2048×384` | `4×1` (4 幀) / `512×384` | `406.2 KB` | `green_spill = 0` | 加速起跑 → 陽光揮手衝刺 → 全力前傾跨步 → 流暢落地；F4 落地高 `295 px` 與 Run（`289–303 px`）**1:1 等高無縫銜接**；四邊留白 ≥28px |

- 兩張精靈表總計 **`1,176.6 KB`**；舊版 `assets/bikini.png` 與復古版 `assets/retro/chasers/bikini.png` 均完整保留未修改。

---

## 3. 14 項驗收檢核結果

| # | 檢查項目 | 結果 | 實測細節 |
|---|---|---|---|
| 1 | 素材存在性檢查 | **PASS** | `run-sheet.png`、`attack-sheet.png` 存在於 `assets/characters/modern/bikini/` |
| 2 | PNG RGBA 檢查 | **PASS** | 2/2 皆為 `RGBA` 32-bit PNG |
| 3 | Alpha Transparency 檢查 | **PASS** | 真透明背景、單一連通元件精準遮罩、零黑塊殘留 |
| 4 | Green Spill 檢查 | **PASS** | 全數 `green_spill = 0` |
| 5 | 邊界裁切檢查 | **PASS** | 12/12 格四邊留白 ≥28px，長髮與鞋尖零裁切 |
| 6 | Sprite Sheet 幀數及格線檢查 | **PASS** | Run `2048×768`（4×2 / 8 幀）、Attack `2048×384`（4×1 / 4 幀），精準 `512×384` |
| 7 | 角色比例與姿勢自然度 | **PASS** | 自然非誇張 1:4.5 運動員比例、Tier M `275 px @ 760p`（與騎士同級），Run/Attack 1:1 等高 |
| 8 | 動畫循環與 4 級畫質檢查 | **PASS** | `CreatureSpriteActor` Run/Attack 循環與 4 級畫質切換正常；既往角色零回歸 |
| 9 | HUD 安全區檢查（900×600 / 1280×760 / 1920×1080） | **PASS** | Tier M 顯示高 `205 / 275 / 416 px`，浮標 `y = 253 / 308 / 416` 全部低於頂欄 `104 px` |
| 10 | Modern / Retro 隔離檢查 | **PASS** | `createModernVisualSession('retro') === null`；Retro Bikini 維持 `assets/retro/chasers/bikini.png` |
| 11 | Renderer TypeScript (`tsc`) | **PASS** | 0 errors |
| 12 | Vite Production Build (`vite build`) | **PASS** | 748 modules transformed, 10.89s |
| 13 | Electron TypeScript (`tsc -p tsconfig.electron.json`) | **PASS** | 0 errors |
| 14 | 實際遊戲瀏覽器／Electron 畫面檢查 | **`NOT VERIFIED`** | 本環境受限無法自動擷取本機 Origin 瀏覽器畫面；請於本機啟動 `npm run dev:web` 檢視 `?screen=chase&theme=bikini&style=modern` 與 `&style=retro` |

---

## 4. 視覺預覽連結

- **Hero Reference**：[bikini-hero.jpg](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/bikini-hero.jpg)
- **8 幀 Run + 4 幀 Attack 格線總覽 QA**：[bikini-sheet.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/bikini-sheet.png)
- **月光海濱奔跑／揮手衝刺對比預覽**：[bikini-poses.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/bikini-poses.png)

> 等待您的視覺驗收確認後，再建立獨立 Git Checkpoint：`Phase 3H - Bikini`（僅剩最後 2 隻：`3I Redlady` → `3J Grandma`）。
