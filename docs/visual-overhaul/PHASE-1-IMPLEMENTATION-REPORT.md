# PHASE 1 實作與驗收報告（Visual Design System & Core Architecture）

> **完成日期**：2026-11-27  
> **專案版本**：`cycling-chase-game@1.3.0`（基於 `main` commit `baf3223`）  
> **執行原則**：漸進式低風險重構，零既有素材刪除、零玩法／BLE／復古模式破壞、零新增外部 npm 套件。

---

## 1. 本階段完成項目

1. **Task 1 — 正式 Art Bible 定案**：建立 [ART-BIBLE.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/ART-BIBLE.md)，正式鎖定 *Stylized Cinematic Night-Ride 2D Illustration*、玩家騎士人設保留與升級、三台車輛統一擬人化、安全遊戲區 4 級比例（S/M/L/XL）與 1:4.5 人形基準（1:4.2–1:4.8 範圍）、60-30-10 色彩、統一光影、6 層視差、動畫原型、VFX、Tactical Night-Sport Glassmorphism UI 與 10 項 Quality Gate。
2. **Task 2 — 統一 Visual Design System**：建立 `src/renderer/game/visual/` 完整分層模組，集中管理色彩、比例安全區、動態 Rim Light、VFX 設定、4 級畫質（`ULTRA` / `HIGH` / `BALANCED` / `PERFORMANCE`）與 12 主題現代環境設定。
3. **Task 3 — 角色素材單一資料來源（Character Manifest）**：建立 `character-manifest.ts` 與 `character-config.ts`，整合玩家騎士＋12 種追逐者的現行相容幀格（`legacy`）與 Phase 2 目標規格（`tier`, `rigType`, `targetDisplayHeight`, `palette`, `rimLight`, `frontEdgeOffsetRatio`, `anthropomorphicVehicle`），並將 `themes.ts` 與 `chase-scene.ts` 改為讀取單一來源，保留所有舊有匯出常數與 `assets/chaser-frames.json`（不刪除既有檔案）。
4. **Task 4 — Modern / Retro 嚴格隔離**：建立 `ModernVisualSession` 與工廠函式 `createModernVisualSession(style, ...)`，在 `style === 'retro'` 時嚴格回傳 `null`，確保現代模式的 Rim Light、畫質設定與後續濾鏡絕不污染復古模式。
5. **Task 5 — Modern Rendering 漸進抽離**：低風險抽離 `terrain-model.ts`（純數學與 `TERRAIN_PROFILE`），於 `asset-loader.ts` 新增 PixiJS v8 `unloadAssetAlias`，並在 `chase-scene.ts` 建立 `modernVisual` 掛點與生命週期管理（不重寫整體場景）。
6. **Task 6 — AI 美術素材製作規格**：建立 [AI-ASSET-GENERATION-GUIDE.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/AI-ASSET-GENERATION-GUIDE.md)，規範 `512×512` 單張原稿、固定 Style Anchor Prompt、BiRefNet/RMBG-2.0 去背、Krita 拆件與嚴格退件標準。
7. **Task 7 — 驗證、報告與藍圖更新**：完成 `tsc`、Vite、Electron 建置、85 項程式自動化完整性與隔離檢核，並更新 `IMPLEMENTATION-ROADMAP.md`。

---

## 2. 新增檔案清單

### 設計與製作規格文件（`docs/visual-overhaul/`）
- `docs/visual-overhaul/ART-BIBLE.md`
- `docs/visual-overhaul/AI-ASSET-GENERATION-GUIDE.md`
- `docs/visual-overhaul/PHASE-1-IMPLEMENTATION-REPORT.md`

### Visual Design System 與 Modern 架構模組（`src/renderer/game/visual/`）
- `src/renderer/game/visual/index.ts`
- `src/renderer/game/visual/visual-types.ts`
- `src/renderer/game/visual/visual-config.ts`
- `src/renderer/game/visual/visual-colors.ts`
- `src/renderer/game/visual/visual-scale.ts`
- `src/renderer/game/visual/visual-lighting.ts`
- `src/renderer/game/visual/visual-effects.ts`
- `src/renderer/game/visual/visual-performance.ts`
- `src/renderer/game/visual/characters/character-types.ts`
- `src/renderer/game/visual/characters/character-manifest.ts`
- `src/renderer/game/visual/characters/character-config.ts`
- `src/renderer/game/visual/environments/environment-types.ts`
- `src/renderer/game/visual/environments/environment-config.ts`
- `src/renderer/game/visual/modern/terrain-model.ts`
- `src/renderer/game/visual/modern/modern-renderer-boundary.ts`

---

