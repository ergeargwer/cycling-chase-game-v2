# PHASE 4 — World & Gameplay Visual Polish 技術就緒報告（Technical Readiness）

> **盤點日期**：2026-12-07  
> **專案基準**：`cycling-chase-game@1.3.0`（branch `main`, HEAD `adb6e68` `Phase 3J - Grandma`，工作區乾淨無未提交修改）  
> **盤點性質**：**Stage 0 READ-ONLY AUDIT**（未修改任何既有程式碼、素材或依賴套件）  
> **前置成果**：Phase 0–3 已完成 Art Bible、Visual Design System、Modern/Retro 邊界、玩家騎士 `CyclistRig`（`f024979`）以及全體 **12 / 12 隻追逐者**（`shiba`, `dumptruck`, `firetruck`, `ambulance`, `bear`, `alien`, `godzilla`, `jiangshi`, `foodpanda`, `bikini`, `redlady`, `grandma`）之 Modern Mode 升級與獨立 Git Checkpoint。

---

## 1. 現有背景系統

- **實作位置**：`src/renderer/game/chase-scene.ts`（第 516–1240 行，共 ~725 行私有方法嵌入在 2,157 行的單體 `ChaseScene` 內）。
- **現況**：Modern Mode 的 12 套主題背景目前為 **100% 靜態程式繪製（`PIXI.Graphics`）**，掛載於 `bgLayer` 與 `midLayer`，除 `roadDashes` 與 `lampSprites` 外**完全沒有橫向視差捲動**。
- **架構預留**：Phase 1 已於 `src/renderer/game/visual/environments/` 建立 `environment-types.ts`、`environment-config.ts`（`MODERN_ENVIRONMENTS`），並於 `modern-renderer-boundary.ts` 定義 `ModernVisualModule` 介面（`update(dt, roadDeltaPx)` / `resize(area)` / `destroy()`）與 `ModernVisualSession.registerModule()`，但尚未實作 `ModernParallaxWorld` 渲染類別。

---

## 2. 12 套主題背景的素材與渲染方式

### 2.1 `assets/backgrounds/` 盤點結果
- 專案內存在 11 套（缺 `shiba`）靜態單張背景圖，每套同時有 `.jpg`（`1280×720`, ~210–380 KB）與 `.png`（`1920×1080`, ~1.5–2.5 MB），合計約 **26.5 MB**。
- **實際引用狀況**：**`chase-scene.ts` 完全未載入任何 `assets/backgrounds/*` 圖檔**；僅在 `environment-config.ts` 作為 `artReferencePath` 參考欄位。
- **素材性質檢視**（抽查 `assets/backgrounds/foodpanda.jpg`）：屬於單點／3/4 斜角透視之靜態概念圖，**非無縫橫向 2D 捲動分層貼圖**，僅適合做為台灣在地色調、建築語彙與燈光氣氛參考（Style Reference），不可直接拿來放大縮小假裝視差。

### 2.2 12 主題現行渲染與在地特色對照

| 主題 ID | 色溫群組 | 現行 Modern 渲染方法 (`chase-scene.ts`) | `assets/backgrounds/` 參考圖 | 台灣在地夜景特色 |
|---|---|---|---|---|
| `shiba` | 冷夜青藍 | `_buildMoon` + `_buildStars` + `_buildMountains` | 無 | 深夜山海公路、遠山月夜 |
| `bear` | 陰森幽綠 | `_buildForest` + `_buildFog` + `_initFireflies` + `_initLeaves` | 有 | 墨綠針葉霧林、螢火蟲與落葉 |
| `godzilla` | 都市霓虹 | `_buildCity` + `_buildNeonAccents` | 有 | 靛紫都會摩天樓與霓虹天際線 |
| `redlady` | 陰森幽綠 | `_buildCemetery` + `_buildFog` + `_initWillOWisps` | 有 | 濕冷青灰台灣墓園、鬼火與石燈 |
| `jiangshi` | 陰森幽綠 | `_buildRuins` + `_buildFog` + `_initWillOWisps` | 有 | 廢棄台灣三合院聚落與陰冷月夜 |
| `alien` | 冷夜青藍 | `_buildFarmland` + `_buildFog` + `_initUfoLights` | 有 | 深夜台灣稻田、電線桿與幽浮光點 |
| `dumptruck` | 暖橘高熱 | `_buildMountainWorks` + `_initDust` + `_buildHazardBeacons` | 有 | 山路工地岩壁、警示閃燈與揚塵 |
| `foodpanda` | 都市霓虹 | `_buildUrbanStreet` + `_buildNeonAccents` | 有 | 台灣騎樓夜市、霓虹招牌與濕亮街面 |
| `grandma` | 暖橘高熱 | `_buildTraditionalAlley` | 有 | 懷舊紅磚老街巷弄、暖黃鎢絲燈 |
| `ambulance` | 都市霓虹 | `_buildHospital` | 有 | 急診醫院幹道、冷白建築與紅藍警示光 |
| `firetruck` | 暖橘高熱 | `_buildFireScene` + `_initDust` | 有 | 濃煙火場夜間街道、橘紅火光與餘燼 |
| `bikini` | 冷夜青藍 | `_buildWaterfront` | 有 | 月光海濱河岸公路、海面反光與暖金路燈 |

