# PHASE 0: 技術與美術架構完整盤點報告（Technical & Visual Audit）

> **盤點日期**：2026-11-27  
> **專案版本**：`cycling-chase-game@1.3.0`（commit `baf3223`, branch `main`）  
> **盤點性質**：READ-ONLY AUDIT（未修改任何既有程式碼、素材或依賴套件）

---

## 1. 專案結構與核心架構盤點

### 1.1 目錄與模組總覽

| 路徑 | 職責 | 備註 |
|---|---|---|
| `src/main/index.ts` | Electron 主程序、`BrowserWindow` 建立（`1280×760`，最小 `900×600`） | 支援 `VITE_DEV_SERVER_URL` 與打包 `dist/index.html` |
| `src/main/ble-manager.ts` | BLE FTMS (`@abandonware/noble`) 掃描、功率控制與即時數據回報 | 不可破壞 |
| `src/main/ipc-handlers.ts` / `preload.ts` | `contextBridge` 暴露 `window.bleBridge` IPC 通道 | 不可破壞 |
| `src/renderer/index.ts` | PixiJS v8 初始化、4 畫面路由、BLE 綁定、1Hz 訓練 tick、60fps `app.ticker`、快捷鍵與 `window.__gameNav` | 入口點 |
| `src/renderer/game/game-state.ts` | 6 組訓練計畫、距離平衡公式、追逐者 4 狀態機（`chasing`/`retreating`/`resting`/`returning`）、模擬功率、風格狀態 | 玩法核心 |
| `src/renderer/game/chase-scene.ts` | **1,857 行巨型單體場景**：地形剖面、12 套程式化背景、路面重繪、角色 Sprite、汗珠/環境粒子、震動、危險紅框、路線小地圖、CRT、HUD 掛載 | **最大重構目標** |
| `src/renderer/game/themes.ts` | 1,099 行：12 種追逐者幀裁切（硬編碼）、`displayHeight`、背景開關（21 個 boolean flag）與配色、行為倍率、`getTheme(id, style)` | 資料與貼圖座標混雜 |
| `src/renderer/game/visual-style.ts` | `modern` / `retro` 路徑解析、復古視差速度 `PARALLAX_SPEED`、12 主題復古 manifest、48×48 復古幀格與顯示高 | 復古模式規格中樞 |
| `src/renderer/game/asset-loader.ts` | `loadTextureWithFallback`、`tryLoadTexture`，設定 `scaleMode`（`linear` / `nearest`） | 缺少資源卸載與 Atlas 支援 |
| `src/renderer/game/retro-parallax.ts` | 復古模式 L0–L4 `TilingSprite` 與 L3 路肩 props 視差捲動引擎 | **現代模式完全未啟用視差** |
| `src/renderer/game/hud.ts` | 訓練儀表板（頂部條、功率環、時間軸、4 張數據卡、威脅條、追逐者浮標、休息橫幅、暫停/結算彈窗） | 與場景座標耦合 |
| `src/renderer/scenes/menu-scene.ts` | 主選單（星空 + 雙層靜態多邊形山 + 中央卡片） | 純程式化背景 |
| `src/renderer/scenes/style-select-scene.ts` | 現代／復古風格選擇（2 張卡片 + 幾何色塊預覽） | 預覽過於陽春 |
| `src/renderer/scenes/plan-scene.ts` | 訓練計畫選擇 + 12 主題純文字膠囊按鈕 + 右側計畫詳情 | 無角色縮圖/場景預覽 |
| `src/renderer/ui/theme.ts` / `components.ts` | 設計 token 與可重用元件（`createGlassPanel`, `createButton`, `CircularGauge`, `MetricCard`, `ProgressBar`, `SegmentTimeline`, `ThreatBar`, `createStatusPill`） | 皆為 `PIXI.Graphics` 繪製 |
| `public/assets` | Symlink → `../assets` | Vite 建置時將整個 `assets/`（含未用圖檔）直接複製進 `dist/assets/` |

### 1.2 PixiJS v8 初始化、圖層與主迴圈

- **初始化**（`src/renderer/index.ts:26-34`）：
  - `new PIXI.Application()` + `await app.init({ resizeTo: window, backgroundColor: 0x06060f, antialias: true, resolution: Math.min(window.devicePixelRatio || 1, 2), autoDensity: true })`。
  - 依賴 `pixi.js ^8.0.0`，支援 WebGL / WebGPU（未手動指定偏好，由 Pixi 自動選擇）。
