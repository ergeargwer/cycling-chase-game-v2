# PILOT C — Dumptruck（Vehicle Rig）Asset Brief & Technical Readiness

> **建立日期**：2026-11-27  
> **角色 ID**：`dumptruck`（Tier XL — 重型擬人化載具）  
> **技術路線**：`vehicle_rig`（PixiJS v8 `Container + Pivot + Sprite` ＋ `ParticleContainer` 排氣煙霧回收池 ＋ Additive 燈光）  
> **目前狀態**：**`AWAITING ART ASSETS`**（因圖像生成模型 `gemini-3.1-flash-image` 額度暫達上限 `429 RESOURCE_EXHAUSTED`，本階段嚴禁使用低品質 placeholder 假裝完成；待額度恢復或提供正式原稿後再展開正式整合與驗收）。

---

## 1. 視覺定位與既有 Pilot A / B 風格對齊

為確保 **Rider（Pilot A）**、**Shiba（Pilot B）** 與 **Dumptruck（Pilot C）** 看起來 100% 屬於同一款商業獨立遊戲，本角色強制繼承已驗收通過的視覺基準：

- **畫風**：*Stylized Cinematic Night-Ride 2D Illustration*（日美混合精緻賽璐珞厚塗，對齊 `pilot-a-rider-poses.png` 與 `pilot-b-shiba-run-8f.png`）。
- **線稿規格**：外輪廓採深暖褐／深靛墨線 `#1c120e`（約 `3.5–4.5px @ 512px`，**禁死黑 `#000000`**），內部結構與車身鉚釘／刮痕線為外輪廓 50%。
- **光影方向**：統一 **頂前方 35°–45° Key Light**（角色朝右行進，光源自右上方打下），3 層賽璐珞陰影＋微幅柔和漸層；車頂與貨斗上緣預留動態主題 **琥珀／工地橙 Rim Light**（`#fbbf24` / `#f97316`）承接面。
- **修正 Phase 0 既有痛點**：
  - 徹底淘汰現行 `assets/dumptruck.png` 的 **3/4 斜前方透視**、**2.87× 放大模糊**、**`displayHeight: 520` 撞穿頂部 HUD** 與 **右前輪去背缺口**。

---

## 2. 角色造型與視角規範

### 2.1 視角（嚴格側面 2D）
- **純側面 2D 視角（Side Profile）**，車頭朝 **右側（+X）** 前進。
- 允許 **≤ 10° 極微立體厚度**（僅用於微露擋風玻璃前緣與車頭燈厚度），**嚴禁 3/4 透視**，前後輪胎必須為**正圓形**。

### 2.2 台灣道路砂石車特徵
- **車頭（Cabin）**：台灣常見重型平頭／微凸頭工程砂石車駕駛室（類似 Fuso / Hino 工程車比例），厚重金屬防撞保桿、側邊大後視鏡、車頂 4 顆警示排燈、側邊直立排氣煙囪管。
- **貨斗（Dump Bed）**：粗獷鉚釘鋼板傾卸斗（帶泥塵與磨損刮痕質感），滿載立體深灰／褐灰砂石堆（砂石堆頂點需控制在安全高度內，絕不凸出過高撞進 HUD）。
- **配色（60-30-10）**：主體車漆為粗獷工程橘黃／琥珀黃（`#d97706` / `#ea580c`），搭配深鐵灰底盤與貨斗下緣（`#334155` / `#57534e`），發光焦點為暖白／琥珀頭燈與紅橙警示燈（`#fbbf24` / `#ef4444`）。

### 2.3 擬人化眼神與表情設計（鎖定決策）
- 擋風玻璃側角／側窗內融入**自然嵌合的兇猛擬人眼神**（非廉價貼紙感，眼神隨玻璃反光與車頭線條一體成型）：
  - **`CHASE`（常態追逐表情）**：壓低眉骨、銳利發光琥珀雙眼緊盯前方騎士、水箱護罩／前保桿隱約呈現緊咬壓迫感。
  - **`AGGRESSIVE`（危險／逼近表情）**：眉骨更深鎖、瞳孔亮橘強化、水箱進氣口張開露齒怒吼壓迫感（僅車頭表情區域切換，車身與底盤 100% 固定零閃爍）。