## 3. 修改檔案清單（低風險最小侵入）

| 檔案 | 修改摘要 | 風險評估 |
|---|---|---|
| `src/renderer/game/themes.ts` | 將 12 隻追逐者硬編碼幀陣列改為透過 `getLegacyFramesCopy(id)` 從 `character-manifest.ts` 讀取（減少 143 行重複碼），保留所有既有匯出常數與 `getTheme(id, 'retro')` 行為。 | 極低（數值 100% 一致） |
| `src/renderer/game/chase-scene.ts` | ① 騎士現代幀與顯示高改讀 `getLegacyFramesCopy('rider')`；② 5 個地形計算方法委派給 `terrain-model.ts`；③ 掛載 `ModernVisualSession`（Retro Mode 下固定為 `null`）。 | 極低（公式與既有渲染路徑不變） |
| `src/renderer/game/asset-loader.ts` | 新增 `unloadAssetAlias(alias)`（呼叫 PixiJS v8 `PIXI.Assets.unload`），未更動既有載入函式。 | 零（純新增） |
| `docs/visual-overhaul/IMPLEMENTATION-ROADMAP.md` | 更新 Phase 1 狀態為已完成並補充模組對應。 | 零（文件） |

---

## 4. 架構調整摘要

```
src/renderer/game/
├── game-state.ts              (不動 — 純玩法核心)
├── visual-style.ts            (不動 — Retro 規格中樞)
├── retro-parallax.ts          (不動 — Retro L0-L4 視差)
├── themes.ts                  (改讀 character-manifest.ts，保留所有相容匯出)
├── chase-scene.ts             (委派地形數學 + 掛接 ModernVisualSession)
├── asset-loader.ts            (+ unloadAssetAlias)
└── visual/                    (全新 Modern Visual Design System)
    ├── visual-*.ts            (色彩 / 安全比例 / 動態光影 / 特效 / 4級畫質)
    ├── characters/            (13 角色統一 Manifest + 驗證器)
    ├── environments/          (12 主題現代環境 6 層視差設定)
    └── modern/                (TerrainModel + ModernVisualSession 邊界)
```

---

## 5. Art Bible 最終規格重點

- **風格**：Stylized Cinematic Night-Ride 2D Illustration（精緻日美混合賽璐珞厚塗）。
- **比例基準**：安全遊戲區（`safePlayHeight = groundY - topHudSafeY`，760p 基準為 `488px`）；Tier S `28%–32%` (150–170px)、Tier M `50%–55%` (260–290px)、Tier L `62%–68%` (320–350px)、Tier XL `68%–74%` (350–385px)；人形頭身比基準 `1:4.5`（允許 `1:4.2–1:4.8`）。
- **視角與線稿**：純側面 2D（≤10° 立體厚度）；512px 外輪廓 3.5–4.5px 深靛/深褐墨線（禁死黑），內線 50%。
- **色彩與光影**：60-30-10 法則；頂前方 35°–45° 主光＋2–4px 動態主題 Rim Light＋雙層 Contact Shadow。
- **場景與 UI**：6 層視差（`0.05 / 0.18 / 0.45 / 0.88 / 1.00 / 1.25`）；Tactical Night-Sport Glassmorphism HUD。

---

## 6. Character Manifest 設計

`CHARACTER_MANIFEST` 收錄全部 13 位角色（`rider` + 12 隻追逐者），每位角色具備：
- **識別與分類**：`id`, `role`, `name`, `shortName`, `tier` (`S|M|L|XL`), `rigType` (`cyclist_rig|vehicle_rig|creature_sheet`), `anthropomorphicVehicle`。
- **尺寸與錨點**：`targetDisplayHeight`, `aspectRatio`, `anchor: { x: 0.5, y: 1.0 }`, `baselineOffsetPx: 0`, `frontEdgeOffsetRatio`, `labelAnchorYRatio`, `assetScale`。
- **美術與動態**：`palette`, `rimLight`（騎士設 `mode: 'theme'` 自動承接當前場景邊光）, `animationStates`, `attackStates`。
- **向後相容層**：`legacy`（保留 `spriteSrc`, `assetAlias`, `legacyDisplayHeight`, `primaryFrames`, `secondaryFrames`, `sheetSize`），確保 Phase 2 逐隻替換時新舊並存零風險。

---

## 7. Modern / Retro 隔離方式

1. `createModernVisualSession(style, ...)` 強制檢查 `if (style !== 'modern') return null`。
2. `ChaseScene` 在 `sessionStyle === 'retro'` 時 `this.modernVisual` 恆為 `null`，`update(dt)` 僅執行 `this.retroWorld.update(...)`。
3. `visual-style.ts`、`retro-parallax.ts` 與 `assets/retro/**` 全數未修改；`getTheme(id, 'retro')` 仍直接套用 `RETRO_RUN_FRAMES`、`RETRO_ATTACK_FRAMES` 與 `assets/retro/chasers/<id>.png`。

