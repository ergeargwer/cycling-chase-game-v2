# 正式分階段施工計畫（Implementation Roadmap: Phase 1–8）

> **原則**：每個階段結束皆須通過 `npm run build`、既有玩法與復古模式回歸檢查，並可獨立驗收。在 Phase 0 報告獲確認前，**不啟動 Phase 1**。

---

## 總覽：階段依賴與並行策略

```
Phase 1: Visual Design System & Core Refactor (基礎建設 — 必須最先執行)
   │
   ├──► Phase 2: Character Overhaul (13 角色重製 + Rig 系統) ──┐
   ├──► Phase 3: Cinematic Environment (12 主題 6 層視差) ─────┼──► (可與 P2/P3 部分並行)
   └──► Phase 5: UI / HUD Redesign (選單 + 纖薄 HUD) ──────────┘
                                                               │
                 ┌─────────────────────────────────────────────┘
                 ▼
        Phase 4: Animation & VFX (粒子池 + 光影 + 特效串接，依賴 P2+P3)
                 │
                 ▼
        Phase 6: Cinematic Presentation (動態相機 + 畫質分級 Ultra/Perf + 演出)
                 │
                 ▼
        Phase 7: Audio & Atmosphere (動態 Web Audio 引擎：踏頻/警報/環境音/音效)
                 │
                 ▼
        Phase 8: Final Polish & QA (全平台 Electron/Win/Web/Pi5 壓測 + 打包清理)
```

---

## Phase 1：Visual Design System & Core Architecture Refactor — ✅ 已完成（2026-11-27）

> **實作報告**：見 [PHASE-1-IMPLEMENTATION-REPORT.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/PHASE-1-IMPLEMENTATION-REPORT.md)  
> **已交付成果**：正式 [ART-BIBLE.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/ART-BIBLE.md)、[AI-ASSET-GENERATION-GUIDE.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/AI-ASSET-GENERATION-GUIDE.md)、`src/renderer/game/visual/` 完整設計系統（13 角色統一 Manifest、12 主題現代環境設定、4 級畫質、動態 Rim Light、安全比例尺、`TerrainModel` 抽離與 `ModernVisualSession` 嚴格隔離邊界），`npm run build` 與 85 項自動化完整性檢核全數通過（實機瀏覽器截圖標註為待本機目視確認）。

- **改造目標**：鎖定正式 Art Bible、建立「邏輯層 vs 視覺層」解耦骨架、實作 Texture Atlas 載入器與資產生命週期管理（Unload）、清理 `public/assets` 發包結構（不破壞復古路徑）。
- **涉及檔案**：
  - `src/renderer/game/chase-scene.ts`（拆出地形模型與現代渲染器掛點）
  - `src/renderer/game/themes.ts`（分離純邏輯主題資料與現代貼圖配置）
  - `src/renderer/game/asset-loader.ts`（新增 Atlas 載入與主題級 `unload`）
  - 新增 `src/renderer/game/terrain-model.ts`、`src/renderer/visual/modern/` 骨架
- **需要新增的素材**：1 張官方 Style Guide 錨點參考圖（鎖定光影、線粗、色彩）、1 組測試用標準占位 Atlas。
- **需要重構的程式**：抽離 `TERRAIN_PROFILE` 至 `terrain-model.ts`；修正 `resize()` 不重置狀態；修正 `_clearLayers()` 改用 `destroy({ children: true })` 防記憶體洩漏；加入 `QualityPreset` 型別定義（Ultra / Performance）。
- **AI 可以協助的工作**：程式碼重構、自動化去背＋Atlas 打包腳本（Python BiRefNet + Free Texture Packer CLI）、Art Bible 視覺參考圖生成。
- **人工需要確認的工作**：拍板 §11 的 5 項藝術方向決策；審核 Style Guide 參考圖。
- **預估難度**：中
- **潛在風險**：拆分 `chase-scene.ts` 時誤動 `retro` 模式分支或 `window.__gameNav`。
- **驗收標準**：`npm run build` 通過；12 主題現代與復古模式皆正常啟動；切換主題後舊貼圖正確釋放；零既有功能回歸。
- **依賴關係**：前置為 Phase 0 確認；為 Phase 2–6 的共同前置依賴。

---

## Phase 2：Character Overhaul（玩家騎士＋12 種追逐者）

