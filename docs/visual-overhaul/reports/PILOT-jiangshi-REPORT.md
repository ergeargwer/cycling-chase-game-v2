# PHASE 3F — Jiangshi（跳殭屍 — Humanoid Sprite Sheet）驗收報告

> **完成日期**：2026-12-01  
> **角色 ID**：`jiangshi`（Tier M — 台灣民俗跳殭屍追逐者；Batch C Humanoid 第一隻）  
> **技術路線**：`creature_sheet`（直接重用 `CreatureSpriteActor`：8 幀僵硬節奏跳躍 Run + 4 幀黃符翻飛飛撲 Attack，`512×384` 寬格、`baselineRatio = 356/384`）  
> **狀態**：**`DONE & APPROVED`**（已完成清代官帽＋長辮＋黃符＋補子官服造型重製、8 幀僵硬跳躍弧線循環與 4 幀黃符翻飛紅眼長爪飛撲精靈表、1:1 等高對齊、完成 `CreatureSpriteActor` 整合與全部自動化檢核，並經使用者視覺驗收通過建立 `Phase 3F - Jiangshi` Git Checkpoint；**實機瀏覽器／Electron 截圖與 FPS/VRAM 量測標註為 `NOT VERIFIED`**）。

---

## 1. 修改與新增檔案清單

### 修改既有檔案
- `src/renderer/game/visual/characters/animation/creature-sprite-actor.ts` — 新增 `JIANGSHI_SHEET_SPEC`（`512×384`、`contentHeightRatio = 292/384`、`baselineRatio = 356/384`、Run 8 幀 10fps、Attack 4 幀 10fps）；既往角色規格零變動。
- `src/renderer/game/visual/characters/character-manifest.ts` — 更新 `jiangshi.rigType = 'creature_sheet'`、`jiangshi.modernAssetPath = 'assets/characters/modern/jiangshi'` 與 8 Run / 4 Attack 動畫定義（保留 `sourceAsset: 'assets/jiangshi.png'` 與 `legacy` 作為安全 Fallback）。
- `src/renderer/game/chase-scene.ts` — 僅於 `sessionStyle === 'modern' && chaseTheme.id === 'jiangshi'` 載入並掛接 `CreatureSpriteActor(JIANGSHI_SHEET_SPEC, ...)`，沿用原有 `showAtk` 觸發；Retro Mode 零改動。

### 新增文件與視覺檢核圖
- `docs/visual-overhaul/PHASE-3F-JIANGSHI-ASSET-BRIEF.md`
- `docs/visual-overhaul/reports/PILOT-jiangshi-REPORT.md`
- `docs/visual-overhaul/previews/jiangshi-hero.jpg`（鎖定之跳殭屍 Hero Reference）
- `docs/visual-overhaul/previews/jiangshi-sheet.png`（8 幀 Run + 4 幀 Attack 格線、基準線與中軸 QA 總覽圖）
- `docs/visual-overhaul/previews/jiangshi-poses.png`（三合院月夜對比預覽圖：蹲蓄／高跳 vs 黃符翻飛／水平飛撲）

---

## 2. 新增正式素材清單（`assets/characters/modern/jiangshi/`）

| 檔名 | 尺寸 (px) | 格線 / 單格 | 大小 | 溢色檢查 | 關鍵修復與校準結果 |
|---|---|---|---|---|---|
| `run-sheet.png` | `2048×768` | `4×2` (8 幀) / `512×384` | `608.5 KB` | `green_spill = 0` | 補齊清代官帽紅纓頂珠與金邊補子官服；自然僵硬彈跳弧線（`footY`: `356→342→330→324→338→356→346→356`），水平重心 `255.5–256.3 px`（誤差 ±0.4px），四邊留白 ≥23px |
| `attack-sheet.png` | `2048×384` | `4×1` (4 幀) / `512×384` | `410.7 KB` | `green_spill = 0` | 蹲蓄露牙 → 黃符直立翻起紅眼前撲 → 水平騰空雙爪飛撲 → 僵直落地恢復；F4 站高 `292 px` 與 Run **1:1 等高無縫銜接**，四邊留白 ≥28px |

- 兩張精靈表總計 **`1,019.2 KB`**；舊版 `assets/jiangshi.png` 與復古版 `assets/retro/chasers/jiangshi.png` 均完整保留未修改。

---

## 3. 14 項驗收檢核結果

| # | 檢查項目 | 結果 | 實測細節 |
|---|---|---|---|
| 1 | 素材存在性檢查 | **PASS** | `run-sheet.png`、`attack-sheet.png` 存在於 `assets/characters/modern/jiangshi/` |
| 2 | PNG RGBA 檢查 | **PASS** | 2/2 皆為 `RGBA` 32-bit PNG |
| 3 | Alpha Transparency 檢查 | **PASS** | 真透明背景、單一連通元件精準遮罩、鮮黃道士符紙與紅硃砂符文完整保留 |
| 4 | Green Spill 檢查 | **PASS** | 全數 `green_spill = 0` |
| 5 | 邊界裁切檢查 | **PASS** | 12/12 格四邊留白 ≥23px，長辮與飛撲爪尖零裁切 |
| 6 | Sprite Sheet 幀數及格線檢查 | **PASS** | Run `2048×768`（4×2 / 8 幀）、Attack `2048×384`（4×1 / 4 幀），精準 `512×384` |
| 7 | 角色比例與 1:1 切換一致性 | **PASS** | 1:4.5 人形比例、Tier M `280 px @ 760p`，Run 與 Attack F4 同為 `292 px` 零跳動 |
| 8 | 動畫循環與 4 級畫質檢查 | **PASS** | `CreatureSpriteActor` Run/Attack 循環與 4 級畫質切換正常；既往角色零回歸 |
| 9 | HUD 安全區檢查（900×600 / 1280×760 / 1920×1080） | **PASS** | Tier M 顯示高 `209 / 280 / 424 px`，浮標 `y = 249 / 303 / 408` 全部低於頂欄 `104 px` |
| 10 | Modern / Retro 隔離檢查 | **PASS** | `createModernVisualSession('retro') === null`；Retro Jiangshi 維持 `assets/retro/chasers/jiangshi.png` |
| 11 | Renderer TypeScript (`tsc`) | **PASS** | 0 errors |
| 12 | Vite Production Build (`vite build`) | **PASS** | 748 modules transformed, 11.08s |
| 13 | Electron TypeScript (`tsc -p tsconfig.electron.json`) | **PASS** | 0 errors |
| 14 | 實際遊戲瀏覽器／Electron 畫面檢查 | **`NOT VERIFIED`** | 本環境受限無法自動擷取本機 Origin 瀏覽器畫面；請於本機啟動 `npm run dev:web` 檢視 `?screen=chase&theme=jiangshi&style=modern` 與 `&style=retro` |

---

## 4. 視覺預覽連結

- **Hero Reference**：[jiangshi-hero.jpg](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/jiangshi-hero.jpg)
- **8 幀 Run + 4 幀 Attack 格線總覽 QA**：[jiangshi-sheet.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/jiangshi-sheet.png)
- **月夜三合院僵硬跳躍／黃符翻飛對比預覽**：[jiangshi-poses.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/jiangshi-poses.png)

> 等待您的視覺驗收確認後，再建立獨立 Git Checkpoint：`Phase 3F - Jiangshi`，接著製作下一隻角色 **Phase 3G — Foodpanda**！