- **場景生命週期**（`src/renderer/index.ts:104-148`）：
  - 切換畫面採 `app.stage.removeChildren()` 後 `scene.build()`（或 `await chaseScene.load()`）並 `addChild`。
  - **缺點**：`ChaseScene._clearLayers()` 只呼叫 `layer.removeChildren()`，**並未呼叫 `destroy({ children: true })`**，導致舊 `PIXI.Graphics` 幾何緩衝與 `PIXI.Text` 動態貼圖在每次 `resize()` 或重開局時殘留記憶體，且 `PIXI.Assets` 載入後的貼圖永遠留在快取中不釋放。
- **雙迴圈機制**：
  - **邏輯 Tick**：`setInterval(..., 1000)` 驅動 `GameState.tick()`（1 Hz）。
  - **渲染 Loop**：`app.ticker.add(...)` 驅動各 scene 的 `update(dt)`（通常 60 FPS）。
- **ChaseScene 圖層堆疊**（`src/renderer/game/chase-scene.ts:103-108, 174-177`）：
  1. `bgLayer`：天空、漸層霧、月亮、星星、遠山／遠景建築（復古模式時掛載整個 `RetroParallaxWorld.root`）
  2. `midLayer`：中景樹木／墓碑／騎樓／霧氣／螢火蟲／鬼火／落葉／粉塵
  3. `roadLayer`：路面多邊形（`roadBody`, `roadEdge`, `roadShade`, `roadGrass`）、車道虛線 `roadDashes`、路燈 `lampSprites`、施工三角錐
  4. `gameLayer`：玩家騎士（`riderSprite`, `riderNervSprite`）、追逐者（`chaserRunSprite`, `chaserAtkSprite`）— **相機震動僅震動此層**
  5. `fxLayer`：邊緣暗角 `vignette`、汗珠粒子 `sweatParticles`、危險紅光 `dangerOverlay`
  6. `hudLayer`：`GameHud`、路線剖面小地圖 `minimapRoot`、復古 `crtOverlay`

---

## 2. 美術程式碼盤點：程式繪製 vs PNG 素材

### 2.1 繪製來源分類

| 類別 | 現代模式目前實作 | 復古模式目前實作 | 可直接替換性 |
|---|---|---|---|
| **玩家騎士** | PNG（`assets/rider.png`, 1536×600） | PNG（`assets/retro/characters/rider.png`, 288×96） | 高（需同步更新 `MODERN_RIDER_*_FRAMES` 與 `displayH`） |
| **12 種追逐者** | PNG（`assets/*.png`, 1320×398/400） | PNG（`assets/retro/chasers/*.png`, 288×96） | 中高（幀座標硬編碼在 `themes.ts`，未讀 `chaser-frames.json`） |
| **天空 / 遠景 / 中景** | **100% 程式碼 `PIXI.Graphics` 靜態繪製**（12 套私有方法，完全無視差捲動） | PNG 多層視差（`RetroParallaxWorld` L0–L3） | **低（與 `chase-scene.ts` 高度耦合，必須抽離為獨立 Parallax Environment 模組）** |
| **路面與坡度** | **100% 程式碼 `PIXI.Graphics`**（每幀重算多邊形） | PNG 路面（L4）+ 程式碼 `PIXI.Graphics` 坡度覆蓋 | 中（坡度形狀可改用 `PIXI.Mesh` 或帶貼圖的 Ribbon/Tiling） |
| **路燈與路側物件** | 程式碼 `PIXI.Graphics`（同心圓模擬光暈） | PNG `roadsideProps` 輪換 | 中高（可改為 Sprite + Additive Glow Sprite） |
| **汗珠特效** | PNG（`assets/sweat.png` — **嚴重損壞：含假棋盤格且裁切尺寸錯誤**） | PNG（`assets/retro/fx/sweat.png` — **程式索引越界 Bug**） | 高（須修復切片邏輯與換素材） |
| **環境粒子** | 程式碼 `PIXI.Graphics`（螢火蟲、鬼火、UFO 光點、落葉、粉塵） | 復古 FX sheet 已生成但 `retro-parallax.ts` 尚未掛載 L6 | 中（建議改為統一 Particle Pool + 軟圓/貼圖粒子） |
| **UI / HUD / 彈窗** | 程式碼 `PIXI.Graphics` + `PIXI.Text` | 同上（調整圓角、不透明度、加 `8-BIT` 標籤 + CRT 掃描線） | 中（須解耦 `hud.ts` 對 `dogScreenX`/`dogDisplayH` 的依賴） |