---

## 3. 比例、尺寸與 HUD 安全區規範

嚴格透過 Phase 1 `computeSafePlayArea`、`computeCharacterDisplayHeight`、`computeSafeLabelY` 計算，**禁止在角色內寫死固定像素高度**：

- **體型級距**：**Tier XL**（安全遊戲區高度的 **68% – 74%**）。
- **基準高度（`1280×760` 視窗）**：
  - `safePlayHeight ≈ 488 px`
  - `targetDisplayHeight = 365–380 px`（目前 `character-manifest.ts` 設定為 `380 px`，於 760p 下嚴格低於頂部 HUD 時間軸至少 `24 px` 安全邊距）。
  - 跨解析度實測目標高：`900×600` → ~`275 px`；`1280×760` → ~`375–380 px`；`1920×1080` → ~`560 px`。
- **寬高比（W / H）**：目標 **`1.45 – 1.55`**（嚴格 ≤ Tier XL 上限 `1.65`），Canonical Space 建議 `720 × 460 px`（原點 `(0, 0)` 位於前後輪觸地線中點，等同 `anchor(0.5, 1.0)`）。
- **車頭、貨斗與輪胎比例**：
  - 駕駛室長度約佔總車長 **32%**，貨斗約佔 **64%**，底盤間隙 **4%**。
  - 前後輪直徑一致，約佔總車高 **34%–38%**（粗獷重型越野胎紋＋金屬鋼圈，正圓居中，旋轉無偏心抖動）。

---

## 4. Vehicle Rig 拆件與素材清單（`assets/characters/modern/dumptruck/`）

以下為待圖像生成額度恢復後需產出的正式素材清單（**嚴禁未生成前以 placeholder 替代**）：

| 檔案名稱 | 目標尺寸 (px) | 類型 | 拆件用途與技術要求 |
|---|---|---|---|
| `chassis_chase.png` | `720 × 420` | RGBA PNG | 完整側面駕駛室（`CHASE` 追逐表情）＋底盤＋保桿＋後視鏡＋排氣管＋擋泥板；**不含輪胎、不含貨斗（或與貨斗分離）**；輪拱內部完全鏤空透明。 |
| `chassis_aggressive.png` | `720 × 420` | RGBA PNG | 與 `chassis_chase.png` **車體輪廓 100% 像素對齊**，僅局部重繪駕駛室眼神與保桿怒吼表情（`AGGRESSIVE` 狀態），杜絕切換閃爍。 |
| `dump_bed.png` | `512 × 320` | RGBA PNG | 獨立鋼板貨斗＋滿載砂石堆，掛載於底盤樞紐點，支援行駛微幅獨立顛簸與 `AGGRESSIVE` 時微幅晃動。 |
| `wheel.png` | `256 × 256` | RGBA PNG | 單顆正圓重型越野卡車輪胎（厚胎紋＋深凹鋼圈＋螺帽細節），圓心精確對齊 `128, 128`；前後雙輪（或雙後軸三輪）共用同一張貼圖零重複 VRAM。 |
| `smoke_puff.png` | `96 × 96` | RGBA PNG | 柔和手繪賽璐珞風格半透明黑灰排氣煙團（單張供 PixiJS v8 `ParticleContainer` 粒子池旋轉／放大／淡出重用）。 |

### 透明背景與去背硬性標準
- 全部素材必須為真正 `RGBA PNG`，綠幕去背＋Despill 確保 **`green_spill = 0`**。
- **嚴禁**假棋盤格、黑色輪拱殘影、白色光暈毛邊、車輪裁切或底盤穿孔。
- 產出後必須同步建立 3 張視覺檢核圖（`pilot-c-dumptruck-parts.png`、`pilot-c-dumptruck-poses.png`、概念原稿）並經目視驗收通過才合入。

---

## 5. 可直接使用的 AI Image Generation Prompts（待額度恢復後使用）

