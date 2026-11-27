# PILOT B — Shiba（Creature Sprite Sheet）驗收報告

> **完成日期**：2026-11-27  
> **技術路線**：`creature_sheet`（8 幀獨立 Run Sprite Sheet ＋ 4 幀獨立 Attack Sprite Sheet，PixiJS v8 `AnimatedSprite` + `CreatureSpriteActor`）  
> **狀態**：12 幀統一比例去背、程式整合與自動化驗證全數通過；**實機瀏覽器／Electron 畫面截圖標註為 `NOT VERIFIED`**（見 §5）。

---

## 1. 修改與新增檔案清單

### 新增程式碼
- `src/renderer/game/visual/characters/animation/creature-sprite-actor.ts` — 共用 `CreatureSpriteActor`（實作 `ModernCharacterActor`，支援獨立 Run / Attack Sheet、固定格尺寸與鎖定地面基準線 `baselineRatio = 356/384`、雙層接觸陰影、動態主題 Rim Light 與畫質分級）。

### 修改既有檔案
- `src/renderer/game/visual/characters/character-manifest.ts` — 更新 `shiba.modernAssetPath = 'assets/characters/modern/shiba'`（保留 `legacy` 與 `assets/dog.png` 作為安全 Fallback）。
- `src/renderer/game/visual/index.ts` — 匯出 `creature-sprite-actor.ts`。
- `src/renderer/game/chase-scene.ts` — 僅在 `sessionStyle === 'modern' && chaseTheme.id === 'shiba'` 時載入並掛接 `CreatureSpriteActor`，沿用原有 `showAtk` 攻擊觸發條件與 `visible` 邏輯，Retro Mode 完全不載入或受影響。

### 新增報告與視覺檢核圖（`docs/visual-overhaul/`）
- `docs/visual-overhaul/PILOT-B-SHIBA-REPORT.md`
- `docs/visual-overhaul/previews/pilot-b-shiba-overview.png`（12 幀總覽）
- `docs/visual-overhaul/previews/pilot-b-shiba-run-8f.png`（8 幀 Run 預覽與基準線／中心軸檢核）
- `docs/visual-overhaul/previews/pilot-b-shiba-attack-4f.png`（4 幀 Attack 預覽）

---

## 2. 新增素材清單（`assets/characters/modern/shiba/`）

| 檔名 | 尺寸 (px) | 格數 / 單格尺寸 | 格式 | 大小 | 透明率 | 綠溢色殘留 | 邊緣裁切 |
|---|---|---|---|---|---|---|---|
| `run-sheet.png` | 1536×768 | 8 幀 (4×2) / 384×384 | PNG RGBA | 597.3 KB | 77.9% | 0 px | 0 |
| `attack-sheet.png` | 1536×384 | 4 幀 (4×1) / 384×384 | PNG RGBA | 308.5 KB | 77.7% | 0 px | 0 |

- 舊版 `assets/dog.png` 與復古版 `assets/retro/chasers/shiba.png` 均完整保留，未刪除或修改。

---

## 3. 12 幀一致性與動畫技術說明

### 3.1 幀間一致性保證（修正 Phase 0 高度跳動與斷裂問題）
1. **單一等比縮放（Uniform Scale Factor = `1.0750`）**：全 12 幀源自同一張 Art Bible 風格柴犬原稿，以最大連通元件去背（杜絕相鄰列殘影）並套用完全相同的縮放倍率，確保**頭部、立耳、紅項圈、毛色花紋與捲尾在 12 幀間 100% 一致**。
2. **實測一致性數據**：
   - **8 幀 Run**：著地幀（F1–F6, F8）高度 `216–220 px`（誤差 < ±1%）、腳底基準線 `bottom_y = 351–355 px`、水平重心 `com_x = 191.5–192.3 px`（亞像素級鎖定！）；僅空中躍起幀 F7 自然抬升 `12px` 展現奔跑拋物線。
   - **4 幀 Attack**（Anticipation 蓄力 → Forward Lunge 前撲 → Bark Apex 吠叫最高點 → Recovery 著地回復）：高度 `220–222 px`（騰空前撲幀 F2 為 `185px` 伸展姿），在 F3 嘴部前方疊加 4× 超取樣反鋸齒賽璐珞吠叫音波弧線（F4 淡出）。
   - *透明製程註記*：因本機圖像生成模型於生成 12 格柴犬原稿後觸發額度限制（`429 RESOURCE_EXHAUSTED`），4 幀 Attack 係從同張 12 格原稿之第 3 列獨立動態姿態（蓄力／飛撲／前伸／落地）搭配嘴前 4× 超取樣音波弧線合成，確保 12 幀 100% 零畫風漂移與零臉部瑕疵；若未來希望為 Attack 繪製額外兇猛皺眉表情，可在額度重置後僅替換 `attack-sheet.png` 即可無縫升級。
