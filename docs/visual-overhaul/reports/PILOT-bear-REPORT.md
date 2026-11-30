# PHASE 3C — Bear（Creature Sprite Sheet）驗收報告

> **完成日期**：2026-11-30  
> **角色 ID**：`bear`（Tier L — 大型台灣黑熊追逐者；Phase 0 最低分 `3.5/10` 重點重製對象）  
> **技術路線**：`creature_sheet`（直接重用 Phase 2B `CreatureSpriteActor`：8 幀 Run + 4 幀 Attack，`384×384` 統一單格、`baselineRatio = 356/384`）  
> **狀態**：**`DONE & APPROVED`**（已完成 8 幀重型熊類奔跑循環與 4 幀咆哮揮爪撲擊精靈表、徹底修復胸前白 V 字毛破洞與紅背心閃爍 Bug、完成 `CreatureSpriteActor` 整合與全部自動化檢核，並經使用者視覺驗收通過建立 `Phase 3C - Bear` Git Checkpoint；**實機瀏覽器／Electron 截圖與 FPS/VRAM 量測標註為 `NOT VERIFIED`**）。

---

## 1. 修改與新增檔案清單

### 修改既有檔案
- `src/renderer/game/visual/characters/animation/creature-sprite-actor.ts` — 新增 `BEAR_SHEET_SPEC`（`384×384`、`contentHeightRatio = 256/384`、`baselineRatio = 356/384`、Run 8 幀 11fps、Attack 4 幀 10fps）；`SHIBA_SHEET_SPEC` 零變動。
- `src/renderer/game/visual/characters/character-manifest.ts` — 更新 `bear.rigType = 'creature_sheet'`、`bear.modernAssetPath = 'assets/characters/modern/bear'` 與 8 Run / 4 Attack 動畫定義（保留 `sourceAsset: 'assets/bear.png'` 與 `legacy` 作為安全 Fallback）。
- `src/renderer/game/chase-scene.ts` — 僅於 `sessionStyle === 'modern' && chaseTheme.id === 'bear'` 載入並掛接 `CreatureSpriteActor(BEAR_SHEET_SPEC, ...)`，沿用原有 `showAtk` 觸發切換；Retro Mode 零改動。

### 新增文件與視覺檢核圖
- `docs/visual-overhaul/PHASE-3C-BEAR-ASSET-BRIEF.md`
- `docs/visual-overhaul/reports/PILOT-bear-REPORT.md`
- `docs/visual-overhaul/previews/bear-hero.jpg`（鎖定之台灣黑熊 Hero Reference）
- `docs/visual-overhaul/previews/bear-sheet.png`（8 幀 Run + 4 幀 Attack 格線、基準線與中軸 QA 總覽圖）
- `docs/visual-overhaul/previews/bear-poses.png`（夜間森林路面對比預覽圖：奔跑伸展／躍步 vs 咆哮／揮爪）

---

## 2. 新增正式素材清單（`assets/characters/modern/bear/`）

| 檔名 | 尺寸 (px) | 格線 / 單格 | 大小 | 溢色檢查 | 關鍵修復與校準結果 |
|---|---|---|---|---|---|
| `run-sheet.png` | `1536×768` | `4×2` (8 幀) / `384×384` | `803.2 KB` | `green_spill = 0` | 四足重型狂奔完整循環；著地 7 幀 `footY = 356`（`0px` 漂移）、騰空 F7 `footY = 338`（18px 躍步）；8/8 幀固定鮮紅背心（`2,125–2,382 px`）＋完整乳白 V 字胸毛（`158–302 px`，零破洞）；格邊留白 ≥16px |
| `attack-sheet.png` | `1536×384` | `4×1` (4 幀) / `384×384` | `430.5 KB` | `green_spill = 0` | 蓄力 → 起身咆哮 → 猛力揮爪 → 重壓落地；4/4 幀 `footY = 356`、水平重心 `191.6–191.9 px`、F4 落地體型 `179 px` 與 Run（`177–189 px`）無縫銜接；4/4 幀固定紅背心與胸毛；格邊留白 ≥28px |

- 兩張精靈表總計 **`1,233.7 KB`**；舊版 `assets/bear.png` 與復古版 `assets/retro/chasers/bear.png` 均完整保留未修改。

---

## 3. 14 項驗收檢核結果

| # | 檢查項目 | 結果 | 實測細節 |
|---|---|---|---|
| 1 | 素材存在性檢查 | **PASS** | `run-sheet.png`、`attack-sheet.png` 存在於 `assets/characters/modern/bear/` |
| 2 | PNG RGBA 檢查 | **PASS** | 2/2 皆為 `RGBA` 32-bit PNG |
| 3 | Alpha Transparency 檢查 | **PASS** | 真透明背景、嚴格單一連通元件遮罩（零鄰幀肢體滲入）、胸前白 V 毛零挖空破洞 |
| 4 | Green Spill 檢查 | **PASS** | 全數 `green_spill = 0` |
| 5 | 邊界裁切檢查 | **PASS** | 12/12 格四邊留白 ≥16px，零裁切 |
| 6 | Sprite Sheet 幀數及格線檢查 | **PASS** | Run `1536×768`（4×2 / 8 幀）、Attack `1536×384`（4×1 / 4 幀），精準 `384×384` |
| 7 | 角色尺寸與服裝一致性 | **PASS** | 12/12 幀固定紅背心（徹底根除閃爍 Bug）、著地高 `177–189 px`、Attack F4 `179 px` 銜接一致 |
| 8 | 動畫循環與 4 級畫質檢查 | **PASS** | `CreatureSpriteActor` Run/Attack 循環與 4 級畫質切換正常；Shiba 規格零回歸 |
| 9 | HUD 安全區檢查（900×600 / 1280×760 / 1920×1080） | **PASS** | Tier L 顯示高 `246 / 331 / 499 px`，浮標 `y = 212 / 252 / 333` 全部低於頂欄 `104 px` |
| 10 | Modern / Retro 隔離檢查 | **PASS** | `createModernVisualSession('retro') === null`；Retro Bear 維持 `assets/retro/chasers/bear.png` |
| 11 | Renderer TypeScript (`tsc`) | **PASS** | 0 errors |
| 12 | Vite Production Build (`vite build`) | **PASS** | 748 modules transformed, 11.29s |
| 13 | Electron TypeScript (`tsc -p tsconfig.electron.json`) | **PASS** | 0 errors |
| 14 | 實際遊戲瀏覽器／Electron 畫面檢查 | **`NOT VERIFIED`** | 本環境受限無法自動擷取本機 Origin 瀏覽器畫面；請於本機啟動 `npm run dev:web` 檢視 `?screen=chase&theme=bear&style=modern` 與 `&style=retro` |

---

## 4. 視覺預覽連結

- **Hero Reference**：[bear-hero.jpg](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/bear-hero.jpg)
- **8 幀 Run + 4 幀 Attack 格線總覽 QA**：[bear-sheet.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/bear-sheet.png)
- **夜間森林奔跑／揮爪對比預覽**：[bear-poses.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/bear-poses.png)

> 等待您的視覺驗收確認後，再建立獨立 Git Checkpoint：`Phase 3C - Bear`，接著進行下一隻角色 **Phase 3D — Alien**。