### 2.2 發現的既有程式缺陷與效能浪費（Redundant Redraws & Bugs）

1. **每幀全量重繪路面**（`chase-scene.ts:1591`, `_redrawRoadSurface`）：
   - 即使在平路（坡度無變化）或暫停狀態（`1578` 行），每一幀都對 4 個 `PIXI.Graphics` 執行 `.clear()` + 多邊形三角化（24–36 頂點），造成不必要的 CPU/GPU 幾何上傳。
2. **每幀重繪危險紅框**（`chase-scene.ts:1773-1790`）：
   - `dangerAlpha > 0.01` 時每幀 `clear()` 並畫 24 個重疊矩形；安全時仍每幀呼叫 `clear()`。改為建一次貼圖/Graphics 並調整 `.alpha` 即可零重繪成本。
3. **每幀重繪路線小地圖紅點**（`chase-scene.ts:1525-1560`）：
   - `_updateTerrainMinimap` 每幀 `clear()` 並重繪 6 個同心圓與直線，且每幀重新賦值 `minimapLabel.text` 與 `minimapGrade.text`（觸發 Text 檢查）。
4. **每幀重繪 HUD 多數元件**（`hud.ts:380-478`, `components.ts`）：
   - `CircularGauge.setValue`、`MetricCard.setValue`、`SegmentTimeline.update`、`ThreatBar.setDistance` **皆無 dirty-check**，即使數值（1Hz 更新）完全沒變，每 16.6ms 仍重複 `clear()` 與重畫 Graphics、重設 `Text.text`！
5. **汗珠特效兩大實作 Bug**（`chase-scene.ts:74, 1397-1408, 1810-1818`）：
   - **現代模式**：`assets/sweat.png` 實際尺寸為 `2816×1536`（8 欄 × 4 列 → 每格 `352×384`），且無透明通道（含假灰白棋盤格）；但程式硬寫 `SWEAT_W=176, SWEAT_H=192`，切出 1/4 格的棋盤格方塊。
   - **復古模式**：`assets/retro/fx/sweat.png` 為 `64×16`，觸發 `width < SWEAT_W * 2` 分支使 `sweatTextures` 長度為 `1`；但 `_updateSweat` 仍以 `SWEAT_COLS = 8` 計算 `frame`（0–7），導致生命週期 >12.5% 後取到 `undefined` 貼圖。
   - 粒子銷毀只呼叫 `removeChild(p.sprite)` 而未 `destroy()` 或回收至 Object Pool。
6. **背景與路面座標脫節造成的「黑帶斷層」**（`chase-scene.ts:450, 367-375`）：
   - 所有現代背景（山、樹、墓碑、騎樓、護欄）皆畫在 `gY = H * 0.60`，但路面實際頂緣在 `_baseGroundY() - elev * 96`（平路時約 `H * 0.80 - 27` ≈ `H * 0.76`），導致畫面中下段 `H * 0.60 ~ H * 0.76` 出現一條**純黑空洞帶**，且路燈（高僅 72px）與護欄比例嚴重失調。
7. **月亮與頂部 HUD 重疊**（`chase-scene.ts:499-500`）：
   - `moonGfx.y = H * 0.10`（1280×760 時約 `y = 76`），正好落在頂部 HUD 玻璃條（`y = 10..106`）之內。
8. **大型追逐者頂部撞穿 HUD、距離浮標跑出頂端**（`hud.ts:428-434`）：
   - `dumptruck` (`displayHeight: 520`)、`firetruck` (`440`)、`ambulance` (`400`)、`godzilla` (`400`) 在 760px 視窗高度下高度過大，直接蓋住 `SegmentTimeline` 與頂部 HUD，浮標 `42M` 被推到 `y ≈ 15` 甚至負數。
9. **相機震動僅震動 `gameLayer`**（`chase-scene.ts:1767-1768`）：
   - 震動時角色與路面、背景分離漂浮，破壞地面接觸感。

