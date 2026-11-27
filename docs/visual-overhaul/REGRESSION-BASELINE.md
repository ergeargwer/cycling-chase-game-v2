# 現有功能、建置結果與視覺基準紀錄（Regression Baseline）

> **紀錄日期**：2026-11-27  
> **用途**：作為 Phase 1–8 全程不可破壞既有功能之回歸基準（Baseline）。

---

## 1. 原始 Git 工作目錄狀態（稽核前快照）

- **Repository**：`https://github.com/ergeargwer/cycling-chase-game`
- **Branch**：`main`（與 `origin/main` 同步）
- **HEAD Commit**：`baf3223` (`Generate full retro v2 scenery and character pixel assets`)
- **Working Tree**：`nothing to commit, working tree clean`（稽核開始前零未提交修改）
- **稽核結束時約束**：除本目錄 `docs/visual-overhaul/*.md` 新建文件外，零既有檔案被修改或刪除，`package.json` / `package-lock.json` 未變動。

---

## 2. 既有建置驗證結果（Build Baseline）

執行指令：`npm run build`（即 `tsc && vite build && tsc -p tsconfig.electron.json`）

| 檢查項目 | 結果 | 細節 |
|---|---|---|
| `tsc`（Renderer TypeScript 型別檢查） | **PASS** | 0 errors |
| `vite build`（Web 生產打包） | **PASS** | 732 modules transformed，耗時 `8.72s`，主入口 `index-*.js` 為 `417.72 kB`（gzip `128.48 kB`） |
| `tsc -p tsconfig.electron.json`（Electron 主程序編譯） | **PASS** | 0 errors |
| 單元／整合測試套件 | **無設定** | `package.json` 未配置 test script（標註：現狀無自動化測試） |

---

## 3. 畫面與功能驗證狀態矩陣

> 嚴格遵守 Phase 0 誠實原則：未實際透過瀏覽器執行畫面截圖者明確標註「**未驗證**」與原因，絕不捏造。

| 畫面 / 功能 | 驗證狀態 | 驗證方式 / 說明 |
|---|---|---|
| **主選單（MenuScene）** | 已驗證（靜態截圖＋程式碼） | 透過 `docs/screenshots/01-menu.png` 與 `src/renderer/scenes/menu-scene.ts` |
| **訓練計畫與追逐者選單（PlanScene）** | 已驗證（靜態截圖＋程式碼） | 透過 `docs/screenshots/02-plan.png` 與 `src/renderer/scenes/plan-scene.ts` |
| **12 種追逐者現代模式畫面** | 已驗證（靜態截圖＋原圖＋程式碼） | 全數 12 隻已檢視 `docs/screenshots/03, 05–15` 實機截圖與 `assets/*.png` 原圖 |
| **視覺風格選擇頁（StyleSelectScene）** | **未驗證（實機畫面）** | 已完成原始碼稽核；本機啟動 `npm run dev:web`（`http://localhost:5173`）成功，但內建瀏覽器存取本機 Origin 之權限確認視窗逾時 60 秒未獲授權，無法擷取即時畫面。 |
| **復古模式實機畫面（Retro Mode）** | **未驗證（實機畫面）** | 同上（瀏覽器 Origin 權限逾時）。已完成 `retro-parallax.ts`、`visual-style.ts` 與 161 張復古素材檔之完整性與尺寸驗證。 |
| **危險距離 / 暫停 / 結算畫面** | **未驗證（實機畫面）** | 同上（瀏覽器 Origin 權限逾時）；且內建瀏覽器不支援注入 JS 竄改 `window.__gameNav.state`。已完成 `hud.ts` 與 `chase-scene.ts` 邏輯稽核，並於靜態原圖中發現 `sweat.png` 嚴重損壞。 |
| **BLE FTMS 實體騎行台連線** | **未驗證** | 本環境無實體 BLE 騎行台硬體；已確認 `ble-manager.ts`、`preload.ts`、`ble-bridge.ts` 介面完整且編譯通過。 |
| **Electron Windows / Raspberry Pi 5 打包執行** | **未驗證** | 本階段為 Linux x86_64 Read-Only Audit，未執行 `dist:win` / `dist:pi` 跨平台打包與實機測試。 |

---

## 4. 不可破壞之既有功能檢查清單（Regression Checklist）

未來 Phase 1–8 每階段結束皆須逐項確認：

- [ ] **功率驅動追逐機制**：`GameState.equilibriumDistance`（0.55× → 0m, 1.0× → 40m, 1.45× → 80m）、`APPROACH_RATE = 0.10`、`UNDER_BOOST = 1.35`、`OVER_DAMP = 0.85` 數值與手感不變。
- [ ] **追逐者 4 狀態機**：`chasing → retreating → resting → returning → chasing` 循環正常觸發，危險（≤10m）與緊張（≤25m）門檻不變。
- [ ] **6 組訓練計畫**：`warmup30`, `endurance30`, `interval60`, `tempo60`, `sweet60`, `free` 段數、瓦數與時長完全保留。
- [ ] **坡度系統**：平路、緩上坡、陡上坡、下坡剖面與路線小地圖同步運作。
- [ ] **12 種追逐者 ID 與主題**：`shiba`, `bear`, `godzilla`, `redlady`, `jiangshi`, `alien`, `dumptruck`, `foodpanda`, `grandma`, `ambulance`, `firetruck`, `bikini` 全數保留。
- [ ] **現代／復古模式切換**：進入訓練前選擇、整場鎖定、回主選單清除 `data-visual-style`；復古模式保留 `assets/retro/**`、`nearest` 像素採樣、`roundPixels`、`RetroParallaxWorld` 與 CRT 掃描線。
- [ ] **URL 參數與除錯 API**：`?theme=<id>&style=modern|retro&screen=plan|style|chase` 與 `window.__gameNav` 完整相容。
- [ ] **快捷鍵**：`Space` / `KeyP` 暫停切換、`Escape` 暫停或返回主選單。
- [ ] **BLE FTMS & 模擬模式**：Electron IPC `window.bleBridge` 與瀏覽器 `mockBridge` fallback 正常運作。

---

## 5. Phase 0 視覺品質基準快照（供改造後對比）

| 評估維度 | Phase 0 基線分數 | Phase 8 目標分數 |
|---|---|---|
| **整體美術總評** | **42 / 100** | **85+ / 100** |
| 角色品質（13 角色平均） | 5.5 / 10 | 8.5+ / 10 |
| 動畫流暢度（現代模式） | 3.2 / 10（10/12 隻幾乎靜止） | 8.5+ / 10 |
| 場景深度與視差（現代模式） | 2.0 / 10（完全靜態幾何＋黑帶斷層） | 8.5+ / 10 |
| 光影與特效質感 | 2.5 / 10（同心圓光暈＋損壞棋盤格汗珠） | 8.5+ / 10 |
| UI / HUD 商業完成度 | 6.5 / 10（機能好但缺美術包裝） | 8.5+ / 10 |
| 打包素材健康度 | 28%（72% 容量為未用/冗餘/損壞檔） | 95%+ |
