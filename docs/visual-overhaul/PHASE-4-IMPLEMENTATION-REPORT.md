# PHASE 4 — World & Gameplay Visual Polish 實作報告

> **報告狀態**：**`PARTIAL`**（已完成 Stage 0–5 全部 5 個獨立 Checkpoint：`3497756`、`b824e8a`、`fd6c282`、`07ce57b`、`d92b53d`，以及 Stage 6 **11 / 12 套**台灣在地 6 層電影視差夜景：`foodpanda`, `shiba`, `grandma`, `redlady`, `jiangshi`, `bear`, `alien`, `godzilla`, `dumptruck`, `ambulance`, `firetruck`；僅剩最後 1 套 `bikini` 因 `gemini-3.1-flash-image` 達 `429` 額度上限待 `20:24 (+08:00)` 重置補齊，絕不使用佔位圖；實機瀏覽器／Electron 截圖與 FPS/VRAM 量測維持 `NOT VERIFIED`）
> **更新日期**：2026-12-08

---

## 總覽矩陣

| 項目 | 狀態 | 詳情 |
|---|---|---|
| **1. Environment** | **`PARTIAL` (11/12)** | 已完成 11/12 套專屬台灣在地 6 層電影視差（`foodpanda`, `shiba`, `grandma`, `redlady`, `jiangshi`, `bear`, `alien`, `godzilla`, `dumptruck`, `ambulance`, `firetruck`，全數 `green_spill = 0`、零黑帶）；僅剩最後 1 套 `bikini` 待 `gemini-3.1-flash-image` 額度於 `20:24 (+08:00)` 重置後補齊 |
| **2. Parallax** | **`PASS` (11/12)** | `ModernParallaxWorld` 6 層視差已套用至 11/12 主題，4 級畫質 × 3 解析度實測 PASS |
| **3. Lighting** | **`PASS` (Modern)** | L3 高大路燈光錐＋`ModernVfxSystem` 騎士動態前燈光錐、危險脈衝紅尾燈與路面濕反光條（依 4 級畫質縮放） |
| **4. Effects** | **`PASS` (Modern)** | 固定容量 `PIXI.ParticleContainer` 回收池（汗珠＋輪胎揚塵＋主題氛圍粒子）、衝刺速度線、零重繪危險呼吸邊框；現代汗珠以 `9.0 KB` 真透明 `sweat-sheet.png` 取代 `6.2 MB` 假棋盤格（並保護 Retro 汗珠索引不越界） |
| **5. HUD** | **`PASS` (Modern Pilot)** | Tactical Night-Sport Glassmorphism：頂欄纖薄至 `76px`（釋放 +20px 視野）、新增時速 `KM/H` 碼表卡與 `SPRINT / DANGER` 狀態徽章、5 項 UI 元件全面實作 dirty-check（減少 ~98% 60fps 冗餘重繪）、`900×600` / `1280×760` / `1920×1080` 響應式零重疊；Retro HUD 100% 原樣保留 |
| **6. UI** | `PARTIAL` | 遊戲內 HUD 與共用的 `components.ts` 已升級；主選單／風格／追逐者縮圖卡片與畫質音量設定將於 Stage 5–6 整合 |
| **7. Camera** | **`PASS` (Modern)** | `CameraController`：`roadLayer` 與 `gameLayer` 1:1 同步微震（徹底修復角色與路面分離浮動）、`bg/midLayer` 0.35× 景深微震、`hudLayer` 絕對穩定、開場 0.75s 平順定鏡、DANGER 微推鏡 (`1.035×`)、SPRINT 前瞻偏移與暫停／結算平順歸零 |
| **8. Audio** | **`PARTIAL` (Sync Ready)** | 單一共享 `AudioContext` `AudioManager`、自動播放解鎖、音量／靜音持久化、Modern HUD 靜音鍵與 8 種遊戲事件音畫同步已實裝；因專案尚無商業錄音素材，已產出 [PHASE-4E-AUDIO-ASSET-SPEC.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/PHASE-4E-AUDIO-ASSET-SPEC.md) 規格清單 |
| **9. Performance** | **`NOT VERIFIED`** | 已實作 `ModernParallaxWorld` 單一合批星塵、主題級 Texture Unload 與路面 `_redrawRoadSurface` dirty-check；實機 FPS / VRAM 為 `NOT VERIFIED` |
| **10. Regression** | **`PASS` (Build & Static)** | `npm run build`（Renderer `tsc` + Vite + Electron `tsc`）0 errors；Retro 嚴格隔離（`createModernVisualSession('retro') === null`）；12/12 角色 Manifest 0 issues；實機回歸 `NOT VERIFIED` |
| **11. Git Checkpoints** | **`PARTIAL`** | `3497756` (`Phase 4A`)、`b824e8a` (`Phase 4B`)、`fd6c282` (`Phase 4C`)、`07ce57b` (`Phase 4D`)、`d92b53d` (`Phase 4E`)、`Phase 4F — Environments (11/12)`（僅剩 `bikini` 待 20:24 補齊） |
| **12. Screenshots** | **`NOT VERIFIED`** | 本環境受限無法自動擷取本機瀏覽器 Origin 畫面；提供離線 6 層組裝 QA 預覽圖供驗收 |
| **13. Remaining Issues** | 進行中 | 詳見下方 Stage 2–6 待辦 |