---

## 3. 遊戲邏輯與美術的耦合盤點與解耦方案

### 3.1 既有耦合點清單

| 耦合點 | 所在檔案與行號 | 問題描述 | 升級美術時的風險 |
|---|---|---|---|
| **視覺驅動狀態機回調** | `chase-scene.ts:1666-1669` → `game-state.ts:324-328` | `chaserScreenX >= target` 時由畫面位置反呼 `state.onReturnComplete()` 將 `dogState` 從 `returning` 切回 `chasing`。 | 若改動畫面寬度、相機縮放、或追逐者寬度/座標映射，會直接改變 `returning` 持續時間與距離壓迫節奏。 |
| **地形剖面藏在視覺場景** | `chase-scene.ts:42-52, 377-438` | `TERRAIN_PROFILE` 與 `_getTerrainHeight/_getTerrainGrade` 寫死在 `ChaseScene` 內。 | 視覺層與路線資料綁死；若未來不同主題或不同計畫要有不同路線，無法從邏輯層統一提供。 |
| **角色間距以像素硬寫** | `chase-scene.ts:1639-1645` | `nearX = riderX - 95`、`farX = -40` 直接以固定像素計算，不考慮不同追逐者寬度（`shiba` 寬 200px vs `dumptruck` 寬 600px）與螢幕寬度。 | 重製高解析度角色或寬車體時，在 `distance = 0m` 會嚴重重疊玩家騎士，或 `80m` 時仍露半截車頭。 |
| **HUD 直接讀取角色像素高度** | `chase-scene.ts:1618` → `hud.ts:380, 428-434` | `hud.update(dt, chaserScreenX, riderGround, chaserH)` 直接拿視覺高度算浮標 Y，並以 `dogScreenX > -140` 判斷可見性。 | 角色尺寸調整或加入相機動態縮放後，HUD 浮標會錯位或被頂部欄裁切。 |
| **幀座標與主題邏輯混在 `themes.ts`** | `themes.ts:135-336` | 12 隻角色的 `FrameRect[]` 與玩法/文案/背景配色寫在同一個 1,099 行檔案。 | 升級為高解析度 Sprite Sheet 或 Texture Atlas 時必須反覆修改核心主題設定檔。 |
| **Resize 重建整個場景** | `chase-scene.ts:1851-1853` | `resize()` 直接呼叫 `await this.load()`，重置粒子、路燈與 `chaserScreenX`。 | 若新視覺層有較多貼圖/特效初始化，縮放視窗會閃爍與卡頓。 |
| **URL 參數與全局除錯介面** | `index.ts:45-49, 231-253` | `?theme=&style=&screen=` 與 `window.__gameNav` 為既有契約。 | 必須 100% 保留介面簽名，不可破壞外部自動化與測試流程。 |

### 3.2 建議架構：Visual Layer 與 Game Logic Layer 分離

```
┌──────────────────────────────────────────────────────────┐
│                 GAME LOGIC LAYER (Pure TS)               │
│  GameState (訓練計畫 / 功率 / 距離 / 4狀態機 / BLE)       │
│  TerrainModel (從 ChaseScene 抽離：高度 / 坡度 / 進度)    │
│  ThemeCatalog (純邏輯資料：id / 名稱 / 文案 / 行為倍率)   │
└────────────────────────────┬─────────────────────────────┘
                             │ Read-Only Snapshot + Events
                             ▼
┌──────────────────────────────────────────────────────────┐
│                VISUAL PRESENTATION LAYER                 │
│  CameraController (動態縮放 / 震動 / 危險推鏡 / 安全區)   │
│  VisualStyleRouter                                       │
│   ├── RetroRenderer (原樣保留：RetroParallax + 48px 像素) │
│   └── ModernCinematicRenderer (全新分層架構)              │
│        ├── ParallaxEnvironment (L0-L3 + L6 前景視差)     │
│        ├── RoadRibbonRenderer (平滑地形 + 路面材質 + 光影)│
│        ├── CharacterActor (Rider / Chaser 統一基底類別)   │
│        │    ├── SpriteAtlasLoader (JSON Atlas / Sheet)   │
│        │    ├── ContactShadow + GroundAnchor             │
│        │    └── ProceduralSecondaryMotion (顛簸/輪轉/傾斜)│
│        ├── LightingAndVfxManager (粒子池 / 光暈 / Filter) │
│        └── HudController (Dirty-checked, 獨立螢幕座標)    │
└──────────────────────────────────────────────────────────┘
```