---

## 3. 視差系統現況

- **Retro Mode**（`src/renderer/game/retro-parallax.ts`, 327 行）：已具備完整的 L0–L4 `TilingSprite` + L3 路肩 props 捲動系統，嚴格隔離不動。
- **Modern Mode**：**完全尚未實作多層視差引擎**。`visual-config.ts` 與 `environment-config.ts` 已預先定義 Art Bible 六層規格（`L0: 0.05×`, `L1: 0.18×`, `L2: 0.45×`, `L3: 0.88×`, `L4: 1.00×`, `L6: 1.25×`），但所有 `assetPath` 皆為 `null`，尚未對應至實際 PixiJS 捲動圖層。

---

## 4. 道路與地平線渲染問題

1. **地平線黑色斷層帶（Phase 0 核心缺陷未修）**：
   - `chase-scene.ts:520` 將所有現代背景（天空、遠山、樹海、騎樓、墓碑）之基準底線鎖死在 `gY = H * 0.60`。
   - 實際路面頂緣由 `_baseGroundY() - elev * TERRAIN_MAX_ELEV_PX` 決定（平路約 `H * 0.76`），造成畫面中下段 **`H * 0.60 ~ H * 0.76` 存在一條約 120px 高的純黑空洞斷層帶**，角色與場景嚴重割裂。
2. **月亮被頂部 HUD 遮擋**：
   - `chase-scene.ts:570` 將 `moonGfx.y = H * 0.10`（`1280×760` 下 `y = 76`），正好落在頂部 HUD 玻璃條（`y = 10..106`）後方。
3. **每幀全量重繪路面多邊形**：
   - `chase-scene.ts:1264-1315` 的 `_redrawRoadSurface()` 每幀對 4 個 `PIXI.Graphics`（`roadBody`, `roadEdge`, `roadShade`, `roadGrass`）執行 `.clear()` 與三角化，即使在平路或暫停時也重複重建；且純色多邊形缺乏瀝青／泥土／濕地反光紋理。

---

## 5. 路燈及環境物件比例問題

- **路燈嚴重過矮（比例失真）**：
  - `chase-scene.ts:1320-1356` 的 `_buildLamps()` 繪製之一般路燈高度僅 **`72 px`**（城市 `88 px`、墓園石燈 `52 px`），遠低於現代模式玩家騎士高度（`275 px @ 760p`）與重型車輛（`355–375 px`），導致路燈甚至比單車車輪還矮！
  - Art Bible §8 規範 L3 高大路燈應達 **`280–340 px @ 760p`**（略高於騎士頭頂），並自高處向下投射柔和光錐與路面光斑。
- **光暈繪製效率低**：
  - 每支路燈以迴圈畫 ~11 個同心圓 `PIXI.Graphics` 模擬光暈，建議改為共用預烘焙軟邊輻射光暈貼圖（`blendMode = 'add'`）。

---

## 6. 現有 Lighting System

