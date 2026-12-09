# 智慧騎行 · 追逐模式

以遊戲化方式進行室內騎行功率訓練。維持目標功率，甩開後方追逐者；功率不足時距離縮短，緊張感隨之升高。路線含**平路／上坡／下坡**，並支援 **12 種追逐者主題**（角色 Sprite Sheet + 專屬夜間場景）。

**平台：** Electron 桌面應用（Raspberry Pi 5 ARM64 / Windows x64）＋ **瀏覽器網頁版（GitHub Pages）**  
**版本：** v2.0（Visual Overhaul — 12 角色重製 ＋ 12 套 6 層電影視差夜景 ＋ 光影粒子池 ＋ HUD / 相機 / 音畫同步；完整保留 v1.3 Retro 模式）

<p align="center">
  <img src="docs/visual-overhaul/previews/env-stage6-12themes-collage.png" alt="v2 全體 12 套台灣在地 6 層電影視差夜景" width="900" />
</p>

### 線上試玩（GitHub Pages）

> **v2 最新版：https://ergeargwer.github.io/cycling-chase-game-v2/**
> *（註：`cycling-chase-game-v2` 目前為 Private 倉庫，須於 GitHub Settings → Pages 啟用 GitHub Actions 部署並開放權限後即可線上開啟；原 v1 歷史版仍保留於 [cycling-chase-game](https://ergeargwer.github.io/cycling-chase-game/)）*

- 線上為**模擬功率模式**（不需騎行台；瀏覽器無法使用 Electron BLE）
- **流程：** 主選單 → **視覺風格（現代 v2 電影夜騎／復古 16-bit）** → 訓練計畫／主題 → 追逐
- 主題切換範例：
  [`?screen=chase&theme=foodpanda&style=modern`](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=foodpanda&style=modern) ·
  [`?screen=chase&theme=grandma&style=modern`](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=grandma&style=modern) ·
  [`?screen=chase&theme=redlady&style=modern`](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=redlady&style=modern) ·
  [`?style=retro&screen=chase&theme=shiba`](https://ergeargwer.github.io/cycling-chase-game-v2/?style=retro&screen=chase&theme=shiba)
- 復古像素素材規格：[`docs/retro-asset-spec.md`](docs/retro-asset-spec.md)
- 部署：push 到 `main` 會觸發 [Deploy GitHub Pages](.github/workflows/deploy-pages.yml)（已自動對應 `/${{ github.event.repository.name }}/`）

本機僅開網頁版：

```bash
npm install
npm run dev:web
# 開啟 http://127.0.0.1:5173
```

---

## v2 最新遊戲畫面與視覺預覽

> 以下展示 v2.0 Modern Mode 視覺系統之實裝與 QA 預覽圖（6 層電影視差夜景、動態光影與粒子池、Tactical Night-Sport HUD 及全體 13 位重製角色）；本機執行 `npm run dev:web` 即可即時體驗。

### v2 Tactical Night-Sport HUD ＋ 6 層電影視差（`foodpanda` 台灣騎樓夜市）

![v2 HUD 與 6 層視差](docs/visual-overhaul/previews/hud-stage3-qa.png)

### v2 動態光影、衝刺速度線、危險呼吸邊框與真透明汗珠

![v2 動態光影與粒子](docs/visual-overhaul/previews/vfx-stage2-qa.png)

### v2 玩家騎士（`CyclistRig` 2-Bone IK 拆件骨架）

![v2 玩家騎士](docs/visual-overhaul/previews/pilot-a-rider-poses.png)

### v2 全體 12 位重製追逐者一覽（`CHASE` / `AGGRESSIVE` 雙狀態）

| 柴犬公路 · `shiba` | 黑熊森林 · `bear` |
|:---:|:---:|
| ![柴犬 v2](docs/visual-overhaul/previews/pilot-b-shiba-overview.png) | ![黑熊 v2](docs/visual-overhaul/previews/bear-poses.png) |

| 哥吉拉都市 · `godzilla` | 紅衣粉紅淑女車猛鬼 · `redlady` |
|:---:|:---:|
| ![哥吉拉 v2](docs/visual-overhaul/previews/godzilla-poses.png) | ![紅衣小姐 v2](docs/visual-overhaul/previews/redlady-poses.png) |

| 跳殭屍三合院 · `jiangshi` | 外星人田野 · `alien` |
|:---:|:---:|
| ![跳殭屍 v2](docs/visual-overhaul/previews/jiangshi-poses.png) | ![外星人 v2](docs/visual-overhaul/previews/alien-poses.png) |

| 擬人化砂石車 · `dumptruck` | 外送市區 · `foodpanda` |
|:---:|:---:|
| ![砂石車 v2](docs/visual-overhaul/previews/pilot-c-dumptruck-poses.png) | ![外送員 v2](docs/visual-overhaul/previews/foodpanda-poses.png) |

| 電動助行車阿嬤（比倒讚）· `grandma` | 擬人化救護車 · `ambulance` |
|:---:|:---:|
| ![阿嬤 v2](docs/visual-overhaul/previews/grandma-poses.png) | ![救護車 v2](docs/visual-overhaul/previews/ambulance-poses.png) |

| 擬人化消防車 · `firetruck` | 月光海濱跑者 · `bikini` |
|:---:|:---:|
| ![消防車 v2](docs/visual-overhaul/previews/firetruck-poses.png) | ![海濱跑者 v2](docs/visual-overhaul/previews/bikini-poses.png) |

### 選單與地形介面（主選單 / 訓練計畫 / 下坡剖面）

| 主選單 | 訓練計畫與主題選擇 | 下坡路段 |
|:---:|:---:|:---:|
| ![主選單](docs/screenshots/01-menu.png) | ![選擇訓練計畫](docs/screenshots/02-plan.png) | ![下坡](docs/screenshots/04-chase-descent.png) |

v2 現代角色素材見 `assets/characters/modern/`、v2 12 套 6 層夜景見 `assets/environments/modern/`、v2 統一 Manifest 見 `src/renderer/game/visual/characters/character-manifest.ts`；舊版 v1.3 與復古素材完整保留於 `assets/` 與 `assets/retro/`。

---

## 遊戲玩法

1. 主選單 **開始訓練**（可選 BLE 連騎行台）
2. 選擇**追逐者主題**與訓練計畫
3. 騎行中：
   - **功率 ≥ 目標** → 拉開距離
   - **功率 < 目標** → 追逐者逼近；過近觸發緊張／危險效果
4. 追逐者會休息後再急速追回
5. 計畫結束顯示結算

### 快捷鍵

| 按鍵 | 功能 |
|------|------|
| `Space` / `P` | 暫停／繼續 |
| `Esc` | 暫停；已暫停時回主選單 |

### 主題切換

| 方式 | 說明 |
|------|------|
| 計畫頁 | 點選「追逐者主題」chip |
| URL | `?theme=firetruck` 或 `?screen=chase&theme=ambulance` |

---

## 追逐者主題一覽

| ID | 追逐者 | 背景 | v2 試玩 |
|----|--------|------|---------|
| `shiba` | 柴犬 | 深夜山海公路 | [開啟](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=shiba&style=modern) |
| `bear` | 台灣黑熊 | 高山針葉霧林 | [開啟](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=bear&style=modern) |
| `godzilla` | 哥吉拉 | 靛紫霓虹都會 | [開啟](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=godzilla&style=modern) |
| `redlady` | 紅衣長髮小姐（粉紅淑女車猛鬼索命） | 台灣風墓地 | [開啟](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=redlady&style=modern) |
| `jiangshi` | 跳殭屍 | 廢棄三合院聚落 | [開啟](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=jiangshi&style=modern) |
| `alien` | 外星人 | 深夜稻田農路 | [開啟](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=alien&style=modern) |
| `dumptruck` | 砂石車 | 山路工地岩壁 | [開啟](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=dumptruck&style=modern) |
| `foodpanda` | 外送員 | 市區騎樓夜市 | [開啟](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=foodpanda&style=modern) |
| `grandma` | 電動助行車阿嬤（飆速比倒讚） | 懷舊紅磚老街 | [開啟](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=grandma&style=modern) |
| `ambulance` | 救護車 | 醫院急診幹道 | [開啟](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=ambulance&style=modern) |
| `firetruck` | 消防車 | 濃煙火場街道 | [開啟](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=firetruck&style=modern) |
| `bikini` | 海濱運動跑者 | 月光海濱河岸 | [開啟](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=bikini&style=modern) |

新增主題：在 `assets/` 放 sheet → 編輯 `themes.ts` → 必要時在 `chase-scene.ts` 加背景繪製。

---

## 主要特色

- **功率驅動追逐** — 距離向功率平衡點平滑收斂（0–80 m）
- **12 種資料驅動主題** — 角色 sheet + 場景旗標 + 行為微調
- **現代／復古視覺** — 進遊戲前選擇；整場鎖定、不熱切換（`modern` | `retro`）
- **可變坡度 + 路線剖面** — 紅點即時進度
- **6 套訓練計畫** — 含自由騎乘
- **BLE FTMS** — 功率／踏頻；未連線模擬模式
- **跨平台** — `dist:pi` / `dist:win`；網頁版 GitHub Pages

---

## 技術架構

| 層級 | 技術 |
|------|------|
| 殼層 | Electron 32 |
| 畫面 | PixiJS 8 + TypeScript |
| 建置 | Vite 6 + tsc |
| BLE | `@abandonware/noble` |
| 打包 | electron-builder |
| 網頁部署 | GitHub Actions → GitHub Pages |

### 專案結構

```
cycling-chase-game/
├── assets/
│   ├── characters/modern/  # v2 現代模式 13 位角色正式拆件 Rig 與 Sprite Sheet
│   ├── environments/modern/# v2 現代模式 12 套台灣在地 6 層電影視差夜景
│   ├── fx/modern/          # v2 現代模式真透明特效（sweat-sheet.png 等）
│   └── retro/              # 復古像素素材（完整隔離保留，見 docs/retro-asset-spec.md）
├── docs/
│   ├── screenshots/
│   ├── visual-overhaul/    # v2 Art Bible、Phase 0–4 技術就緒與完整驗收報告
│   └── retro-asset-spec.md # 復古素材完整規格
├── .github/workflows/      # Pages 自動部署
├── src/
│   ├── main/               # Electron + BLE
│   └── renderer/
│       ├── game/
│       │   ├── visual/          # v2 現代視覺系統（Rig / Parallax / VFX / Camera / 4級畫質）
│       │   ├── audio/           # v2 單一 AudioContext 音畫同步管理器
│       │   ├── visual-style.ts  # modern|retro 路徑／幀／CRT
│       │   ├── themes.ts        # 主題定義（依 style 解析素材）
│       │   ├── chase-scene.ts   # 場景、地形、角色與視覺系統整合
│       │   ├── game-state.ts    # 核心玩法與訓練狀態機
│       │   └── hud.ts           # Tactical Night-Sport Glassmorphism / Retro 儀表板
│       └── scenes/         # 主選單、風格選擇、計畫＋主題
└── package.json
```

---

## 環境與執行

- Node.js 22+、npm 10+ 建議

```bash
npm install

# Electron 桌面（含 BLE 能力）
npm run dev

# 僅瀏覽器預覽（模擬模式，等同線上版）
npm run dev:web
```

除錯：`?screen=plan|chase`、`?theme=<id>`

### 建置

```bash
# 完整 Electron 建置
npm run build

# 僅網頁版（GitHub Pages / 靜態託管）
npm run build:web
# 輸出：dist/   （Pages 用 VITE_BASE=/cycling-chase-game/）

npm run dist:pi    # Linux arm64 AppImage
npm run dist:win   # Windows x64
```

---

## 訓練計畫

| 計畫 | 時長 |
|------|------|
| 基礎熱身 30分 | 30 min |
| 耐力提升 30分 | 30 min |
| 間歇訓練 60分 | 60 min |
| 節奏騎乘 60分 | 60 min |
| 甜蜜點訓練 60分 | 60 min |
| 自由騎乘 | 不限 |

距離摘要：0–80 m；達標約 40 m；≤10 m 危險；≤25 m 緊張；狗狀態 `chasing → retreating → resting → returning`。

---

## BLE

- FTMS Indoor Bike `0x1826`
- 主選單連線；斷線回模擬模式

---

## 歷史版本與開發歷程

### 歷史版本總覽

| 版本 | 日期 | 里程碑摘要 |
|------|------|------------|
| **v1.0** | 2026-06 | 規格定案、Electron + PixiJS 8 原型、主選單／訓練計畫 UI、初代騎士與柴犬、BLE FTMS 連線 |
| **v1.1** | 2026-07 | 追逐距離收斂手感調校、可變坡度路面與路線剖面小地圖 |
| **v1.2** | 2026-07 | 資料驅動主題系統上線（首波 `shiba` / `bear` / `godzilla` / `redlady`） |
| **v1.3** | 2026-08 | 全 12 套主題正式上線、GitHub Pages 網頁版部署、現代／復古雙風格隔離架構與全套 16-bit Retro v2 像素素材（`baf3223`） |
| **v2.0** | 2026-11 – 2026-12 | **Modern Mode 全面電影感視覺翻新（Phase 0–4）**：13 位角色全數重製（IK `CyclistRig` / `VehicleRig` / `CreatureSpriteActor`）、12 套台灣在地 6 層電影視差夜景、統一光影與粒子池、Tactical Night-Sport HUD、動態相機與音畫同步（`2261776`）；Retro Mode 與 BLE 核心 100% 保留 |

---

### 詳細開發歷程

#### v1.x 基礎與復古雙風格時期（2026-06 – 2026-08）

| 階段 | 版本 | 重點 |
|------|------|------|
| 0–5 | 1.0 | 規格、原型、UI、角色、BLE FTMS 室內騎行台串接 |
| 6–7 | 1.1 | 追逐手感、可變坡度與路線剖面 |
| 8 | 1.2 | 主題系統 `shiba`／`bear`／`godzilla`／`redlady` |
| 9 | 1.3 | 全 12 主題正式 sheet + 專屬背景（新增殭屍／外星人／砂石車／外送／阿嬤／救護／消防／海邊） |
| 9.1 | 1.3 | GitHub Pages 上線；修正 entry top-level await 與 Pixi chunk 死鎖（無限載入） |
| 9.2 | 1.3 | 追逐者透明底、幀座標與比例微調；README 截圖更新 |
| 9.3 | 1.3 | 現代／復古視覺隔離架構；16-bit 復古素材規格與全套像素景觀／角色實裝（`baf3223`） |

詳細早期日誌：[`docs/dev-log-2026-08-07.md`](docs/dev-log-2026-08-07.md)

#### v2.0 Modern Mode 視覺全面升級時期（2026-11 – 2026-12）

| 階段 | 日期 | Git Checkpoint | 重點 |
|------|------|----------------|------|
| **Phase 0–1** | 2026-11-27 | — | 全面技術／美術盤點、鎖定 *Stylized Cinematic Night-Ride 2D Illustration* Art Bible、建立 `visual/` 設計系統、13 角色統一 Manifest、4 級畫質與 Modern/Retro 嚴格隔離邊界 |
| **Phase 2A** | 2026-11-27 | `f024979` | 玩家騎士升級為 2-bone IK 拆件骨架 `CyclistRig`（60fps 連續踩踏、4 種狀態表情、動態主題 Rim Light 與雙層接觸陰影） |
| **Phase 2B** | 2026-11-27 | `db063e2` | Pilot 生物追逐者 `shiba` 升級為 8 幀奔跑 + 4 幀撲咬 `CreatureSpriteActor` |
| **Phase 2C** | 2026-11-27 | `cd66e4e` | Pilot 載具追逐者 `dumptruck` 升級為擬人化 `VehicleRig`（旋轉車輪、貨斗微震、警示燈、頭燈光錐與 24 槽排氣粒子池） |
| **Phase 3A–3B** | 2026-11-30 | `854cb18` / `f4e3a3d` | Batch A 載具升級：`firetruck`（5 部件＋紅藍警燈＋水砲後座力＋24 槽噴水柱粒子池）、`ambulance`（紅藍急診警燈） |
| **Phase 3C–3E** | 2026-11-30 – 12-01 | `9905dcb` / `5c3dff6` / `3a04112` | Batch B 生物升級：`bear`（修復白 V 胸毛與紅背心）、`alien`（異質反關節生物）、`godzilla`（`512×384` 完整長尾巨獸） |
| **Phase 3F–3H** | 2026-12-01 – 12-07 | `79a1494` / `a148bcb` / `3f36ce8` | Batch C 人形升級：`jiangshi`（僵硬跳躍＋黃符翻飛）、`foodpanda`（疾奔趕單）、`bikini`（自然 1:4.5 海濱跑者） |
| **Phase 3I–3J** | 2026-12-07 | `40e23d0` / `adb6e68` | 全新靈魂人設壓軸收官：`redlady`（粉紅淑女車 16 輻鏤空旋轉輪＋猛鬼索命伸爪）、`grandma`（酒紅電動助行車飆速競速＋追上比大倒讚唾棄騎士體力） |
| **Phase 4A** | 2026-12-08 | `3497756` | 建立 `ModernParallaxWorld` 6 層電影視差引擎與 `foodpanda` 台灣騎樓夜市 Pilot；徹底消除地平線黑帶斷層、月亮安全區定位、320px 等比例路燈與路面 dirty-check |
| **Phase 4B** | 2026-12-08 | `b824e8a` | 建立 `ModernVfxSystem`（固定容量 `ParticleContainer` 汗珠／揚塵／氛圍池、騎士動態頭尾燈、衝刺速度線、零重繪危險呼吸邊框）；以 `9.0 KB` 真透明 `sweat-sheet.png` 取代 `6.2 MB` 損壞檔 |
| **Phase 4C** | 2026-12-08 | `fd6c282` | Modern HUD 升級為 **Tactical Night-Sport Glassmorphism**（頂欄纖薄至 `76px`、新增時速 `KM/H` 卡與戰術狀態徽章、5 項 UI 元件全面 dirty-check、3 解析度響應式無重疊） |
| **Phase 4D** | 2026-12-08 | `07ce57b` | 建立 `CameraController`（路面與角色 1:1 同步微震零分離、危險微推鏡、衝刺前瞻構圖、暫停／結算平順歸零） |
| **Phase 4E** | 2026-12-08 | `d92b53d` | 建立單一共享 `AudioContext` `AudioManager`、8 種遊戲事件音畫同步、Modern HUD 靜音鍵與正式音效素材需求規格 |
| **Phase 4F** | 2026-12-08 – 12-09 | `4d52be5` / `2261776` | 全體 **12 / 12 套台灣在地 6 層電影視差夜景**全數完工（山海公路、霧林、霓虹都會、墓園、三合院、稻田、工地岩壁、騎樓夜市、紅磚老街、急診幹道、火場街道、月光海濱），全回歸測試 PASS |

詳細 v2 規格與驗收報告：[`docs/visual-overhaul/ART-BIBLE.md`](docs/visual-overhaul/ART-BIBLE.md) · [`PHASE-3-IMPLEMENTATION-REPORT.md`](docs/visual-overhaul/PHASE-3-IMPLEMENTATION-REPORT.md) · [`PHASE-4-IMPLEMENTATION-REPORT.md`](docs/visual-overhaul/PHASE-4-IMPLEMENTATION-REPORT.md)

### 早期原型

![早期原型](docs/screenshots/00-early-prototype.png)

### 核心模組

| 模組 | 職責 |
|------|------|
| `themes.ts` | 12 主題設定與 Modern/Retro 素材路由 |
| `chase-scene.ts` | 地形、動態路面、場景整合與主更新迴圈 |
| `game-state.ts` | 訓練計畫、功率距離平衡公式與追逐狀態機 |
| `hud.ts` | Tactical Night-Sport / Retro 雙風格訓練儀表板 |
| `visual/characters/` | 13 角色統一 Manifest、`CyclistRig`、`VehicleRig`、`CreatureSpriteActor` |
| `visual/environments/` | `ModernParallaxWorld` 12 主題 6 層電影視差與動態路燈 |
| `visual/effects/` | `ModernVfxSystem` 固定容量粒子池、主動光影與零重繪危險邊框 |
| `visual/modern/` | `CameraController`、`TerrainModel` 與 Modern/Retro 嚴格邊界 |
| `audio/audio-manager.ts` | 單一 `AudioContext` 音畫同步與音量持久化管理 |

---

## 開發備註

- 素材：`assets/*.png`、`assets/chaser-frames.json`
- 截圖：`docs/screenshots/`（可於本機 `npm run build:web` 後以 `?screen=chase&theme=<id>` 重拍）
- 規格草稿：`cycling-chase-game-prompt.md`
- **注意：** 渲染入口不可使用 top-level `await`（Vite 拆分 Pixi renderer chunk 時會與 entry 形成模組死鎖）

---

## 授權

私有專案／依專案擁有者約定使用。
