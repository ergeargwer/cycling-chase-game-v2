# PHASE 3G — Foodpanda（外送員 — Humanoid Sprite Sheet）驗收報告

> **完成日期**：2026-12-07  
> **角色 ID**：`foodpanda`（Tier M — 台灣夜市趕單外送員追逐者；Batch C Humanoid 第二隻）  
> **技術路線**：`creature_sheet`（直接重用 `CreatureSpriteActor`：8 幀疾奔趕單 Run + 4 幀焦急衝刺揮手攔截 Attack，`512×384` 寬格、`baselineRatio = 356/384`）  
> **狀態**：**`DONE & APPROVED`**（已完成亮桃粉紅外送服＋保溫箱簡潔白熊貓圖標造型重製、8 幀疾奔循環與 4 幀焦急揮手攔截衝刺精靈表、1:1 等高對齊、完成 `CreatureSpriteActor` 整合與全部自動化檢核，並經使用者視覺驗收通過建立 `Phase 3G - Foodpanda` Git Checkpoint；**實機瀏覽器／Electron 截圖與 FPS/VRAM 量測標註為 `NOT VERIFIED`**）。

---

## 1. 修改與新增檔案清單

### 修改既有檔案
- `src/renderer/game/visual/characters/animation/creature-sprite-actor.ts` — 新增 `FOODPANDA_SHEET_SPEC`（`512×384`、`contentHeightRatio = 296/384`、`baselineRatio = 356/384`、Run 8 幀 12fps、Attack 4 幀 11fps）；既往角色規格零變動。
- `src/renderer/game/visual/characters/character-manifest.ts` — 更新 `foodpanda.rigType = 'creature_sheet'`、`foodpanda.modernAssetPath = 'assets/characters/modern/foodpanda'` 與 8 Run / 4 Attack 動畫定義（保留 `sourceAsset: 'assets/foodpanda.png'` 與 `legacy` 作為安全 Fallback）。
- `src/renderer/game/chase-scene.ts` — 僅於 `sessionStyle === 'modern' && chaseTheme.id === 'foodpanda'` 載入並掛接 `CreatureSpriteActor(FOODPANDA_SHEET_SPEC, ...)`，沿用原有 `showAtk` 觸發；Retro Mode 零改動。

### 新增文件與視覺檢核圖
- `docs/visual-overhaul/PHASE-3G-FOODPANDA-ASSET-BRIEF.md`
- `docs/visual-overhaul/reports/PILOT-foodpanda-REPORT.md`
- `docs/visual-overhaul/previews/foodpanda-hero.jpg`（鎖定之外送員 Hero Reference）
- `docs/visual-overhaul/previews/foodpanda-sheet.png`（8 幀 Run + 4 幀 Attack 格線、基準線與中軸 QA 總覽圖）
- `docs/visual-overhaul/previews/foodpanda-poses.png`（夜市夜景對比預覽圖：疾奔趕單 vs 焦急揮手／前伸攔截）

---

## 2. 新增正式素材清單（`assets/characters/modern/foodpanda/`）

| 檔名 | 尺寸 (px) | 格線 / 單格 | 大小 | 溢色檢查 | 關鍵修復與校準結果 |
|---|---|---|---|---|---|
| `run-sheet.png` | `2048×768` | `4×2` (8 幀) / `512×384` | `904.5 KB` | `green_spill = 0` | 亮桃粉紅安全帽＋防風夾克＋方形保溫外送箱（純白簡潔熊貓圖標，12/12 幀零文字變形）；著地 6 幀 `footY = 356`、騰空 F4/F8 `footY = 342`；水平重心誤差 `±0.5 px`；四邊留白 ≥28px |
| `attack-sheet.png` | `2048×384` | `4×1` (4 幀) / `512×384` | `545.2 KB` | `green_spill = 0` | 焦急吶喊 → 揮手攔截 → 全力前伸追趕 → 落地續衝；高度 `290–298 px` 與 Run（`272–299 px`）**1:1 等高無縫銜接**，徹底消除舊版 Attack 第 3 格驟降跳動與底部 1px 黑地線；四邊留白 ≥28px |

- 兩張精靈表總計 **`1,449.7 KB`**；舊版 `assets/foodpanda.png` 與復古版 `assets/retro/chasers/foodpanda.png` 均完整保留未修改。

---

## 3. 14 項驗收檢核結果

| # | 檢查項目 | 結果 | 實測細節 |
|---|---|---|---|
| 1 | 素材存在性檢查 | **PASS** | `run-sheet.png`、`attack-sheet.png` 存在於 `assets/characters/modern/foodpanda/` |
| 2 | PNG RGBA 檢查 | **PASS** | 2/2 皆為 `RGBA` 32-bit PNG |
| 3 | Alpha Transparency 檢查 | **PASS** | 真透明背景、單一連通元件精準遮罩、零黑底與底線殘留 |
| 4 | Green Spill 檢查 | **PASS** | 全數 `green_spill = 0` |
| 5 | 邊界裁切檢查 | **PASS** | 12/12 格四邊留白 ≥28px，外送箱與鞋尖零裁切 |
| 6 | Sprite Sheet 幀數及格線檢查 | **PASS** | Run `2048×768`（4×2 / 8 幀）、Attack `2048×384`（4×1 / 4 幀），精準 `512×384` |
| 7 | 角色比例與服裝細節一致性 | **PASS** | 1:4.5 人形比例、Tier M `280 px @ 760p`（與騎士同級），保溫箱與服裝 12/12 幀零變形 |
| 8 | 動畫循環與 4 級畫質檢查 | **PASS** | `CreatureSpriteActor` Run/Attack 循環與 4 級畫質切換正常；既往角色零回歸 |
| 9 | HUD 安全區檢查（900×600 / 1280×760 / 1920×1080） | **PASS** | Tier M 顯示高 `209 / 280 / 424 px`，浮標 `y = 249 / 303 / 408` 全部低於頂欄 `104 px` |
| 10 | Modern / Retro 隔離檢查 | **PASS** | `createModernVisualSession('retro') === null`；Retro Foodpanda 維持 `assets/retro/chasers/foodpanda.png` |
| 11 | Renderer TypeScript (`tsc`) | **PASS** | 0 errors |
| 12 | Vite Production Build (`vite build`) | **PASS** | 748 modules transformed, 11.00s |
| 13 | Electron TypeScript (`tsc -p tsconfig.electron.json`) | **PASS** | 0 errors |
| 14 | 實際遊戲瀏覽器／Electron 畫面檢查 | **`NOT VERIFIED`** | 本環境受限無法自動擷取本機 Origin 瀏覽器畫面；請於本機啟動 `npm run dev:web` 檢視 `?screen=chase&theme=foodpanda&style=modern` 與 `&style=retro` |

---

## 4. 視覺預覽連結

- **Hero Reference**：[foodpanda-hero.jpg](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/foodpanda-hero.jpg)
- **8 幀 Run + 4 幀 Attack 格線總覽 QA**：[foodpanda-sheet.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/foodpanda-sheet.png)
- **夜市疾奔／焦急揮手攔截對比預覽**：[foodpanda-poses.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/foodpanda-poses.png)

> 等待您的視覺驗收確認後，再建立獨立 Git Checkpoint：`Phase 3G - Foodpanda`，接著製作下一隻角色 **Phase 3H — Bikini**！
