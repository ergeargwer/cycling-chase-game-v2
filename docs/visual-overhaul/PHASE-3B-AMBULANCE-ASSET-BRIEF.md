# PHASE 3B — Ambulance（Vehicle Rig）Asset Brief

> **建立日期**：2026-11-30  
> **角色 ID**：`ambulance`（Tier XL — 緊急擬人化救護載具）  
> **技術路線**：`vehicle_rig`（直接重用已配置化之 `VehicleRig`：PixiJS v8 `Container + Pivot + Sprite` ＋ 紅藍雙色交替緊急警燈 ＋ 雙輪同步旋轉 ＋ Additive 頭燈光錐，零新增類別）  
> **風格基準**：嚴格對齊已驗收之 Pilot A（Rider）、Pilot B（Shiba）、Pilot C（Dumptruck）與 Phase 3A（Firetruck）。

---

## 1. 視覺定位與造型規格

- **正式畫風**：*Stylized Cinematic Night-Ride 2D Illustration*（日美混合精緻賽璐珞厚塗）。
- **線稿規格**：外輪廓採深靛墨線 `#121426`（呼應冷白急診幹道主題，**嚴禁死黑 `#000000`**），內部車門縫線、側窗框與反光條線為外輪廓 50%。
- **光影方向**：統一 **頂前方 35°–45° Key Light**（朝右行進），白色車漆須保留清晰冷藍灰陰影層次（`#cbd5e1` / `#94a3b8`），避免純白過曝或被去背誤殺。
- **視角**：**純 2D 側面視角（Side Profile）**，車頭朝 **右側（+X）**，嚴禁 3/4 透視，前後輪為正圓。
- **台灣救護車視覺特徵**：
  - 高頂廂型救護車輪廓（類似台灣常見 VW T6 / Ford Transit / Benz Sprinter 急診救護車比例，寬高比 `~1.50`）。
  - 潔白車身（`#f1f5f9`）搭配醒目鮮紅橫向反光條（`#ef4444`）、車身中側大型鮮紅十字標誌（Red Cross）與急診側窗細節。
  - 車頂前方寬幅紅藍雙色緊急爆閃警燈排（Lightbar），車尾頂端保留小型警示尾燈。
  - **擬人化眼神（對齊 Dumptruck & Firetruck）**：
    - `CHASE`：駕駛室前側窗內自然融入急迫專注的發光琥珀／暖金眼神與微鎖眉骨。
    - `AGGRESSIVE`（對應既有 `showAtk`）：眼神轉為熾熱橘紅高光、眉骨壓低、紅藍警燈與前頭燈全亮爆閃（外輪廓 **IoU = `1.000000`**，徹底消除舊版 Attack 幀高從 137px 驟跳至 176px 的整車變形 Bug）。

---

## 2. 比例與 HUD 安全區

- **體型級距**：**Tier XL**，`targetDisplayHeight = 355 px`（760p 基準，低於舊版 `400 px` 並徹底消除 2.92× 放大模糊）。
- **寬高比**：目標 `1.48 – 1.55`（≤ Tier XL 上限 `1.65`），Canonical Height `460 px`。

---

## 3. 正式素材清單（`assets/characters/modern/ambulance/`）

| 檔名 | 預估尺寸 (px) | 格式 | 用途與校準要求 |
|---|---|---|---|
| `chassis_chase.png` | `~780 × 492` | PNG RGBA | 側面救護車體（`CHASE` 表情），輪拱完全鏤空分離，四邊 ≥16px 安全留白、`green_spill = 0`。 |
| `chassis_aggressive.png` | `~780 × 492` | PNG RGBA | 與 `chassis_chase.png` 外輪廓 **IoU = `1.000000`**，僅強化急迫熾熱眼神、爆閃紅藍警燈與亮頭燈。 |
| `wheel.png` | `256 × 256` | PNG RGBA | 單顆正圓救護車輪胎＋銀灰多輻鋁圈，質心誤差 `< 1px`，前後輪共用同一張貼圖旋轉。 |

---

## 4. VehicleRig 配置

- 直接重用 `VehicleRig`，新增 `AMBULANCE_MODERN_PARTS` 與 `AMBULANCE_LAYOUT`：
  - `beaconMode: 'red_blue_alternating'`（紅 `#ef4444` 與藍 `#3b82f6` 交替爆閃，並投射夜間感急診光暈）
  - `particleMode: 'none'`（救護車不排黑煙亦不噴水，乾淨俐落）
  - `attachmentMode: 'none'`（一體化高頂車身，僅保留車身避震微振＋高速輪轉＋紅藍警燈＋遠光燈）
- **Modern / Retro 隔離**：僅於 `sessionStyle === 'modern' && chaseTheme.id === 'ambulance'` 啟用；Retro Mode 繼續使用 `assets/retro/chasers/ambulance.png`。