關鍵解耦原則：
1. **復古模式零侵入隔離**：`RetroParallaxWorld`、`assets/retro/**`、`RETRO_*` 保持原封不動；所有現代模式升級放在獨立的 `src/renderer/visual/modern/` 目錄下。
2. **Anchor & Bounds 規格化**：每個角色定義標準 `visualBounds`（腳底/輪底中心為 `(0.5, 1.0)`、車頭/鼻尖偏移 `frontOffset`、頭頂標記偏移 `labelAnchorY`），追逐距離 `0m` 對齊「追逐者前緣 → 騎士後輪」，徹底解決大車撞進騎士身體的問題。
3. **`returning` 狀態解耦**：由 `ChaseScene` 維持與既有相容的 `onReturnComplete()` 觸發點，但距離計算改以正規化螢幕比例（`0..1`）而非硬寫像素。

---

## 4. 整體場景與 UI 美術盤點

> **驗證來源說明**：  
> - 主選單、訓練選單、12 種追逐者現代模式：已透過專案內 `docs/screenshots/01~15` 實機截圖與原始碼雙重驗證。  
> - 視覺風格選擇頁、復古模式實機畫面、危險狀態／暫停／結算彈窗實機畫面：**未驗證**（本機啟動 Vite dev server 後，瀏覽器權限提示逾時 60 秒未獲授權；已改由完整閱讀程式碼與素材檔進行靜態稽核）。

| 畫面 | 空間深度 | 比例協調 | 色彩與光影 | 視覺層次與構圖 | UI 可讀性 | 主要問題 |
|---|---|---|---|---|---|---|
| **主選單** (`menu-scene.ts`) | 2/10 | 5/10 | 5/10 | 3/10 | 8/10 | 背景僅為深色靜態多邊形山＋星點，無任何角色或追逐氛圍；整體像工具軟體登入框而非商業遊戲主視覺。 |
| **風格選擇** (`style-select-scene.ts`) | 2/10 | 6/10 | 5/10 | 4/10 | 8/10 | 卡片預覽僅為 2 顆圓球（現代）與幾何方塊（復古），未展示真實遊戲畫面縮圖。*(實機未驗證)* |
| **訓練計畫與追逐者選擇** (`plan-scene.ts`) | 2/10 | 5/10 | 5/10 | 4/10 | 7/10 | 12 種追逐者僅為 108×34px 純文字膠囊（10px 字體），毫無角色頭像、剪影或場景預覽；右側詳情為純文字列表，缺少功率區間視覺化圖表。 |
| **遊戲進行畫面（現代）** (`chase-scene.ts`) | 2/10 | 3/10 | 4/10 | 3/10 | 7/10 | ① 無視差捲動（背景完全靜止）；② 地平線與路面間有黑色斷層帶；③ 路燈高 72px 比單車輪還矮；④ 無地面陰影、角色浮貼；⑤ 大車（砂石車/救護車/消防車）頂部撞穿 HUD；⑥ 月亮被 HUD 蓋住。 |
| **遊戲 HUD** (`hud.ts`) | N/A | 7/10 | 7/10 | 6/10 | 8/10 | 資訊完整且夜間對比清晰，是全專案目前最接近商業水準的部分；但頂部條佔高 118px 過厚壓縮遊戲視野，且缺乏動態回饋（功率達標脈衝、危險心跳感、路線小地圖與背景融合度低）。 |
| **暫停 / 結算畫面** (`hud.ts`) | N/A | 6/10 | 6/10 | 5/10 | 8/10 | 僅為暗色遮罩＋居中純文字面板，結算頁無功率曲線圖、評級勳章或角色互動表現。*(實機未驗證)* |
| **復古模式** (`retro-parallax.ts`) | 7/10 | 7/10 | 7/10 | 7/10 | 7/10 | 架構上反而比現代模式完整（具 L0–L4 多層視差與 161 張像素素材），但尚未掛載 L6 FX 動畫層且汗珠有索引 Bug。*(實機未驗證)* |

---

## 5. 平台與效能架構評估

### 5.1 現行效能瓶頸診斷