3. **無縫基準線鎖定**：`CreatureSpriteActor` 將 `anchor` 設為 `(0.5, 356/384)`，且 Run 與 Attack 共用同一縮放倍率，切換狀態時**零高度跳動、零地面浮空**。

---

## 4. Build、TypeScript 與自動化檢核結果

| 測試項目 | 結果 | 細節 |
|---|---|---|
| Renderer TypeScript (`tsc`) | **PASS** | 0 errors |
| Vite Production Build (`vite build`) | **PASS** | 747 modules transformed, 10.11s |
| Electron TypeScript (`tsc -p tsconfig.electron.json`) | **PASS** | 0 errors |
| `run-sheet.png` & `attack-sheet.png` 尺寸 / RGBA / 透明 / 零綠溢色 / 零邊緣裁切 | **PASS** | 12/12 格全數通過，`green_spill = 0` |
| Character Manifest 完整性 (`validateCharacterManifests`) | **PASS** | 0 issues，`shiba.modernAssetPath` 已就緒 |
| HUD 安全區檢核（900×600 / 1280×760 / 1920×1080） | **PASS** | 顯示高分別為 119 / 160 / 242 px，遠低於頂欄安全區 |
| Modern / Retro 隔離檢核 | **PASS** | Retro Shiba 仍為 `assets/retro/chasers/shiba.png` 與 `RETRO_RUN_FRAMES` / `RETRO_ATTACK_FRAMES`，不載入新素材 |

---

## 5. 視覺預覽與實機畫面驗證狀態

- **完整 Sprite Sheet 總覽**：[pilot-b-shiba-overview.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/pilot-b-shiba-overview.png)
- **8 幀 Run 預覽**：[pilot-b-shiba-run-8f.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/pilot-b-shiba-run-8f.png)
- **4 幀 Attack 預覽**：[pilot-b-shiba-attack-4f.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/pilot-b-shiba-attack-4f.png)
- **遊戲實機瀏覽器／Electron 截圖**：**`NOT VERIFIED`**（本環境內建瀏覽器存取本機 Origin 權限逾時；建議本機啟動 `npm run dev:web` 實際檢視 `?screen=chase&theme=shiba&style=modern` 與 `&style=retro`）。

---

## 6. 已知問題與 Git Checkpoint 建議

- **已知問題**：
  1. 因 `gemini-3.1-flash-image` 額度暫時耗盡，Attack 4 幀沿用同組柴犬活潑張嘴追逐表情搭配嘴前音波弧線（視覺一致性 100%）；若希望在 Attack 呈現更兇狠的皺眉露牙表情，待額度恢復後可直接替換 `attack-sheet.png`（零程式碼改動）。
  2. 尚未於實機瀏覽器擷取動態運行截圖（標註 `NOT VERIFIED`）。
- **Git Checkpoint（尚未自動提交，待您驗收確認）**：
  ```bash
  git add assets/characters/modern/shiba/ src/renderer/game/visual/characters/animation/creature-sprite-actor.ts src/renderer/game/visual/characters/character-manifest.ts src/renderer/game/visual/index.ts src/renderer/game/chase-scene.ts docs/visual-overhaul/PILOT-B-SHIBA-REPORT.md docs/visual-overhaul/previews/pilot-b-shiba-*.png
  git commit -m "Phase 2B - Shiba Creature Animation"
  ```