- **改造目標**：將玩家騎士與 12 種追逐者全數升級為統一畫風、統一側面透視、高解析度（512px 級距）、乾淨去背（零輪內黑塊）、且具備流暢真實踩踏／輪轉／奔跑與攻擊動畫的商業級角色。
- **涉及檔案**：
  - 新增 `src/renderer/visual/modern/character-rig.ts`（`CyclistRig`, `VehicleRig`, `CreatureActor`）
  - 新增 `src/renderer/visual/modern/character-catalog.ts`（讀取 JSON Atlas 與 `visualBounds`）
  - `src/renderer/game/chase-scene.ts`（現代模式切換使用新 Actor，復古模式不動）
- **需要新增的素材**：
  - 玩家騎士拆件 Atlas（含正常/衝刺抽車/緊張/危險 4 狀態）
  - 11 隻騎乘／車輛追逐者高解析度拆件 Atlas（徹底重製 `bear`, `alien`, `firetruck` 等損壞檔）
  - `shiba` 8 幀奔跑＋4 幀攻擊高解析度 Sprite Sheet Atlas
  - 13 張角色高解析度頭像／半身立繪（供 Phase 5 選單使用）
- **需要重構的程式**：距離 `0m` 對齊改用角色 `frontEdgeOffset`（解決大車壓進騎士身體）；所有角色統一加掛雙層地面接觸陰影（Contact Shadow）。
- **AI 可以協助的工作**：以固定 Style Ref 批次生成 13 隻角色原稿與攻擊表情變體、BiRefNet 精準去背、程式化 Rig 與打包腳本。
- **人工需要確認的工作**：先驗收 **Pilot 樣板 3 隻**（玩家騎士 + `shiba` + `dumptruck`），確認風格與比例無誤後再批次產製其餘 10 隻。
- **預估難度**：高（美術一致性要求最高）
- **潛在風險**：AI 生成拆件時關節連接點偏移、風格漂移。緩解方式：採 Pilot 3 隻先行鎖定 Prompt + IP-Adapter Style Ref。
- **驗收標準**：13 隻角色皆無輪內黑塊、無服裝閃爍、無底部跳動、無放大模糊（原生解析度 ≥ 顯示尺寸 1.2×）、頂部皆在 HUD 安全區內、踩踏速度隨踏頻/功率平滑變化。
- **依賴關係**：依賴 Phase 1；與 Phase 3、Phase 5 可並行。

---

## Phase 3：Cinematic Environment（12 主題電影級多層視差場景）

- **改造目標**：淘汰現代模式靜態 `PIXI.Graphics` 幾何背景，打造 12 套具 6 層電影景深（L0 天空、L1 遠景、L2 中景、L3 等比例高大路燈與路側 Props、L4 材質化坡道路面、L6 前景遮擋）的無縫視差世界。
- **涉及檔案**：
  - 新增 `src/renderer/visual/modern/parallax-world.ts`
  - 新增 `src/renderer/visual/modern/road-ribbon.ts`（含 dirty-check，只在坡度變化時重繪幾何，搭配瀝青/泥土材質與路面反光）
  - `src/renderer/game/chase-scene.ts`（現代模式掛接新環境模組）
- **需要新增的素材**：12 主題各 3–4 層無縫水平背景條帶（WebP, 2560px Ultra / 1280px Perf）＋ 路側 Props Atlas（真實高度路燈、台灣特色招牌、墓碑、護欄、行道樹等）＋ 路面材質紋理。
- **需要重構的程式**：移除現代模式 12 個靜態 `_build*` 幾何方法（或僅保留作 fallback），消除 `H*0.60` 與路面之間的黑帶斷層；月亮位置下移至 HUD 下方安全區。
- **AI 可以協助的工作**：參考既有 `assets/backgrounds/*.jpg` 氛圍生成分層無縫條帶、自動檢查左右接縫平滑度、生成路側 Props。
- **人工需要確認的工作**：先驗收 2 個代表主題（如 `shiba` 公路 + `redlady` 墓地），確認景深對比度不搶走角色焦點後再擴展其餘 10 主題。
- **預估難度**：高（12 套主題工作量大）
- **潛在風險**：背景過亮導致角色與 HUD 可讀性下降；記憶體用量飆升。緩解方式：嚴格遵守 60-30-10 明度上限＋切換主題立即 unload 舊背景貼圖。
- **驗收標準**：12 主題皆有流暢多層視差、無接縫閃爍、路燈高於騎士頭頂、無黑帶斷層、月亮不被 HUD 遮擋。
- **依賴關係**：依賴 Phase 1；與 Phase 2、Phase 5 可並行。

---

## Phase 4：Animation & VFX（特效、動態光影與粒子池）

