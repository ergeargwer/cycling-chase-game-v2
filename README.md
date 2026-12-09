# 🚴 智慧騎行 · 追逐模式（Cycling Chase Game v2）

> **踩訓練台不再盯著冰冷數字發呆！維持目標瓦數，在台灣夜色街頭甩開 12 位奇葩追逐者！**

支援 **BLE FTMS 智慧騎行台** 即時讀取功率（Watts）、踏頻（RPM）與心率（BPM）——只要功率達標就能拉開安全距離；一偷懶掉瓦，後方追逐者立刻貼近壓迫、觸發脈衝危險警示與衝刺演出！

<p align="center">
  <a href="https://ergeargwer.github.io/cycling-chase-game-v2/">
    <img src="docs/screenshots/v2-live-shiba.png" alt="Cycling Chase Game v2 實機畫面 — 深夜台灣山海公路柴犬追逐" width="900" />
  </a>
</p>

<p align="center">
  <a href="https://ergeargwer.github.io/cycling-chase-game-v2/"><strong>🔥 立即免費線上試玩（免安裝・瀏覽器 3 秒開騎）</strong></a>
  &nbsp;·&nbsp;
  <a href="#-連接智慧騎行台-ble-ftms"><strong>📡 連接智慧騎行台</strong></a>
  &nbsp;·&nbsp;
  <a href="#-12-位台灣在地追逐者與電影感夜景"><strong>🌆 12 套台灣夜景主題</strong></a>
</p>

---

## 🎯 為什麼訓練台車友會愛上這款遊戲？

- **⚡ 瓦數就是你的求生速度**：不是純計時器——功率 ≥ 目標瓦數拉開距離，掉瓦立刻被追上！自然逼出穩定輸出與間歇衝刺。
- **📡 原生支援 BLE FTMS 智慧訓練台**：相容標準 `FTMS Indoor Bike (0x1826)`（Wahoo / Tacx / Elite / Magene / Xplova 等），即時同步功率、踏頻與心率；沒連訓練台也能用**模擬模式**隨時試玩。
- **📊 專業碼表級 Tactical Night-Sport HUD**：纖薄夜間毛玻璃儀表板，遠距一眼看清 **完成率環、即時瓦數、目標瓦數、時速、踏頻、心率、坡度剖面與追趕距離**，絕不遮擋騎乘視野。
- **🌆 12 套台灣在地 6 層電影視差夜景**：從深夜山海公路、騎樓夜市、懷舊紅磚老街、霧林、三合院到月光海濱，每次訓練都能換風景。
- **🎮 現代電影版 × 16-bit 復古像素雙風格**：自由切換 v2 電影感 2D 插畫版（支援 4 級畫質）或經典 16-bit 復古像素＋CRT 掃描線模式。
- **🍓 輕量跨平台**：專為 **Windows 桌面** 與 **Raspberry Pi 5（ARM64 客廳訓練台小主機）** 打造，也提供免安裝網頁試玩版。

---

## 🔥 立即線上試玩（免訓練台即可體驗）

> **線上試玩主頁：https://ergeargwer.github.io/cycling-chase-game-v2/**
> *（瀏覽器版採用模擬功率模式；如需連接實體藍牙訓練台，請使用本機 Electron 桌面版）*

| 直接開騎精選主題 | 特色亮點 | 立即體驗 |
|---|---|---|
| 🐕 **柴犬 · 深夜山海公路** | 經典暴衝柴犬＋海濱護欄與高大路燈 | [點此開騎](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=shiba&style=modern) |
| 🛵 **電動助行車阿嬤 · 懷舊紅磚老街** | 阿嬤開代步車飆速超車，追上還對你**比大倒讚**唾棄體力！ | [點此開騎](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=grandma&style=modern) |
| 👻 **紅衣小姐 · 台灣夜間墓園** | 騎著可愛粉紅淑女車的猛鬼索命反差恐怖感 | [點此開騎](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=redlady&style=modern) |
| 🐼 **趕單外送員 · 台灣騎樓夜市** | 霓虹騎樓街景＋60fps 疾奔攔截 | [點此開騎](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=foodpanda&style=modern) |
| 🕹️ **16-bit 復古像素模式** | 硬邊像素多層視差＋復古 CRT 掃描線 | [點此開騎](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=shiba&style=retro) |