- **已建立模組**：`src/renderer/game/visual/visual-lighting.ts`（`createThemeLightingProfile`, `resolveRiderRimLight`, `getThemeLightingProfile`）。
- **已整合部分**：`CyclistRig`、`VehicleRig`、`CreatureSpriteActor` 均已實作 `applyLighting(lighting)` 承接主題 Rim Light、雙層接觸陰影與部分載具頭燈（`VehicleRig.enableHeadlight`）。
- **尚未整合部分**：
  - 缺乏場景級 **Dynamic Lighting Layer**（路燈下照光錐、遠近景空氣透視霧氣、路面濕反光、騎士前燈光錐與危險狀態尾燈閃紅）。
  - 缺乏依「速度／衝刺狀態（`powerRatio >= 1.15`）」與「危險距離狀態（`isDanger`）」驅動的場景光影連動與色調微調。

---

## 7. 現有 Particle / Effects System（含 `sweat.png` 盤點）

- **既有零散實作**：
  - `chase-scene.ts` 內建 55 個獨立 `PIXI.Graphics` 星星、28 個螢火蟲、落葉、粉塵與鬼火，完全未合批（大量 Draw Calls）。
  - `dangerOverlay` 每幀執行 `.clear()` 並重繪 24 個重疊矩形（`chase-scene.ts:2069-2086`）。
  - 缺乏統一的 **Modern VFX / Particle Pool Manager**（`VehicleRig` 已有 24 槽 `PIXI.ParticleContainer` 範本可推廣至全場景）。
- **`assets/sweat.png` 狀態確認（仍在使用且有 Bug）**：
  - **引用確認**：`visual-style.ts:60-64`、`chase-scene.ts:286, 301-303, 1631-1645, 2089-2139` **仍在主動載入與使用**。
  - **現存問題**：
    1. 檔案高達 **`6,202.5 KB`（`2816×1536` RGBA）**，解壓縮佔 GPU **17.3 MB VRAM**，且畫面內含假灰白棋盤格。
    2. `chase-scene.ts` 硬編碼切片 `SWEAT_W=176, SWEAT_H=192`，與實際單格 `352×384` 錯位。
    3. 每次 `_spawnSweat()` 都 `new PIXI.Sprite()` 並在結束時僅 `removeChild` 未 `destroy()` 或回收（記憶體洩漏）。
    4. Retro Mode 的 `assets/retro/fx/sweat.png`（`64×16`）因 `sweatTextures.length === 1` 但 `_updateSweat` 仍取 `0..7` 索引，存在 `undefined` 貼圖 Bug（修補時須在不改動 Retro 素材與外觀的前提下僅做安全索引保護 `frame % this.sweatTextures.length`）。

---

## 8. HUD 與各 UI 畫面的現況

| 畫面 / 元件 | 檔案位置 | 行數 | 現況與主要待改善項 |
|---|---|---|---|
| **Game HUD** | `src/renderer/game/hud.ts` + `src/renderer/ui/components.ts` | 493 + 514 | 資訊完整，但頂部玻璃條厚 `96px`（總佔 `106px`）偏重；`CircularGauge` / `MetricCard` / `SegmentTimeline` / `ThreatBar` **無 dirty-check 每幀重繪**；缺少速度 (km/h) 明確顯示與衝刺／危險動態節奏回饋；小地圖風格與背景融合度低。 |
| **Main Menu** | `src/renderer/scenes/menu-scene.ts` | 206 | 純靜態多邊形山＋星點＋中央卡片，缺少現代夜騎氛圍視覺與商用品質質感。 |
| **Style Select** | `src/renderer/scenes/style-select-scene.ts` | 225 | 現代／復古預覽區僅為幾何圓球與方塊，缺少真實風格縮圖對比與畫質設定入口。 |
| **Plan & Chaser Select** | `src/renderer/scenes/plan-scene.ts` | 344 | 12 隻追逐者為 `108×34px` 純文字小膠囊（10px 字體），無角色縮圖與主題色識別；右側訓練計畫缺視覺化功率區間長條圖。 |
| **Pause / Results Overlay** | `src/renderer/game/hud.ts` | 內嵌 | 暗色遮罩＋基本文字框；結算頁缺視覺化評級／功率摘要與清晰按鈕層級。 |
| **Settings / Audio / Quality** | 尚無獨立面板 | — | 尚未提供 UI 切換 4 級畫質（`ULTRA`–`PERFORMANCE`）與音效音量／靜音控制（目前僅能透過程式預設或 URL 參數）。 |
| **BLE Status** | `menu-scene.ts` / `hud.ts` | — | 已透過 `createStatusPill` 顯示連線狀態；改版時須完整保留 `window.bleBridge` 流程與狀態回饋。 |

