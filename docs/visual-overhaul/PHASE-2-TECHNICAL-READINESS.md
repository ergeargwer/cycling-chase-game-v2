# PHASE 2 — Technical Readiness Assessment

> **日期**：2026-11-27  
> **PixiJS 實測版本**：`pixi.js@8.19.0`  
> **工作樹狀態**：分支 `main`（HEAD `baf3223`），工作樹包含尚未 commit 的 Phase 1 成果（`docs/visual-overhaul/`、`src/renderer/game/visual/` 及 `asset-loader.ts` / `chase-scene.ts` / `themes.ts` 之最小侵入修改），無衝突的使用者手動修改。

---

## 1. 現有角色渲染流程盤點

目前 `ChaseScene`（`src/renderer/game/chase-scene.ts`）的角色載入與渲染流程如下：

1. **資產載入**（`_ensureAssets()`, L247-296）：
   - 依 `sessionStyle`（`modern` / `retro`）解析 `riderSpriteSrc` 與 `chaser.spriteSrc`。
   - 透過 `loadTextureWithFallback(alias, primary, fallback, style)` 呼叫 `PIXI.Assets.load({ alias, src })` 並設定 `tex.source.scaleMode`（modern=`linear`, retro=`nearest`）。
2. **角色建立**（`_buildRider()` L1296-1335、`_buildChaser()` L1343-1387）：
   - 從 `PIXI.Assets.get(alias)` 取得單張 Sprite Sheet `Texture`，以 `_makeSheetFrames(baseTexture, FrameRect[])` 切出子幀並建立兩組 `PIXI.AnimatedSprite`（騎士：`riderSprite` / `riderNervSprite`；追逐者：`chaserRunSprite` / `chaserAtkSprite`）。
   - 直接以 `displayH / frameH` 計算單一等比縮放倍率，掛入 `this.gameLayer`。
3. **動畫更新**（`_updateRider()` L1675-1692、`_updateChaser()` L1694-1727）：
   - 每幀由 `app.ticker` 呼叫 `update(dt)`。
   - 騎士目前僅依 `state.isNervous` 切換兩組 `AnimatedSprite.visible`，以 `state.powerRatio` 調變 `animationSpeed`，並依 `terrainGrade` 套用 `rotation`。
   - 追逐者依 `state.isDanger || dogState === 'returning' || (isNervous && distance < 18)` 切換 Run/Attack，並依 `chaserScreenX` 與 `_groundYAt(x)` 定位。

---

## 2. Manifest 與 Visual Design System 使用現況

- **已接通（Phase 1）**：
  - `CHARACTER_MANIFEST`（`src/renderer/game/visual/characters/character-manifest.ts`）已成為 13 隻角色 `legacy` 幀裁切與 `targetDisplayHeight` / `tier` / `rigType` / `palette` / `rimLight` 的單一資料來源。
  - `ModernVisualSession`（`src/renderer/game/visual/modern/modern-renderer-boundary.ts`）已掛載於 `ChaseScene`（Retro Mode 下嚴格為 `null`）。
- **尚待 Phase 2 建立的缺口**：
  - `modernAssetPath` 目前僅為型別欄位（全為 `null`），尚無 **多拆件載入器（Part Atlas / Part Bundle Loader）**、**Rig Renderer**、**Animation State Machine** 與 **Character Actor 抽象介面**。
  - `ChaseScene` 尚未將 `computeSafePlayArea` / `computeCharacterDisplayHeight` / `computeSafeLabelY` 套用於新角色渲染高度與距離浮標安全夾限。

---

## 3. 可重用的 PixiJS v8.19.0 API 確認

| API | 確認用途 | 注意事項（v8 vs v7） |
|---|---|---|
| `PIXI.Container` + `pivot` / `position` / `rotation` | Cyclist Rig 與 Vehicle Rig 關節層級 | 支援 `destroy({ children: true })`，切換場景須徹底釋放 |
| `PIXI.Sprite` / `PIXI.AnimatedSprite` | 拆件部件（Rig）與柴犬逐幀動畫（Creature Sheet） | `new PIXI.Texture({ source, frame: new PIXI.Rectangle(...) })` |
| `PIXI.Assets.load` / `get` / `unload` | 多部件與 Atlas 載入與卸載 | 已於 `asset-loader.ts` 封裝 `unloadAssetAlias` |
| `PIXI.Graphics` | 雙層地面接觸陰影、Additive 頭燈光錐、速度線 | 僅建一次並重用（改變 `alpha`/`scale`），禁止每幀 `clear()` 重建 |
| `PIXI.ParticleContainer` + `PIXI.Particle` | Dumptruck 排氣煙霧粒子池（Pilot C） | **v8 必須用 `addParticle(new PIXI.Particle(...))`，不可用 `addChild(Sprite)`** |
| `blendMode = 'add'` | 頭燈、尾燈、警示燈與 Rim Light 光暈 | Pi 5 與 4K 皆高效 |