---

## 🌆 12 位台灣在地追逐者與電影感夜景

<p align="center">
  <img src="docs/visual-overhaul/previews/env-stage6-12themes-collage.png" alt="全體 12 套台灣在地 6 層電影視差夜景" width="900" />
</p>

| ID | 追逐者 | 專屬台灣夜景 | 立即試玩 |
|---|---|---|---|
| `shiba` | 🐕 柴犬 | 深夜山海公路 | [開啟](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=shiba&style=modern) |
| `bear` | 🐻 台灣黑熊 | 高山針葉霧林 | [開啟](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=bear&style=modern) |
| `godzilla` | 🦖 哥吉拉 | 靛紫霓虹都會 | [開啟](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=godzilla&style=modern) |
| `redlady` | 👻 紅衣長髮小姐（粉紅淑女車） | 濕冷台灣墓園 | [開啟](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=redlady&style=modern) |
| `jiangshi` | 🧟 跳殭屍 | 廢棄燕尾三合院 | [開啟](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=jiangshi&style=modern) |
| `alien` | 👽 外星人 | 深夜稻田農路 | [開啟](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=alien&style=modern) |
| `dumptruck` | 🚛 擬人化砂石車 | 山路工地岩壁 | [開啟](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=dumptruck&style=modern) |
| `foodpanda` | 🐼 外送員 | 市區騎樓夜市 | [開啟](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=foodpanda&style=modern) |
| `grandma` | 🛵 電動助行車阿嬤（比倒讚） | 懷舊紅磚老街 | [開啟](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=grandma&style=modern) |
| `ambulance` | 🚑 擬人化救護車 | 醫院急診幹道 | [開啟](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=ambulance&style=modern) |
| `firetruck` | 🚒 擬人化消防車（高壓水柱） | 濃煙火場街道 | [開啟](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=firetruck&style=modern) |
| `bikini` | 🏃 海濱運動跑者 | 月光海濱河岸 | [開啟](https://ergeargwer.github.io/cycling-chase-game-v2/?screen=chase&theme=bikini&style=modern) |

<details>
<summary>🎨 展開查看全部 13 位重製角色與 HUD／特效預覽</summary>

### 玩家騎士（2-Bone IK 連續踩踏骨架）
![v2 玩家騎士](docs/visual-overhaul/previews/pilot-a-rider-poses.png)

### 全體 12 位追逐者（一般追逐 vs 逼近攻擊雙狀態）
| `shiba` 柴犬 | `bear` 台灣黑熊 | `godzilla` 哥吉拉 |
|:---:|:---:|:---:|
| ![柴犬](docs/visual-overhaul/previews/pilot-b-shiba-overview.png) | ![黑熊](docs/visual-overhaul/previews/bear-poses.png) | ![哥吉拉](docs/visual-overhaul/previews/godzilla-poses.png) |

| `redlady` 紅衣小姐 | `jiangshi` 跳殭屍 | `alien` 外星人 |
|:---:|:---:|:---:|
| ![紅衣小姐](docs/visual-overhaul/previews/redlady-poses.png) | ![跳殭屍](docs/visual-overhaul/previews/jiangshi-poses.png) | ![外星人](docs/visual-overhaul/previews/alien-poses.png) |

| `dumptruck` 砂石車 | `foodpanda` 外送員 | `grandma` 助行車阿嬤 |
|:---:|:---:|:---:|
| ![砂石車](docs/visual-overhaul/previews/pilot-c-dumptruck-poses.png) | ![外送員](docs/visual-overhaul/previews/foodpanda-poses.png) | ![阿嬤](docs/visual-overhaul/previews/grandma-poses.png) |

| `ambulance` 救護車 | `firetruck` 消防車 | `bikini` 海濱跑者 |
|:---:|:---:|:---:|
| ![救護車](docs/visual-overhaul/previews/ambulance-poses.png) | ![消防車](docs/visual-overhaul/previews/firetruck-poses.png) | ![海濱跑者](docs/visual-overhaul/previews/bikini-poses.png) |

</details>

---

## 🏋️ 內建 6 套結構化課表

| 訓練計畫 | 時長 | 適合情境 |
|---|---|---|
| 基礎熱身 30分 | 30 min | 輕鬆恢復、日常熱身 |
| 耐力提升 30分 | 30 min | 有氧區間穩定輸出 |
| 間歇訓練 60分 | 60 min | 高低瓦數反覆拉扯、最容易觸發衝刺演出 |
| 節奏騎乘 60分 | 60 min | Tempo 穩定耐力訓練 |
| 甜蜜點訓練 60分 | 60 min | Sweet Spot 效率提升 FTP |
| 自由騎乘 | 不限 | 隨興踩踏、想騎多久就騎多久 |

- **玩法機制**：距離範圍 `0–80 m`（達標穩定約 `40 m`，`≤25 m` 進入緊張冒汗，`≤10 m` 觸發危險紅光與鏡頭推近）；追逐者會進入 `chasing → retreating → resting → returning` 節奏循環，讓長課表更有起伏。
- **快捷鍵**：`Space` / `P` 暫停或繼續、`Esc` 暫停／返回主選單。

---

## 📡 連接智慧騎行台（BLE FTMS）與本機安裝

- **支援協議**：藍牙 `FTMS Indoor Bike (0x1826)`，於主選單一鍵掃描配對；斷線自動安全退回模擬模式不中斷訓練。
- **系統需求**：Node.js 22+、支援藍牙之 Windows / Linux / Raspberry Pi 5。

```bash
git clone https://github.com/ergeargwer/cycling-chase-game-v2.git
cd cycling-chase-game-v2
npm install

# 啟動 Electron 桌面版（支援藍牙 BLE 訓練台）
npm run dev

# 僅開瀏覽器模擬版
npm run dev:web
```

打包桌面安裝檔：
```bash
npm run dist:win   # Windows x64
npm run dist:pi    # Raspberry Pi 5 (Linux arm64 AppImage)
```

---

<details>
<summary>📜 歷史版本、技術架構與開發歷程（v1.0 – v2.0）</summary>

### 歷史版本摘要
- **v2.0（2026-11 – 12）**：Modern Mode 全面電影感視覺重製（Phase 0–4：`2261776` / `45e7345`）— 13 位角色全數重製並校準比例、12 套台灣在地 6 層電影視差夜景、固定容量粒子池與動態光影、Tactical Night-Sport HUD、統一世界動態相機與單一 `AudioContext` 音畫同步；完整保留 Retro 16-bit 模式。
- **v1.3（2026-08）**：全 12 主題上線、GitHub Pages 網頁版、現代／復古雙風格隔離架構與 16-bit 復古像素素材（`baf3223`；舊版保留於 [cycling-chase-game](https://ergeargwer.github.io/cycling-chase-game/)）。
- **v1.0 – v1.2（2026-06 – 07）**：Electron + PixiJS 8 原型、BLE FTMS 連線、坡度剖面與資料驅動主題系統。

### 技術棧與關鍵文件
- **技術棧**：Electron 32 · PixiJS 8 · TypeScript · Vite 6 · `@abandonware/noble`（BLE）
- **規格與報告**：[`ART-BIBLE.md`](docs/visual-overhaul/ART-BIBLE.md) · [`PHASE-3-IMPLEMENTATION-REPORT.md`](docs/visual-overhaul/PHASE-3-IMPLEMENTATION-REPORT.md) · [`PHASE-4-IMPLEMENTATION-REPORT.md`](docs/visual-overhaul/PHASE-4-IMPLEMENTATION-REPORT.md) · [`docs/retro-asset-spec.md`](docs/retro-asset-spec.md)

</details>

---

## 授權

依專案擁有者約定使用。歡迎所有室內訓練台車友試玩與回饋！