---

## 9. Camera System

- **現況**：**無獨立 `CameraController`**。
- `chase-scene.ts:2052-2067` 僅有單一 `shakeAmount`，且**只震動 `this.gameLayer.x / y`**，導致震動時角色與路面、路燈、背景分離漂浮。
- 缺少：
  - 世界容器統一微震（道路＋角色＋近景連動，HUD 保持穩定）。
  - 危險接近（`isDanger`）平滑微推鏡（`zoom → 1.03–1.05`）與衝刺（`powerRatio >= 1.15`）微拉遠／速度感前移（`zoom → 0.97`）。
  - 遊戲開始入場滑入、暫停／恢復柔順過渡與結算鏡頭演出。

---

## 10. Audio System

- **現況**：**全專案目前完全無音效系統**（經全域搜尋 `src/`，無任何 `AudioContext`、`HTMLAudioElement` 或音檔資產）。
- **Phase 4 策略**：
  - 新增獨立輕量模組 `src/renderer/game/audio/audio-manager.ts`，採用**單一共享 `AudioContext`**（避免切畫面或重開局重複建立），並處理瀏覽器自動播放政策（首次點擊／鍵盤互動自動 `resume()`）。
  - 提供 Master / SFX / Ambience 音量與靜音設定（持久化至 `localStorage`）。
  - 對於尚未具備錄音素材的音效，提供乾淨低侵入的 Web Audio 合成事件提示（如危險心跳脈衝、衝刺風切、倒數／開始／完成提示音），並於文件中產出正式錄音音效需求清單（不以雜亂隨機噪音冒充商業配樂）。

---

## 11. 四級畫質的效能差異

`src/renderer/game/visual/visual-performance.ts` 已完整定義 4 級預設（`QUALITY_PRESETS`），Phase 4 所有新背景、光影與粒子系統皆須嚴格讀取此設定：

| 畫質層級 | Max DPR | Max Tex W | 前景遮擋 L6 | 環境粒子上限 | VFX 粒子上限 | Blur / Shader | 光暈模式 | 動態陰影 | 角色解析度 |
|---|---|---|---|---|---|---|---|---|---|
| **`ULTRA`** | `2.0` | `4096` | 開 | `160` | `120` | 開 / 開 | `high` | 開 | **完整不降** |
| **`HIGH`** | `2.0` | `2560` | 開 | `100` | `80` | 關 / 關 | `medium` | 開 | **完整不降** |
| **`BALANCED`** | `1.5` | `2048` | 關 | `60` | `50` | 關 / 關 | `baked_only` | 開 | **完整不降** |
| **`PERFORMANCE`** | `1.0` | `1280` | 關 | `30` | `24` | 關 / 關 | `baked_only` | 關 | **完整不降** |

- **實機效能數據**：目前 **`NOT VERIFIED`**（待本機瀏覽器／Electron 實測 FPS、Frame Time、VRAM 與載入時間）。

---

## 12. Modern / Retro 隔離現況

- **架構隔離**：`createModernVisualSession(style, ...)` 於 `style === 'retro'` 時恆回傳 `null`；`ChaseScene` 在復古模式僅執行 `RetroParallaxWorld` 與既有 48px 像素角色。
- **Phase 4 隔離規範**：
  - 新增之 `ModernParallaxWorld`、`ModernLightingSystem`、`ModernParticleManager`、`CameraController` 僅於 `this.sessionStyle === 'modern' && this.modernVisual` 時掛載與更新。
  - HUD 改版於 `hud.ts` 以 `this.visualStyle === 'modern'` 分流，Retro Mode 完整維持既有 8-BIT 硬邊高對比 HUD 與 CRT 掃描線。
  - 絕不修改 `assets/retro/**`、`visual-style.ts` 或 `retro-parallax.ts`。

---

## 13. Phase 0 尚未解決的問題追蹤

