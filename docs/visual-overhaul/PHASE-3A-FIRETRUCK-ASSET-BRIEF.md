# PHASE 3A — Firetruck（Vehicle Rig）Asset Brief

> **建立日期**：2026-11-30  
> **角色 ID**：`firetruck`（Tier XL — 重型擬人化消防載具）  
> **技術路線**：`vehicle_rig`（重用並配置化擴充 Phase 2C `VehicleRig`：PixiJS v8 `Container + Pivot + Sprite` ＋ 紅藍交替警示燈 ＋ 固定容量 `ParticleContainer` 高壓噴水柱粒子池）  
> **風格基準**：嚴格對齊已鎖定之 Pilot A（Player Rider）、Pilot B（Shiba）與 Pilot C（Dumptruck）。

---

## 1. 視覺設計定位與風格一致性

- **正式畫風**：*Stylized Cinematic Night-Ride 2D Illustration*（精緻日美混合賽璐珞厚塗）。
- **線稿規格**：外輪廓採深暖褐／深靛墨線 `#1c120e`（粗細與 `dumptruck` 一致，**嚴禁死黑 `#000000`**），內部捲門縫線、金屬鉚釘、雲梯支架線為外輪廓 50%。
- **光影方向**：統一 **頂前方 35°–45° Key Light**（朝右行進，主光來自右上方），3 層賽璐珞陰影＋車漆清漆高光＋微幅夜間路面反光；車頂與雲梯上緣預留 `firetruck` 火場主題之 **烈焰橘紅 Rim Light**（`#f97316` / `#fb7185`）。
- **修正 Phase 0 痛點**：
  - 徹底淘汰舊版 `assets/firetruck.png` 的 **3/4 透視**、**2.89× 放大模糊**、**水花周圍黑藍色塊**、**雲梯撞穿 HUD** 與 **無擬人化表情分裂感**。

---

## 2. 角色造型與視角規格

### 2.1 視角
- **純 2D 側面視角（Side Profile）**，車頭朝 **右側（+X）** 前進。
- 允許 **≤ 8°–10° 極微厚度**，**嚴禁 3/4 透視**，前後輪胎為正圓。

### 2.2 台灣消防水箱／雲梯車特徵
- **車體配色（60-30-10）**：
  - 主車漆：經典消防鮮紅（`#dc2626` / `#b91c1c`）搭配白色反光條紋（`#f8fafc`）。
  - 側面裝備：銀灰鋁合金捲門（`#94a3b8` / `#64748b`）、金屬收合雲梯與梯架、厚重鍍鉻前保桿、側邊金屬踏板與水管接頭。
  - 車頂裝備：前側紅藍雙色警示排燈、車頂中前部**可微幅仰角震動的高壓水砲砲塔（Roof Water Cannon Turret）**（朝向右前方）。
- **擬人化眼神與表情（對齊 Dumptruck，Art Bible §2.5 鎖定）**：
  - **`CHASE`（常態追逐表情）**：擋風玻璃內自然融合熱血堅毅的發光琥珀／暖黃眼神與微鎖怒眉，車頭水箱護罩帶緊繃壓迫感。
  - **`AGGRESSIVE`（噴水逼近表情）**：眉骨壓低、眼神轉為熾熱橘紅高光、水箱護罩更具怒吼氣勢；同時啟動車頂高壓水砲噴水粒子池與紅藍急促爆閃（僅車頭眼神與光效變化，車身外輪廓 **IoU = `1.000000`**）。

---

## 3. 比例、尺寸與 HUD 安全區

- **體型級距**：**Tier XL**（安全遊戲區高度的 `68%–74%`）。
- **基準高度（`1280×760`）**：`targetDisplayHeight = 375 px`（由 `resolveTargetDisplayHeight('firetruck', safeArea)` 動態計算，確保車頂與雲梯最高點距離頂部 HUD 至少 `24 px`）。
- **寬高比（W / H）**：目標 `1.50 – 1.58`（≤ Tier XL 上限 `1.65`），Canonical Height 約 `460 px`。
- **前後輪直徑**：約佔車體高度 `32%–36%`，重型消防車深胎紋配銀紅輪圈，正圓居中。

---

## 4. 正式素材清單（`assets/characters/modern/firetruck/`）

| 檔名 | 預估尺寸 (px) | 格式 | 用途與校準要求 |
|---|---|---|---|
| `chassis_chase.png` | `~760 × 480` | PNG RGBA | 側面消防車體（`CHASE` 表情）＋側面捲門＋前保桿＋警燈座；四邊 ≥15px 透明安全留白、`green_spill = 0`。 |
| `chassis_aggressive.png` | `~760 × 480` | PNG RGBA | 與 `chassis_chase.png` 外輪廓 **IoU = `1.000000`**，僅局部強化熾熱怒眉眼神與高壓逼近表情。 |
| `turret_ladder.png` | `~440 × 180` | PNG RGBA | 車頂收合雲梯與高壓水砲砲塔模組（掛於 `bodyPivot` 上方，行駛與噴水時具微幅後座力震動）。 |
| `wheel.png` | `256 × 256` | PNG RGBA | 單顆正圓消防車重型輪胎＋銀色鋼圈，質心誤差 `< 1px`，前後輪共用同一張貼圖旋轉。 |
| `water_spray.png` | `128 × 128` | PNG RGBA | 手繪賽璐珞風格半透明亮白／青藍高壓水花飛沫貼圖（供 PixiJS v8 `ParticleContainer` 噴水柱回收池使用，四邊 ≥20px 留白，無任何黑塊光暈）。 |

---

## 5. VehicleRig 擴充設計（零破壞 Dumptruck）

在 `src/renderer/game/visual/characters/rig/vehicle-rig.ts` 中新增泛用配置介面 `VehicleRigProfile`：
1. `dumptruck` 沿用預設 `DUMPTRUCK_VEHICLE_PROFILE`（100% 保留原有行為與座標，零修改）。
2. `firetruck` 使用 `FIRETRUCK_VEHICLE_PROFILE`：
   - **車頂模組**：`topAttachment` 掛載 `turret_ladder.png`，`AGGRESSIVE` 噴水時具微幅後座力震動。
   - **雙色紅藍警燈**：`beaconMode: 'red_blue_alternating'`（紅 `#ef4444` 與藍 `#3b82f6` 交替閃爍，`AGGRESSIVE` 時頻率加倍）。
   - **高壓噴水柱粒子池**：`particleMode: 'water_cannon'`，重用 24 槽固定容量 `PIXI.ParticleContainer`：
     - `CHASE` 狀態：水砲待機（不亂噴或僅極微弱水霧）。
     - `AGGRESSIVE` 狀態（對應既有 `showAtk`）：自車頂水砲噴嘴向前上方拋物線高速噴射高壓水柱與飛沫，受重力微彎並淡出，嚴格遵守 4 級畫質上限（`ULTRA: 24` / `HIGH: 16` / `BALANCED: 8` / `PERFORMANCE: 0`）。
3. **Modern / Retro 隔離**：僅於 `sessionStyle === 'modern' && chaseTheme.id === 'firetruck'` 啟用；Retro Mode 繼續使用 `assets/retro/chasers/firetruck.png`。