### Prompt 1 — Hero Reference（鎖定造型與風格）
```text
Stylized cinematic 2D game illustration, refined Japanese-Western cel-shading with soft gradients
matching Streets of Rage 4 and Hi-Fi RUSH art direction.
Subject: A menacing anthropomorphic Taiwanese heavy gravel dump truck, STRICTLY pure 2D side-profile
view facing RIGHT (zero 3/4 perspective, maximum 8-degree depth).
Details: Rugged amber-orange cab (#d97706) with angry expressive glowing amber eyes naturally integrated
into the side-front windshield and fierce metallic grille, steel front bumper, roof amber-red warning
beacon bar, vertical chrome exhaust stack behind cab, heavy riveted steel dump bed heaped with dark
gray gravel rocks, thick rugged round heavy-duty truck tires.
Art specs: Crisp dark warm-brown ink outer outline (#1c120e), thinner inner panel/rivet lines,
3-step cel shading with top-front 40-degree key light, subtle warm amber rim light along roof and bed.
Background: Completely flat, solid, uniform bright neon chroma-key green (#00FF00), ZERO drop shadow,
ZERO ground line, ZERO text, ZERO watermarks, generous empty green margin around the entire truck.
```

### Prompt 2 — Modular Vehicle Parts Sheet（去輪車體＋獨立貨斗＋正圓輪胎）
```text
2D game modular vehicle parts sheet on a completely flat, solid, uniform bright neon chroma-key green
background (#00FF00), ZERO shadows, ZERO text, ZERO grid lines.
Matching exact art style of the Taiwanese anthropomorphic gravel dump truck (pure 2D side profile facing RIGHT):
1. TOP-LEFT: Truck CAB & CHASSIS ONLY (no tires, clean empty circular wheel arches, angry chasing eyes
   in windshield, vertical exhaust pipe, roof warning light bar).
2. BOTTOM-LEFT: Standalone STEEL DUMP BED filled with gravel rocks (pure side view, clean bottom edge).
3. RIGHT: One standalone HEAVY-DUTY TRUCK TIRE & WHEEL (strictly perfect circle side view, thick rubber
   treads, deep metallic rim with lug nuts).
Crisp dark warm-brown ink outline (#1c120e), 3-step cel shading, top-front 40-degree key light.
```

---

## 6. Vehicle Rig 技術架構與效能設計

將於 `src/renderer/game/visual/characters/rig/vehicle-rig.ts` 實作 `VehicleRig implements ModernCharacterActor`：

1. **元件層級（零每幀新建物件）**：
   - `shadowLayer`：雙層橢圓接觸陰影（依 `quality.enableDynamicShadows` 控制）。
   - `bodyPivot`（微震容器）：
     - `dumpBedSprite`（獨立相位微幅彈跳，呈現滿載砂石重量感）
     - `chassisChaseSprite` / `chassisAggressiveSprite`（僅切換 `visible`，零體積跳動）
     - `headlightCone`（Additive 三層暖白長距離遠光光錐）
     - `beaconGlow`（車頂紅／琥珀交替閃爍光暈，`blendMode = 'add'`）
   - `wheelLayer`：`rearWheelSprite`（或雙後輪）＋ `frontWheelSprite`，依 `roadSpeedPxPerSec / worldWheelRadius` 連續旋轉。
   - `exhaustPool`（**PixiJS v8 `PIXI.ParticleContainer` + `PIXI.Particle` 固定容量回收池**）：
     - `ULTRA`：上限 24 顆粒子
     - `HIGH`：上限 16 顆粒子
     - `BALANCED`：上限 8 顆粒子
     - `PERFORMANCE`：停用排氣煙霧與遠光光錐，僅保留車體、輪轉與核心閃燈
2. **動畫狀態（嚴格沿用既有觸發條件，不改玩法）**：
   - `CHASE`：低頻沉重引擎微震（`±1.5px`）、連續輪轉、低頻排氣黑煙、穩定遠光燈。
   - `AGGRESSIVE`（對應既有 `showAtk` 條件）：切換怒吼車頭表情、引擎震幅與頻率提升（`±3.0px`）、警示燈快閃、排氣煙霧頻率提升、貨斗輕微抖動。
3. **Modern / Retro 嚴格隔離**：
   - 僅於 `sessionStyle === 'modern' && chaseTheme.id === 'dumptruck'` 時載入 `VehicleRig`；Retro Mode 繼續使用 `assets/retro/chasers/dumptruck.png` 與原像素邏輯。
   - 若任何 Modern 拆件載入失敗，自動安全回落既有 `assets/dumptruck.png`。