| Phase 0 問題 | 目前狀態 | Phase 4 對應解決 Stage |
|---|---|---|
| 背景 `gY = H * 0.60` 與路面間黑色斷層帶 | **尚未解決** | **Stage 1 (4A Environment Pilot)** |
| 路燈高度僅 52–88px 比例失真 | **尚未解決** | **Stage 1 (4A Environment Pilot)** |
| Modern Mode 背景完全靜止無視差 | **尚未解決** | **Stage 1 & 6 (4A)** |
| 月亮落在頂部 HUD 下方被遮擋 | **尚未解決** | **Stage 1 (4A)** |
| `assets/sweat.png` 6.2MB 假棋盤格＋切片錯位＋洩漏 | **尚未解決** | **Stage 2 (4B Lighting & VFX)** |
| 55 顆星星與環境粒子未合批、危險紅框每幀重繪 | **尚未解決** | **Stage 2 (4B Lighting & VFX)** |
| HUD 元件無 dirty-check 每幀重繪、頂欄偏厚 | **尚未解決** | **Stage 3 (4C HUD Redesign)** |
| 主選單／風格選擇／追逐者選單缺乏視覺縮圖與氛圍 | **尚未解決** | **Stage 3 & 6 (4C UI)** |
| 震動只震 `gameLayer` 造成角色與地面分離 | **尚未解決** | **Stage 4 (4D Camera)** |
| `_clearLayers()` 未 `destroy({ children: true })` 殘留記憶體 | **尚未解決** | **Stage 1 / 2 / 4 同步清理** |
| 角色比例／大車撞穿 HUD／浮標越界 | **已於 Phase 1–3 解決** | 持續回歸驗證 |

---

## 14. Phase 4 建議實作順序與 Background Pilot 建議

### 14.1 Stage 執行計畫（每 Stage 完成即交付驗收，不自動 Commit）

1. **Stage 1 — 4A Environment Pilot（Checkpoint：`Phase 4A — Environment Pilot`）**
   - 建立獨立模組 `src/renderer/game/visual/environments/modern-parallax-world.ts`（實作 `ModernVisualModule`），支援完整 **6 層電影視差（L0 天空＋安全區月亮 / L1 遠景 / L2 中景 / L3 等比例 280–340px 高大路燈與路側物件 / L4 無縫銜接坡道路面材質 / L6 前景掠過剪影）**。
   - 徹底消除 `H * 0.60 ~ H * 0.76` 黑色斷層帶，並對 `roadBody` 加入 dirty-check 避免平路每幀重繪。
   - 以 **1 套 Pilot 主題** 完成無縫橫向分層視覺與動畫驗證，確認建築、路燈比例、角色對比度與 4 級畫質切換皆達標。
2. **Stage 2 — 4B Lighting & Effects（Checkpoint：`Phase 4B — Lighting & Effects`）**
   - 建立 `ModernParticleManager`（固定容量 `PIXI.ParticleContainer` 回收池，支援 4 級畫質縮放）與 `ModernLightingLayer`（路燈光錐、路面反光、騎士頭尾燈、速度線、零重繪危險呼吸光暈）。
   - 修復 Modern `sweat.png`（替換為乾淨輕量 RGBA 透明水滴 4 幀精靈圖、修正切片並接入粒子池；同步保護 Retro 汗珠索引不越界）。
3. **Stage 3 — 4C HUD & UI Redesign（Checkpoint：`Phase 4C — HUD Redesign`）**
   - 先升級 Modern **Game HUD**（Tactical Night-Sport Glassmorphism：纖薄頂部浮動膠囊 `~76–84px`、加入速度顯示、所有元件加入 dirty-check、900×600 / 1280×760 / 1920×1080 響應式驗證，Retro HUD 原樣保留）。
   - 接著升級 Main Menu、Style Select、Plan & Chaser Select（載入真實 Modern 角色縮圖與主題色卡）、Pause / Results 彈窗與畫質／音量設定控制。
4. **Stage 4 — 4D Camera & Gameplay Presentation（Checkpoint：`Phase 4D — Camera & Presentation`）**
   - 建立 `CameraController`（統一驅動世界容器微震不再與路面分離、危險微推鏡、衝刺微拉遠與速度動感、開場／暫停／結算平滑轉場），嚴格只讀既有 `GameState`。