- **改造目標**：修復損壞的汗珠系統、建立高效 `ParticleContainer` 粒子池、導入 Additive 動態光影（車頭燈光錐、路燈光束、救護/消防紅藍掃光、霓虹倒影、主題環境 Rim Light）、修正復古模式汗珠越界 Bug。
- **涉及檔案**：
  - 新增 `src/renderer/visual/modern/vfx-manager.ts`、`lighting-layer.ts`
  - `src/renderer/game/chase-scene.ts`（移除每幀 `clear()` 危險紅框，改用漸層貼圖 alpha 控制；修復復古模式 `sweatTextures` 索引）
- **需要新增的素材**：乾淨透明的高質感特效粒子 Atlas（水滴汗珠、火星、煙霧、螢火蟲、鬼火、落葉、沙塵、速度線、軟邊光錐與光暈貼圖）— **取代 6.2 MB 損壞的 `sweat.png`**。
- **需要重構的程式**：將所有 `PIXI.Graphics` 粒子與星星改為 `ParticleContainer` 單一 Draw Call 批次渲染；危險紅框改為預建漸層 Sprite。
- **AI 可以協助的工作**：特效貼圖生成、粒子系統與 Additive 光錐程式實作。
- **人工需要確認的工作**：確認特效強度不干擾長時間（30–60 分鐘）騎行視覺舒適度。
- **預估難度**：中
- **潛在風險**：粒子或光暈過亮造成夜間訓練刺眼；過度使用 Filter 拖慢效能。
- **驗收標準**：汗珠乾淨無棋盤格；12 主題皆具專屬氣氛粒子與光源；Draw Calls 較 Phase 0 降低 40% 以上；復古模式汗珠無報錯。
- **依賴關係**：依賴 Phase 2 + Phase 3。

---

## Phase 5：UI / HUD Redesign（選單與運動光學 HUD 全面升級）

- **改造目標**：將主選單、風格選擇、訓練計畫／追逐者選擇、進行中 HUD、暫停與結算畫面升級為商業獨立遊戲水準，並全面加入 dirty-check 消除每幀無效重繪。
- **涉及檔案**：
  - `src/renderer/scenes/menu-scene.ts`（加入即時動態夜騎背景）
  - `src/renderer/scenes/style-select-scene.ts`（改用真實現代 vs 復古對比預覽圖）
  - `src/renderer/scenes/plan-scene.ts`（12 追逐者改為含立繪縮圖與主題色的視覺選擇卡＋訓練計畫功率階梯小圖）
  - `src/renderer/game/hud.ts`、`src/renderer/ui/components.ts`、`src/renderer/ui/theme.ts`
- **需要新增的素材**：風格選擇實機預覽圖（現代/復古各 1 張）、UI 細部圖示（功率/心率/踏頻/BLE/獎章 PNG/SVG）、結算評級徽章。
- **需要重構的程式**：頂部 HUD 壓縮至 ~72px 釋放視野；所有 HUD 元件加上數值快取 dirty-check；結算頁新增**本次騎行功率曲線 vs 目標線圖表**；追逐者距離浮標加上頂部安全區 clamp。
- **AI 可以協助的工作**：UI 元件重構、功率曲線圖繪製、圖示與徽章生成。
- **人工需要確認的工作**：確認 1280×760 與 1920×1080 下文字大小（從 1.5–2 公尺騎行台距離仍一目了然！）。
- **預估難度**：中
- **潛在風險**：字體過小導致實際騎車時看不清功率數字；改壞復古 HUD 樣式。
- **驗收標準**：遠距（2m）可清晰辨識功率/時間/距離；無每幀冗餘 Graphics 重繪；復古模式硬邊 HUD 完整保留。
- **依賴關係**：依賴 Phase 1（與 Phase 2 聯動以取得角色頭像）。

---

## Phase 6：Cinematic Presentation（電影級鏡頭、演出與畫質分級）

- **改造目標**：實作電影級動態相機（危險推鏡、衝刺拉遠、全場景阻尼震動、追逐者退場/猛衝過場演出）、ColorMatrix 氣氛調色、Ultra 專屬微 Shader（水面波紋/熱浪/平滑暗角）、以及 Ultra / Performance 畫質設定切換。
- **涉及檔案**：
  - 新增 `src/renderer/visual/modern/camera-controller.ts`、`quality-settings.ts`、`post-fx.ts`
  - `src/renderer/game/chase-scene.ts`、`src/renderer/scenes/menu-scene.ts`（加入畫質切換入口）