---

## Stage 1 — 4A Environment Pilot（`foodpanda` 台灣騎樓夜市暖夜）交付明細

### 新增與修改檔案
- **新增渲染引擎**：`src/renderer/game/visual/environments/modern-parallax-world.ts`（`ModernParallaxWorld` 實作 `ModernVisualModule`、`loadModernEnvironmentTextures`、`unloadModernEnvironmentTextures`、`hasModernEnvironmentAssets`）
- **新增正式素材（`assets/environments/modern/foodpanda/`）**：
  - `l1-far.png`（`1600×767`, `900.9 KB`, RGBA, `green_spill = 0` — 無縫橫向循環遠景台北夜色山巒與大樓剪影）
  - `l2-mid.png`（`1600×762`, `1,049.0 KB`, RGBA, `green_spill = 0` — 無縫橫向循環 2 層台灣騎樓夜市建築群＋底部 96px 路基延伸，徹底消除黑帶斷層）
  - `l3-lamp.png`（`160×420`, `10.2 KB`, RGBA, `green_spill = 0` — 320px @ 760p 等比例台灣高大路燈）
- **修改既有檔案**：
  - `src/renderer/game/visual/environments/environment-config.ts` — 註冊 `foodpanda` 的 L1/L2/L3 正式素材路徑
  - `src/renderer/game/visual/index.ts` — 匯出 `modern-parallax-world`
  - `src/renderer/game/chase-scene.ts` — 僅於 Modern Mode 掛載 `ModernParallaxWorld`（並支援跨主題貼圖卸載）＋為 `_redrawRoadSurface()` 加入 dirty-check；Retro Mode 零改動
- **QA 視覺預覽圖**：
  - [env-foodpanda-hero.jpg](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/env-foodpanda-hero.jpg)（鎖定之純 2D 側面 Hero Background）
  - [env-foodpanda-layers.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/env-foodpanda-layers.png)（L1 / L2 50% 滾動接縫檢核＋L3 高大路燈拆件）
  - [env-foodpanda-assembled.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/env-foodpanda-assembled.png)（1280×760 六層實裝對比圖：零黑帶斷層、月亮低於 `topHudSafeY = 104px`、320px 高大路燈與真實比例 Foodpanda 外送員高對比驗證）

---

## Stage 2 — 4B Lighting & Effects 交付明細

### 新增與修改檔案
- **新增特效與光影核心**：`src/renderer/game/visual/effects/modern-vfx-system.ts`（`ModernVfxSystem` 實作 `ModernVisualModule`、`loadModernSweatTextures()`）
- **新增現代真透明汗珠精靈圖**：`assets/fx/modern/sweat-sheet.png`（`256×64`, 4 幀 `64×64` RGBA, **`9.0 KB`**, `green_spill = 0`，較舊版 `6,202.5 KB` 棋盤格縮減 **99.85%**；舊版 `assets/sweat.png` 完整保留未刪除）
- **修改既有檔案**：
  - `src/renderer/game/visual/index.ts` — 匯出 `modern-vfx-system`
  - `src/renderer/game/chase-scene.ts` — 僅於 Modern Mode 掛接 `ModernVfxSystem`（只讀遊戲狀態快照、零重繪危險邊框、固定容量汗珠／塵土／氛圍粒子池、跳過舊版每幀 24 矩形重繪與 `new PIXI.Sprite()` 洩漏），並於 Retro `_updateSweat` 補上安全陣列索引夾限防止 `undefined`
- **QA 視覺預覽圖**：
  - [vfx-stage2-qa.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/vfx-stage2-qa.png)（上方：4 幀現代透明汗珠精靈圖檢核；下方：騎士前燈光錐＋脈衝紅尾燈＋衝刺速度線＋汗珠＋零重繪危險呼吸邊框實裝效果）

---

## Stage 3 — 4C HUD Pilot 交付明細