---

## 8. PixiJS API 相容性確認（實測 `pixi.js@8.19.0`）

已直接檢視 `node_modules/pixi.js` 實際匯出介面：
- `Container`：支援 `enableRenderGroup()` / `isRenderGroup`（Pixi v8 GPU RenderGroup 最佳化）。
- `ParticleContainer` + `Particle`：確認 Pixi v8 採用 `addParticle(new PIXI.Particle(...))` / `removeParticle(...)`（非 v7 的 `addChild(Sprite)`），將於 Phase 4 正確採用。
- `Assets.load` / `Assets.get` / `Assets.unload`：全數存在且已封裝 `unloadAssetAlias`。
- `TilingSprite`、`RenderTexture`、`Filter`、`ColorMatrixFilter`、`BlurFilter`、`MeshRope`、`MeshSimple`、`Ticker`：全數內建於 `pixi.js@8.19.0`，**無需安裝任何額外套件**。

---

## 9. 測試與驗證結果

| 測試項目 | 結果 | 詳情 |
|---|---|---|
| TypeScript Type Check (`tsc`) | **PASS** | 0 errors（Renderer 含所有新增 `visual/` 模組） |
| Vite Production Build (`vite build`) | **PASS** | 743 modules transformed，`11.55s`，產出 `dist/` 正常 |
| Electron TypeScript Build (`tsc -p tsconfig.electron.json`) | **PASS** | 0 errors |
| 專案既有測試套件 | **無設定** | `package.json` 無內建 test script |
| 13 角色 Manifest 靜態驗證 (`validateCharacterManifests`) | **PASS** | 0 issues；全數通過 Tier 邊界、寬高比與貼圖範圍檢核 |
| 13 現代素材＋12 復古素材實體檔案存在性 | **PASS** | 25/25 檔案皆存在於 `public/assets/...` |
| 12 主題 Modern / Retro 設定與隔離檢核 | **PASS** | 85/85 斷言全數通過（含 `createModernVisualSession('retro') === null`、4 級畫質、`TerrainModel` 數學、砂石車 760p HUD 安全高度檢核） |
| **Modern Mode 實機瀏覽器啟動截圖** | **未驗證** | 本環境內建瀏覽器存取 `http://localhost:5173` 需手動授權 Origin，前次逾時 60 秒無法自動擷取；請於本機開啟 `npm run dev:web` 進行目視確認。 |
| **Retro Mode 實機瀏覽器啟動截圖** | **未驗證** | 同上（未以 build 通過冒充實機截圖驗收）。 |

---

## 10. 尚未完成事項（依計畫留待後續 Phase）

- 13 隻角色之高解析度重繪與 `CyclistRig` / `VehicleRig` / `CreatureActor` 渲染實作（**Phase 2**）。
- 12 主題 6 層現代視差貼圖與 `ModernParallaxWorld` 渲染實作（**Phase 3**）。
- 損壞 `sweat.png` 替換、`ParticleContainer` 粒子池與復古汗珠越界 Bug 修復（**Phase 4**）。
- UI / HUD 纖薄化與選單視覺化重製（**Phase 5**）。
- 動態相機、Shader 與畫質選單實作（**Phase 6**）。
- 本機實機瀏覽器／Electron 目視截圖驗收（待使用者環境確認）。

---

## 11. 進入 Phase 2 的具體建議與 Git Checkpoint

1. **建議建立 Git Checkpoint**：
   ```bash
   git add docs/visual-overhaul/ src/renderer/game/visual/ src/renderer/game/themes.ts src/renderer/game/chase-scene.ts src/renderer/game/asset-loader.ts
   git commit -m "Phase 1: Lock Art Bible, Visual Design System, Character Manifest, and Modern/Retro boundary"
   ```
2. **Phase 2 啟動建議（Pilot-First 策略）**：
   - 先實作 `src/renderer/game/visual/modern/character-rig.ts`（`CyclistRig`、`VehicleRig`、`CreatureActor` ＋ 雙層 Contact Shadow ＋ 動態 Rim Light）。
   - 先製作並驗收 **Pilot 3 隻角色**（**玩家騎士**、`shiba`、`dumptruck`），通過 `ART-BIBLE.md §12` 全部 10 項 Quality Gate 後，再批次量產其餘 10 隻追逐者（優先修復受損最嚴重的 `bear`、`alien`、`firetruck`）。
