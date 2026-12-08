# PHASE 4 — World & Gameplay Visual Polish 實作報告

> **報告狀態**：**`PARTIAL`**（已完成 Stage 0 Technical Readiness、Stage 1 — 4A Environment Pilot `3497756` 與 Stage 2 — 4B Lighting & Effects；待使用者驗收 Stage 2 後接續 Stage 3–6；所有實機瀏覽器／Electron 截圖與 FPS/VRAM 量測標註為 `NOT VERIFIED`）
> **更新日期**：2026-12-08

---

## 總覽矩陣

| 項目 | 狀態 | 詳情 |
|---|---|---|
| **1. Environment** | **`PARTIAL`** | Pilot 主題 `foodpanda`（台灣騎樓夜市暖夜）完成 6 層電影視差素材與無黑帶銜接；其餘 11 套待 Stage 6 擴展 |
| **2. Parallax** | **`PASS` (Pilot)** | 新建 `ModernParallaxWorld`（L0 `0.05×` / L1 `0.18×` / L2 `0.45×` / L3 `0.88×` / L4 `1.00×` / L6 `1.25×`），4 級畫質 × 3 解析度實測 PASS |
| **3. Lighting** | **`PASS` (Modern)** | L3 高大路燈光錐＋`ModernVfxSystem` 騎士動態前燈光錐、危險脈衝紅尾燈與路面濕反光條（依 4 級畫質縮放） |
| **4. Effects** | **`PASS` (Modern)** | 固定容量 `PIXI.ParticleContainer` 回收池（汗珠＋輪胎揚塵＋主題氛圍粒子）、衝刺速度線、零重繪危險呼吸邊框；現代汗珠以 `9.0 KB` 真透明 `sweat-sheet.png` 取代 `6.2 MB` 假棋盤格（並保護 Retro 汗珠索引不越界） |
| **5. HUD** | `PENDING` | 留待 Stage 3（4C：Tactical Night-Sport Glassmorphism HUD 纖薄化與 dirty-check） |
| **6. UI** | `PENDING` | 留待 Stage 3 & 6（4C：主選單／風格／追逐者選單與畫質／音量設定） |
| **7. Camera** | `PENDING` | 留待 Stage 4（4D：`CameraController` 世界統一微震、危險推鏡與衝刺拉遠） |
| **8. Audio** | `PENDING` | 留待 Stage 5（4E：單一 `AudioContext` `AudioManager` 與音畫同步） |
| **9. Performance** | **`NOT VERIFIED`** | 已實作 `ModernParallaxWorld` 單一合批星塵、主題級 Texture Unload 與路面 `_redrawRoadSurface` dirty-check；實機 FPS / VRAM 為 `NOT VERIFIED` |
| **10. Regression** | **`PASS` (Build & Static)** | `npm run build`（Renderer `tsc` + Vite + Electron `tsc`）0 errors；Retro 嚴格隔離（`createModernVisualSession('retro') === null`）；12/12 角色 Manifest 0 issues；實機回歸 `NOT VERIFIED` |
| **11. Git Checkpoints** | **`PARTIAL`** | `3497756` (`Phase 4A — Environment Pilot`)、`Phase 4B — Lighting & Effects`；Stage 3–6 待續 |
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