- **需要新增的素材**：無（純程式與 Shader）。
- **需要重構的程式**：將 `bgLayer`～`fxLayer` 包入統一 `worldContainer` 由 `CameraController` 控制縮放與震動（HUD 留在外層不受震動干擾）。
- **AI 可以協助的工作**：CameraController、GLSL/WGSL Filter 撰寫、畫質偵測與設定持久化（`localStorage`）。
- **人工需要確認的工作**：實際騎乘體驗下確認相機縮放與震動幅度不造成頭暈（Motion Sickness 檢核）。
- **預估難度**：中
- **潛在風險**：過度震動或推鏡造成運動時視覺疲勞；Shader 在部分瀏覽器/Pi 5 編譯失敗（須具備自動降級 Fallback）。
- **驗收標準**：Ultra 與 Performance 皆能穩定運作且切換無崩潰；Ultra 具備完整電影氛圍，Performance 自動關閉重度 Shader。
- **依賴關係**：依賴 Phase 4 + Phase 5。

---

## Phase 7：Audio & Atmosphere（動態音效與環境氛圍）

- **改造目標**：以零外部授權風險的 Web Audio API（或輕量壓縮 OGG/MP3）建立動態聲景：依功率/踏頻變化的鏈條風切聲、12 種追逐者專屬逼近音效（犬吠、熊吼、哥吉拉咆哮、救護車警笛、消防車鳴笛、引擎轟鳴等）、危險心跳聲、區段切換提示音、完成慶祝音，並提供靜音／音量控制。
- **涉及檔案**：新增 `src/renderer/audio/audio-manager.ts`，掛載於 `chase-scene.ts` 與 `hud.ts`。
- **需要新增的素材**：精選 CC0 / AI 生成輕量音效檔（總計 < 3 MB）。
- **AI 可以協助的工作**：Web Audio 混音器實作、CC0 音效篩選或 AI 音效生成。
- **人工需要確認的工作**：確認音量平衡與長時間騎行不刺耳。
- **預估難度**：低–中
- **潛在風險**：瀏覽器 Autoplay Policy 阻擋音效（需在使用者點擊「開始訓練」時解鎖 `AudioContext`）。
- **驗收標準**：音量可調/可靜音；音效與狀態機同步；無記憶體洩漏或破音。
- **依賴關係**：依賴 Phase 6（亦可與 Phase 6 尾聲並行）。

---

## Phase 8：Final Polish & QA（效能調校、全平台驗證與發包瘦身）

- **改造目標**：全 12 主題現代＋復古模式完整回歸測試、Draw Calls / VRAM / FPS 基準壓測、移除 `public/assets/` 中未使用之 30+ MB 冗餘檔（移至 `art-src/` 或清除）、驗證 Web / Electron Windows / Raspberry Pi 5 建置與執行。
- **涉及檔案**：`vite.config.ts`、`electron-builder.yml`、`docs/visual-overhaul/REGRESSION-BASELINE.md`（更新前後對比數據）。
- **AI 可以協助的工作**：自動化截圖比對腳本、打包體積分析、效能 Profiling 報告。
- **人工需要確認的工作**：實機騎行台 BLE FTMS 連線完整試騎（至少 1 場 30 分鐘計畫）、Raspberry Pi 5 實機幀率驗收。
- **預估難度**：中
- **潛在風險**：Electron 打包路徑遺漏新 Atlas 或 WebP 格式。
- **驗收標準**：全功能 100% 保留、60fps 達標（Ultra @ 高階 PC、Perf @ Pi 5）、打包體積合理、零 Console Error。
- **依賴關係**：所有前置階段完成。

---

## 並行 vs 序列 & AI 成本分配建議

| 分類 | 具體工作項目 |
|---|---|
| **必須依序執行** | Phase 0 審核 → Phase 1 架構解耦 → Phase 4 特效光影整合 → Phase 6 相機與後處理 → Phase 8 全平台 QA |
| **可以高度並行** | Phase 1 完成後，**Phase 2（角色）**、**Phase 3（12 套環境背景）**、**Phase 5（UI/HUD）** 可三線並行；Phase 7（音效）可與 Phase 6 並行 |
| **可用免費工具完成** | ① 全部 TypeScript/PixiJS 重構與 Shader；② **BiRefNet / RMBG-2.0** 精準去背；③ **Krita** 拆件與無縫背景修補；④ **Free Texture Packer** Atlas 打包；⑤ **Upscayl / Real-ESRGAN** 超解析；⑥ 本地 Flux/SDXL 生圖（若有獨顯） |
| **值得小額付費（總預算建議 US\$20–50）** | ① **高品質雲端生圖 API / 訂閱 1 個月**（如 Midjourney / Flux Pro / Imagen 3，用於確保 13 隻角色＋12 套背景的極致畫風一致性，能省下數十小時修圖時間）；② 若需高階商業字體或專業音效庫（可選，目前 Noto Sans TC + CC0 音效已足夠） |