5. **Stage 5 — 4E Audio-Visual Synchronization（Checkpoint：`Phase 4E — Audio-Visual Sync`）**
   - 建立單一 `AudioContext` 之 `AudioManager`、事件音畫同步（Start / Sprint / Danger / Attack / Pause / Finish）、音量與靜音控制、以及正式音效素材需求清單。
6. **Stage 6 — 4F All 12 Environments & Final Integration（Checkpoint：`Phase 4F — Final Integration`）**
   - 將經 Pilot 驗證之 6 層電影視差系統擴展至其餘 11 套台灣在地夜景主題（每套保留專屬地貌、建築、天候與燈光特色）。
   - 執行全套 12 主題、4 級畫質、3 解析度、Modern/Retro 隔離、BLE/訓練狀態回歸測試，並產出 `docs/visual-overhaul/PHASE-4-IMPLEMENTATION-REPORT.md`。

### 14.2 第一套 Background Pilot 推薦

- **首選推薦：`foodpanda`（台灣騎樓夜市暖夜）**
  - **推薦理由**：
    1. **最高架構壓力測試價值**：同時涵蓋 L0 夜空、L1 都市遠景天際線、L2 台灣騎樓與發光招牌中景、L3 高大路燈與電線桿近景、L4 濕亮反光柏油路面、L6 前景散景與霓虹光點，一次驗證 6 層視差＋夜間光影＋角色高對比辨識度。
    2. **專案已有風格參考**：可對照 `assets/backgrounds/foodpanda.jpg` 忠實還原台灣騎樓夜市氛圍，同時改造成純 2D 側面無縫捲動視差。
- **備選方案：`shiba`（冷夜台灣濱海／山路公路）**
  - 遊戲預設首選主題，結構最純淨（月夜＋遠山＋樹林＋高大路燈＋公路），若您希望打開遊戲第一眼即看到升級成果，亦可選擇 `shiba` 作為第一套 Pilot。

---

## 15. 技術風險與回歸測試需求

### 15.1 主要技術風險
1. **背景對比度搶戲風險**：夜景中霓虹招牌或路燈過亮可能干擾角色剪影辨識 → 嚴格遵守 Art Bible 60-30-10（環境明度 `8%–24%`、飽和度 `15%–35%`，與角色保持 `≥30%` 明度差）。
2. **VRAM 與打包體積風險**：12 套多層視差貼圖若不管理卸載，切換主題易累積 VRAM → 必須結合 `unloadAssetAlias()` 實作主題級卸載，並限制單張寬度不超過 `2048px`（無縫循環）與 WebP/最佳化 PNG 壓縮。
3. **生圖服務容量波動風險**：`gemini-3.1-flash-image` 偶發 `503` / `429` → 採「先 1 套 Pilot、確認管線後分批製作」策略，絕不使用幾何佔位圖假裝正式美術。
4. **地形坡度與視差銜接風險**：路面隨 `TerrainModel` 上下起伏 `±48px`，L3 路側物件與路肩底緣必須動態貼合真實坡度或具備足夠向下延伸緩衝區，杜絕露黑邊。
5. **Retro Mode 與核心邏輯回歸風險**：任何 `ChaseScene` 修改必須以 `if (this.sessionStyle === 'modern' && this.modernVisual)` 嚴格守衛，且不觸碰 `game-state.ts`、`ble-manager.ts`、`preload.ts`、`visual-style.ts`、`retro-parallax.ts`。

### 15.2 回歸測試矩陣（每個 Stage 必驗）
- **靜態與建置**：`npm run build`（Renderer `tsc` + `vite build` + Electron `tsc`）0 errors。
- **隔離與安全區自動化**：Node Runtime 驗證 `createModernVisualSession('retro') === null`、`validateCharacterManifests()` 0 issues、4 級畫質（`ULTRA`/`HIGH`/`BALANCED`/`PERFORMANCE`）、3 解析度（`900×600` / `1280×760` / `1920×1080`）HUD 安全區不重疊。
- **實機瀏覽器／Electron 畫面與效能**：本環境受限無法自動擷取本機 Origin 畫面，所有實機截圖與 FPS/VRAM 量測將誠實標註 `NOT VERIFIED` 並提供明確本機驗收 URL 供使用者實測確認。
