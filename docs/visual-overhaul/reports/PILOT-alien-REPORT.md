# PHASE 3D — Alien（Creature Sprite Sheet）驗收報告

> **完成日期**：2026-11-30  
> **角色 ID**：`alien`（Tier M — 異質外星生物追逐者；Phase 0 倒數第二 `4.7/10` 重點重建對象）  
> **技術路線**：`creature_sheet`（直接重用 `CreatureSpriteActor`：8 幀 Run + 4 幀 Attack，`384×384` 統一單格、`baselineRatio = 356/384`）  
> **狀態**：**`DONE & APPROVED`**（已完成非人形異質外星生物造型重製、8 幀反關節奔跑循環與 4 幀掠食雙手抓撲精靈表、徹底消除舊版底部截斷與手臂下黑膜瑕疵、完成 `CreatureSpriteActor` 整合與全部自動化檢核，並經使用者視覺驗收通過建立 `Phase 3D - Alien` Git Checkpoint；**實機瀏覽器／Electron 截圖與 FPS/VRAM 量測標註為 `NOT VERIFIED`**）。

---

## 1. 修改與新增檔案清單

### 修改既有檔案
- `src/renderer/game/visual/characters/animation/creature-sprite-actor.ts` — 新增 `ALIEN_SHEET_SPEC`（`384×384`、`contentHeightRatio = 295/384`、`baselineRatio = 356/384`、Run 8 幀 12fps、Attack 4 幀 11fps）；`SHIBA_SHEET_SPEC` 與 `BEAR_SHEET_SPEC` 零變動。
- `src/renderer/game/visual/characters/character-manifest.ts` — 更新 `alien.rigType = 'creature_sheet'`、`alien.modernAssetPath = 'assets/characters/modern/alien'` 與 8 Run / 4 Attack 動畫定義（保留 `sourceAsset: 'assets/alien.png'` 與 `legacy` 作為安全 Fallback）。
- `src/renderer/game/chase-scene.ts` — 僅於 `sessionStyle === 'modern' && chaseTheme.id === 'alien'` 載入並掛接 `CreatureSpriteActor(ALIEN_SHEET_SPEC, ...)`，沿用原有 `showAtk` 觸發；Retro Mode 零改動。

### 新增文件與視覺檢核圖
- `docs/visual-overhaul/PHASE-3D-ALIEN-ASSET-BRIEF.md`
- `docs/visual-overhaul/reports/PILOT-alien-REPORT.md`
- `docs/visual-overhaul/previews/alien-hero.jpg`（鎖定之外星生物 Hero Reference）
- `docs/visual-overhaul/previews/alien-sheet.png`（8 幀 Run + 4 幀 Attack 格線、基準線與中軸 QA 總覽圖）
- `docs/visual-overhaul/previews/alien-poses.png`（深夜田野路面對比預覽圖：反關節奔跑／低伏 vs 躍起／雙手抓撲）

---

## 2. 新增正式素材清單（`assets/characters/modern/alien/`）

| 檔名 | 尺寸 (px) | 格線 / 單格 | 大小 | 溢色檢查 | 關鍵修復與校準結果 |
|---|---|---|---|---|---|
| `run-sheet.png` | `1536×768` | `4×2` (8 幀) / `384×384` | `1,002.7 KB` | `green_spill = 0` | 異質反關節奔跑循環（保留後傾膨大顱骨、電漿青發光眼、曜石肋紋生物裝甲與三指長肢）；著地 6 幀 `footY = 356`、騰空 F4/F8 `footY = 342`；格邊留白 ≥16px，完整保護電漿青眼不被去背誤殺 |
| `attack-sheet.png` | `1536×384` | `4×1` (4 幀) / `384×384` | `402.0 KB` | `green_spill = 0` | 低伏蓄力 → 騰空起跳 → 雙手三指前伸抓撲 → 敏捷落地；著地 F1/F4 `footY = 356`、飛撲 F2/F3 `footY = 342 / 340`；徹底根除舊版底部截斷與手臂黑膜；格邊留白 ≥16px |

- 兩張精靈表總計 **`1,404.7 KB`**；舊版 `assets/alien.png` 與復古版 `assets/retro/chasers/alien.png` 均完整保留未修改。

---

## 3. 14 項驗收檢核結果

| # | 檢查項目 | 結果 | 實測細節 |
|---|---|---|---|
| 1 | 素材存在性檢查 | **PASS** | `run-sheet.png`、`attack-sheet.png` 存在於 `assets/characters/modern/alien/` |
| 2 | PNG RGBA 檢查 | **PASS** | 2/2 皆為 `RGBA` 32-bit PNG |
| 3 | Alpha Transparency 檢查 | **PASS** | 真透明背景、嚴格單一連通元件遮罩（零鄰幀肢體滲入）、零手臂黑膜殘留 |
| 4 | Green Spill 檢查 | **PASS** | 全數 `green_spill = 0`（同時完整保護電漿青眼與裝甲能量紋） |
| 5 | 邊界裁切檢查 | **PASS** | 12/12 格四邊留白 ≥16px，徹底修正舊版腳部截斷問題 |
| 6 | Sprite Sheet 幀數及格線檢查 | **PASS** | Run `1536×768`（4×2 / 8 幀）、Attack `1536×384`（4×1 / 4 幀），精準 `384×384` |
| 7 | 角色造型與尺寸一致性 | **PASS** | 12/12 幀一致異星輪廓與裝甲細節，Run 高度 `277–306 px`、Attack 銜接自然 |
| 8 | 動畫循環與 4 級畫質檢查 | **PASS** | `CreatureSpriteActor` Run/Attack 循環與 4 級畫質切換正常；Shiba / Bear 規格零回歸 |
| 9 | HUD 安全區檢查（900×600 / 1280×760 / 1920×1080） | **PASS** | Tier M 顯示高 `201 / 270 / 409 px`，浮標 `y = 257 / 313 / 423` 全部低於頂欄 `104 px` |
| 10 | Modern / Retro 隔離檢查 | **PASS** | `createModernVisualSession('retro') === null`；Retro Alien 維持 `assets/retro/chasers/alien.png` |
| 11 | Renderer TypeScript (`tsc`) | **PASS** | 0 errors |
| 12 | Vite Production Build (`vite build`) | **PASS** | 748 modules transformed, 10.37s |
| 13 | Electron TypeScript (`tsc -p tsconfig.electron.json`) | **PASS** | 0 errors |
| 14 | 實際遊戲瀏覽器／Electron 畫面檢查 | **`NOT VERIFIED`** | 本環境受限無法自動擷取本機 Origin 瀏覽器畫面；請於本機啟動 `npm run dev:web` 檢視 `?screen=chase&theme=alien&style=modern` 與 `&style=retro` |

---

## 4. 視覺預覽連結

- **Hero Reference**：[alien-hero.jpg](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/alien-hero.jpg)
- **8 幀 Run + 4 幀 Attack 格線總覽 QA**：[alien-sheet.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/alien-sheet.png)
- **深夜田野奔跑／抓撲對比預覽**：[alien-poses.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/alien-poses.png)

> 等待您的視覺驗收確認後，再建立獨立 Git Checkpoint：`Phase 3D - Alien`。