---

## 4. 新角色素材載入格式與目錄規劃

遵循專案既有 `public/assets -> ../assets` 慣例，Modern Mode 新角色獨立存放於：
- `assets/characters/modern/rider/`（Pilot A：Cyclist Rig 拆件 PNG + `rig-spec.json`）
- `assets/characters/modern/shiba/`（Pilot B：8 幀 `run-sheet.png` + 4 幀 `attack-sheet.png` + `sheet-spec.json`）
- `assets/characters/modern/dumptruck/`（Pilot C：Vehicle Rig 拆件 PNG + `rig-spec.json`）

**嚴格隔離**：所有路徑皆位於 `assets/characters/modern/`，Retro Mode 永遠不會讀取此目錄，且原有 `assets/rider.png`、`assets/dog.png`、`assets/dumptruck.png` 保留作為安全 Fallback，絕不刪除。

---

## 5. 各 Pilot 需新增的程式接口

放置於 `src/renderer/game/visual/characters/` 下：

1. **共用介面**（`renderers/character-actor.ts`）：
   - `ModernCharacterActor`：`readonly root: PIXI.Container`、`setDisplayHeight(px)`、`update(input: CharacterUpdateInput)`、`getVisualHeight()`、`destroy()`。
   - 支援只讀接收 `cadence`, `powerRatio`, `roadSpeedPxPerSec`, `terrainGrade`, `isNervous`, `isDanger`, `dogState`, `quality`, `lighting`，**絕不回寫 `GameState`**。
2. **Pilot A — Cyclist Rig**（`rig/cyclist-rig.ts` + `rig/ik-solver.ts`）：
   - 2-Bone Analytical IK 驅動遠／近腿踩踏（鎖定踏板）與雙手握把（鎖定龍頭）。
   - 獨立車輪旋轉、曲柄旋轉、身體俯仰／呼吸擺動。
   - 狀態機：`cruise` / `sprint`（`powerRatio >= 1.15`） / `danger`（`isNervous || isDanger`，頭部轉向後方回頭但不脫離頸部）。
   - 雙層接觸陰影＋前燈光錐＋尾燈＋動態主題 Rim Light＋衝刺速度線（受 `QualitySettings` 控制）。
3. **Pilot B — Creature Sprite Sheet**（`animation/creature-sprite-actor.ts`）：
   - 載入獨立 `run`（8 幀）與 `attack`（4 幀）高解析度序列，統一 `anchor(0.5, 1.0)` 固定高度與地面基準線，支援平順狀態切換與接觸陰影。
4. **Pilot C — Vehicle Rig**（`rig/vehicle-rig.ts`）：
   - 側面擬人化砂石車拆件（車身＋表情切換、獨立前後輪旋轉、貨斗微震、頭燈光錐、車頂警示燈閃爍、Pixi v8 `ParticleContainer` 排氣煙霧回收池、接觸陰影），嚴格以 `computeSafePlayArea` / `computeCharacterDisplayHeight` 限制高度不撞穿 HUD。

---

## 6. 潛在技術風險與對策

| 風險 | 對策 |
|---|---|
| AI 生成組件有綠幕溢色或輪框內黑塊 | 採用純綠幕生成＋Python OpenCV HSV 去背＋Despill 去溢色＋逐張原圖目視檢查（`read_file`）。 |
| 拆件關節旋轉時出現縫隙或穿插 | 採用共用的 `512×512` 規範座標系與 2-Bone IK 鎖定踏板／把手，關節處預留圓角重疊區。 |
| 視窗縮放導致角色跑進 HUD | 所有 Pilot 皆透過 Phase 1 `computeSafePlayArea`、`computeCharacterDisplayHeight`、`computeSafeLabelY` 計算尺寸與浮標位置。 |
| 誤傷 Retro Mode | `ChaseScene` 僅在 `sessionStyle === 'modern'` 且 `modernVisual !== null` 時實例化 `ModernCharacterActor`；Retro Mode 走原 `_buildRider()` / `_buildChaser()` 完全不動。 |
