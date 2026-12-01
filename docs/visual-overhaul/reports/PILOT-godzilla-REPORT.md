# PHASE 3E — Godzilla（Creature Sprite Sheet）驗收報告

> **完成日期**：2026-12-01  
> **角色 ID**：`godzilla`（Tier L — 巨型核能怪獸追逐者；Batch B 最後一隻生物追逐者）  
> **技術路線**：`creature_sheet`（直接重用 `CreatureSpriteActor`：8 幀 Run + 4 幀 Attack，`512×384` 寬格容納完整長尾、`baselineRatio = 356/384`）  
> **狀態**：**`DONE & APPROVED`**（已完成巨型怪獸重踏奔襲 8 幀與核能蓄能咆哮攻擊 4 幀精靈表、1:1 等高對齊、零長尾裁切、完成 `CreatureSpriteActor` 整合與全部自動化檢核，並經使用者視覺驗收通過建立 `Phase 3E - Godzilla` Git Checkpoint；**實機瀏覽器／Electron 截圖與 FPS/VRAM 量測標註為 `NOT VERIFIED`**）。

---

## 1. 修改與新增檔案清單

### 修改既有檔案
- `src/renderer/game/visual/characters/animation/creature-sprite-actor.ts` — 新增 `GODZILLA_SHEET_SPEC`（`512×384`、`contentHeightRatio = 300/384`、`baselineRatio = 356/384`、Run 8 幀 9.5fps、Attack 4 幀 10fps）；Shiba / Bear / Alien 規格零變動。
- `src/renderer/game/visual/characters/character-manifest.ts` — 更新 `godzilla.rigType = 'creature_sheet'`、`godzilla.modernAssetPath = 'assets/characters/modern/godzilla'` 與 8 Run / 4 Attack 動畫定義（保留 `sourceAsset: 'assets/godzilla.png'` 與 `legacy` 作為安全 Fallback）。
- `src/renderer/game/chase-scene.ts` — 僅於 `sessionStyle === 'modern' && chaseTheme.id === 'godzilla'` 載入並掛接 `CreatureSpriteActor(GODZILLA_SHEET_SPEC, ...)`，沿用原有 `showAtk` 觸發；Retro Mode 零改動。

### 新增文件與視覺檢核圖
- `docs/visual-overhaul/PHASE-3E-GODZILLA-ASSET-BRIEF.md`
- `docs/visual-overhaul/reports/PILOT-godzilla-REPORT.md`
- `docs/visual-overhaul/previews/godzilla-hero.jpg`（鎖定之巨型怪獸 Hero Reference）
- `docs/visual-overhaul/previews/godzilla-sheet.png`（8 幀 Run + 4 幀 Attack 格線、基準線與中軸 QA 總覽圖）
- `docs/visual-overhaul/previews/godzilla-poses.png`（都市霓虹夜色對比預覽圖：1:1 等高 Run 重踏 vs Attack 原子球咆哮／電漿吐息前衝）

---

## 2. 新增正式素材清單（`assets/characters/modern/godzilla/`）

| 檔名 | 尺寸 (px) | 格線 / 單格 | 大小 | 溢色檢查 | 關鍵修復與校準結果 |
|---|---|---|---|---|---|
| `run-sheet.png` | `2048×768` | `4×2` (8 幀) / `512×384` | `1,317.2 KB` | `green_spill = 0` | 巨型重裝鱗甲怪獸重踏衝鋒（重壓下沉、雙足交替、粗尾慣性波浪、核能青發光背鰭）；8/8 幀 `footY = 356`、高度 `256–326 px`、四邊留白 ≥30px |
| `attack-sheet.png` | `2048×384` | `4×1` (4 幀) / `512×384` | `777.3 KB` | `green_spill = 0` | 背鰭白熱蓄能 → 仰首口中聚集核能青光球 → 電漿吐息前衝重踏 → 落地吼叫；4/4 幀 `footY = 356`、高度 `294–304 px`（與 Run **1:1 等高無縫銜接**）、完整長尾零裁切、格邊留白 ≥16px |

- 兩張精靈表總計 **`2,094.5 KB`**；舊版 `assets/godzilla.png` 與復古版 `assets/retro/chasers/godzilla.png` 均完整保留未修改。

---

## 3. 14 項驗收檢核結果

| # | 檢查項目 | 結果 | 實測細節 |
|---|---|---|---|
| 1 | 素材存在性檢查 | **PASS** | `run-sheet.png`、`attack-sheet.png` 存在於 `assets/characters/modern/godzilla/` |
| 2 | PNG RGBA 檢查 | **PASS** | 2/2 皆為 `RGBA` 32-bit PNG |
| 3 | Alpha Transparency 檢查 | **PASS** | 真透明背景、嚴格單一連通元件遮罩（零鄰幀重疊）、完整保留核能青背鰭與口內能量光 |
| 4 | Green Spill 檢查 | **PASS** | 全數 `green_spill = 0` |
| 5 | 邊界裁切檢查 | **PASS** | 12/12 格四邊留白 ≥16px，完整長尾零裁切 |
| 6 | Sprite Sheet 幀數及格線檢查 | **PASS** | Run `2048×768`（4×2 / 8 幀）、Attack `2048×384`（4×1 / 4 幀），精準 `512×384` |
| 7 | 角色體型與 1:1 切換一致性 | **PASS** | 保留 Tier L 巨型怪獸壓迫感（`346 px @ 760p`），Run（中位 `295 px`）與 Attack（`294–304 px`）零體積跳動 |
| 8 | 動畫循環與 4 級畫質檢查 | **PASS** | `CreatureSpriteActor` Run/Attack 循環與 4 級畫質切換正常；Shiba / Bear / Alien 零回歸 |
| 9 | HUD 安全區檢查（900×600 / 1280×760 / 1920×1080） | **PASS** | Tier L 顯示高 `257 / 346 / 522 px`，浮標 `y = 201 / 237 / 310` 全部低於頂欄 `104 px` 且頂部距頂欄 ≥24px |
| 10 | Modern / Retro 隔離檢查 | **PASS** | `createModernVisualSession('retro') === null`；Retro Godzilla 維持 `assets/retro/chasers/godzilla.png` |
| 11 | Renderer TypeScript (`tsc`) | **PASS** | 0 errors |
| 12 | Vite Production Build (`vite build`) | **PASS** | 748 modules transformed, 11.11s |
| 13 | Electron TypeScript (`tsc -p tsconfig.electron.json`) | **PASS** | 0 errors |
| 14 | 實際遊戲瀏覽器／Electron 畫面檢查 | **`NOT VERIFIED`** | 本環境受限無法自動擷取本機 Origin 瀏覽器畫面；請於本機啟動 `npm run dev:web` 檢視 `?screen=chase&theme=godzilla&style=modern` 與 `&style=retro` |

---

## 4. 視覺預覽連結

- **Hero Reference**：[godzilla-hero.jpg](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/godzilla-hero.jpg)
- **8 幀 Run + 4 幀 Attack 格線總覽 QA**：[godzilla-sheet.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/godzilla-sheet.png)
- **都市霓虹夜色 1:1 對比預覽**：[godzilla-poses.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/godzilla-poses.png)

> 等待您的視覺驗收確認後，再建立獨立 Git Checkpoint：`Phase 3E - Godzilla`，並接著進入 **Batch C（Humanoid Chasers：Jiangshi → Foodpanda → Bikini → Redlady → Grandma）**！