- **高解析度與 DPI**：`resolution: Math.min(window.devicePixelRatio || 1, 2)` 限制最大 2×，在 4K 螢幕（1920×1080 CSS × 2 DPR = 3840×2160）下若疊加全螢幕 Post-processing Filter，片元著色器（Fragment Shader）填滿率（Fill-rate）會成為主要瓶頸。
- **Draw Calls 與 Batching**：
  - 目前每個 `PIXI.Graphics`（星星 55 個、螢火蟲 28 個、路燈 8 個、每個 HUD 卡片多層 Graphics）各自獨立繪製；**光是 55 顆星星就建立 55 個獨立 `PIXI.Graphics` 節點**（`chase-scene.ts:505-514`），完全沒有合批！
  - 升級後若改用 **Texture Atlas（Sprite Sheet 合圖）+ `ParticleContainer`**，Draw Calls 可從目前的 ~80–120 降至 ~15–25。
- **記憶體與 Texture Cache**：
  - 目前 `assets/sweat.png` 單張解壓縮至 GPU RGBA8888 佔用 `2816 × 1536 × 4 = 17.3 MB VRAM`（只為了畫 32px 汗珠！）。
  - 切換主題後舊主題貼圖不會從 `PIXI.Assets` 卸載，連續體驗 12 主題若每主題用 4K 多層背景，VRAM 將累積破 1 GB。必須在切換主題時實作**主題級 Texture Unload（`PIXI.Assets.unload`）**。
  - `public/assets` symlink 導致 `assets/backgrounds/`（26.5 MB）與 `assets/_sprite-preview/`（4.1 MB）共 **30.6 MB 未使用檔案**被直接打包進 `dist/` 與 Electron 安裝包！

### 5.2 建議畫質配置（Phase 1/6 設計參考，本階段不實作）

| 項目 | Cinematic Ultra（高階 PC / Mac） | Performance（中低階 / 內顯 / Pi 5） |
|---|---|---|
| **內部解析度倍率** | `Math.min(devicePixelRatio, 2)`（支援 4K） | 鎖定 `1.0`（最高 1080p） |
| **背景貼圖解析度** | 2K–4K（2560px 寬無縫條帶，WebP/PNG） | 1280px 寬降採樣變體 |
| **視差層數** | 完整 6 層（L0 天空、L1 遠景、L2 中景、L3 路側 Props、L4 路面+反射、L6 前景遮擋） | 4 層（L0、L2、L4、精簡 L3，關閉前景遮擋） |
| **動態光影與後處理** | Bloom / Glow、ColorMatrix 氣氛調色、動態車燈/路燈光錐（Additive）、路面濕反光、動態景深漸層 | 預烘焙光暈 Sprite（Additive）、關閉全螢幕 Filter、簡化路面反光 |
| **粒子上限** | 120–200 粒子（`ParticleContainer`） | 30–50 粒子 |
| **角色貼圖** | 單格 512×512（2× Retina 銳利） | 單格 256×256 或共用 Atlas Mipmap |
| **目標幀率** | 60 / 120 FPS | 穩定 60 FPS |

### 5.3 Raspberry Pi 5 相容性建議

1. **GPU 特性**：Pi 5 搭載 VideoCore VII（OpenGL ES 3.1 / Vulkan 1.2，共享系統記憶體），**片元著色器填滿率與全螢幕 Blur Filter 是最大殺手**，但標準 2D Sprite 繪製與 `TilingSprite` 效能極佳。
2. **具體策略**：
   - 偵測 ARM Linux / 低 VRAM 或提供手動畫質選單，預設套用 `Performance` 配置。
   - **避免每幀 `PIXI.BlurFilter`**：所有光暈（路燈、車燈、霓虹、鬼火）改用預先繪製的軟邊 Radial Gradient Texture + `blendMode = 'add'`，在 Pi 5 上幾乎零開銷。
   - 單張 Texture Atlas 上限控制在 **2048×2048**（部分嵌入式驅動 4096 效能較差或超限）。
   - 嚴格實作場景切換時的 `PIXI.Assets.unload()` 與 `Container.destroy({ children: true })`，確保常駐 VRAM < 256 MB。
   - 維持 `modern` / `retro` 兩套渲染管線完全獨立，Pi 5 即使在 `retro` 模式下也能以 < 10% GPU 負載跑滿 60 FPS。