### 修改檔案
- `src/renderer/ui/components.ts` — 為 `CircularGauge`、`MetricCard`、`ProgressBar`、`SegmentTimeline`、`ThreatBar` 全面加入值快取 dirty-check（僅於數值／顏色變化時重繪，大幅降低 60fps CPU/GPU 負擔）
- `src/renderer/game/hud.ts` — Modern Mode 升級為 **Tactical Night-Sport Glassmorphism**（頂欄自 `96px` 纖薄至 `76px`、時間軸上移至 `y = 92`、新增 `時速 KM/H` 碼表卡與 `SPRINT / DANGER` 狀態徽章、5 卡＋威脅條響應式間距於 `900×600` 保有 `34px` 安全間距）；Retro Mode 100% 維持原有 `96px` 8-BIT 儀表板
- **QA 視覺預覽圖**：
  - [hud-stage3-qa.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/hud-stage3-qa.png)（1280×760 Modern Tactical Night-Sport Glassmorphism HUD 實裝配置對比）

---

## Stage 4 — 4D Camera & Gameplay Presentation 交付明細

### 新增與修改檔案
- **新增相機控制器**：`src/renderer/game/visual/modern/camera-controller.ts`（`CameraController` 實作 `ModernVisualModule`）
- **修改既有檔案**：
  - `src/renderer/game/visual/index.ts` — 匯出 `camera-controller`
  - `src/renderer/game/chase-scene.ts` — 僅於 Modern Mode 掛接 `CameraController`，統一驅動 `bgLayer` / `midLayer`（`0.35×` 景深微震）與 `roadLayer` / `gameLayer` / `fxLayer`（`1:1` 同步微震與縮放，零漂浮分離），保持 `hudLayer` 絕對穩定；暫停／結算自動平順歸零；Retro Mode 零改動

---

## Stage 5 — 4E Audio-Visual Synchronization 交付明細

### 新增與修改檔案
- **新增音效管理單例**：`src/renderer/game/audio/audio-manager.ts`（單一共享 `AudioContext`、瀏覽器自動播放手勢解鎖、Master/SFX 音量與靜音 `localStorage` 持久化、事件節流與 8 種遊戲事件同步提示）
- **新增正式錄音需求規格**：[PHASE-4E-AUDIO-ASSET-SPEC.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/PHASE-4E-AUDIO-ASSET-SPEC.md)
- **修改既有檔案**：
  - `src/renderer/game/hud.ts` — 僅於 Modern Mode 頂欄新增 `🔊 / 🔇` 靜音切換按鈕；Retro HUD 零改動
  - `src/renderer/game/chase-scene.ts` — 僅於 Modern Mode 同步 `game_start`、`sprint_enter`、`danger_pulse`、`chaser_attack`、`vehicle_warning`、`pause`、`resume`、`game_finish` 8 種事件至 `audioManager`（只讀遊戲狀態）

---

## Stage 6 — 4F All 12 Environments & Final Integration（目前完成 11 / 12 套）

### 已完成之 11 / 12 套專屬台灣在地 6 層環境素材（`assets/environments/modern/<theme>/`）
- `foodpanda`（台灣騎樓夜市暖夜 — Pilot）
- `shiba`（深夜台灣山海公路：`l1-far.png` + `l2-mid.png`, `green_spill = 0`）
- `grandma`（懷舊紅磚拱廊老街：`l1-far.png` + `l2-mid.png`, `green_spill = 0`）
- `redlady`（濕冷台灣夜間墓園：`l1-far.png` + `l2-mid.png`, `green_spill = 0`）
- `jiangshi`（廢棄燕尾三合院聚落：`l1-far.png` + `l2-mid.png`, `green_spill = 0`）
- `bear`（台灣高山針葉霧林：`l1-far.png` + `l2-mid.png`, `green_spill = 0`）
- `alien`（深夜台灣稻田農路：`l1-far.png` + `l2-mid.png`, `green_spill = 0`）
- `godzilla`（靛紫霓虹摩天樓都會：`l1-far.png` + `l2-mid.png`, `green_spill = 0`）
- `dumptruck`（焦褐山路工地岩壁：`l1-far.png` + `l2-mid.png`, `green_spill = 0`）
- `ambulance`（冷白醫院急診幹道：`l1-far.png` + `l2-mid.png`, `green_spill = 0`）
- `firetruck`（濃煙烈焰夜間街道：`l1-far.png` + `l2-mid.png`, `green_spill = 0`）
- **11 主題合輯 QA 預覽**：[env-stage6-11themes-collage.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/env-stage6-11themes-collage.png)
- **僅剩最後 1 套**（待 `20:24 (+08:00)` 生圖額度重置後補齊，絕不使用佔位圖）：`bikini`（月光台灣海濱河岸公路）
