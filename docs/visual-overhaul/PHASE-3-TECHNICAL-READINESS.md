# PHASE 3 — Remaining Chasers Technical Readiness

> **建立日期**：2026-11-30  
> **前置基線**：Phase 2 三個基準角色已全數驗收並建立獨立 Git Checkpoint：  
> - `f024979` — `Phase 2A - Rider Cyclist Rig`  
> - `db063e2` — `Phase 2B - Shiba Creature Animation`  
> - `cd66e4e` — `Phase 2C - Dumptruck Vehicle Rig`  
> **範圍**：剩餘 10 隻現代模式追逐者（`firetruck`, `ambulance`, `bear`, `alien`, `godzilla`, `jiangshi`, `foodpanda`, `bikini`, `redlady`, `grandma`）。  
> **嚴格不修改**：Player Rider、`shiba`、`dumptruck`、12 套背景、HUD 整體設計、核心玩法、BLE／訓練計算、Retro Mode。

---

## 1. 10 隻追逐者素材現況與原始／顯示尺寸盤點

以下數據直接來自 `src/renderer/game/visual/characters/character-manifest.ts` 與 `docs/visual-overhaul/CHARACTER-INVENTORY.md`：

| 角色 ID | Phase 0 評分 | 現有素材檔 | Sheet 尺寸 | 單格平均尺寸 (px) | 舊版顯示高 | 放大倍率 | Art Bible 級距 / 目標高 (760p) | 主要既有缺陷 |
|---|---:|---|---|---|---|---:|---|---|
| `firetruck` | 5.0/10 | `assets/firetruck.png` | `1320×398` | `204×152` (Run) / `220×181` (Atk) | `440 px` | **2.89×** | **Tier XL / `375 px`** | 3/4 透視、2.89× 模糊、水柱周圍巨大黑藍塊、雲梯撞穿 HUD、缺擬人化眼神、Attack 3 幀不連貫 |
| `ambulance` | 5.8/10 | `assets/ambulance.png` | `1320×398` | `200×137` (Run) / `213×158` (Atk) | `400 px` | **2.92×** | **Tier XL / `355 px`** | 全場最糊 2.92×、3/4 透視、Attack 幀高驟變 (137→176px) 導致整車跳高 |
| `bear` | 3.5/10 | `assets/bear.png` | `1320×398` | `161×188` (Run) / `176×196` (Atk) | `380 px` | **2.02×** | **Tier L / `330 px`** | **全場最低分**：胸前淺色 V 字毛被挖空破洞、Run 第 5–6 格紅背心突然閃爍、輪內實心黑圓、假靜止 |
| `alien` | 4.7/10 | `assets/alien.png` | `1320×398` | `192×190` (Run) / `205×184` (Atk) | `290 px` | **1.52×** | **Tier M / `270 px`** | Attack 幀車輪底部遭截斷、手臂與龍頭間大片黑膜殘留、輪內黑塊、假靜止 |
| `godzilla` | 5.5/10 | `assets/godzilla.png` | `1320×398` | `202×187` (Run) / `218×185` (Atk) | `400 px` | **2.14×** | **Tier L / `345 px`** | 2.14× 模糊、頂部逼近 HUD、Run 2–6 幀靜止、Attack 第 4 幀遭遺棄、Attack 車輪壓扁變形 |
| `jiangshi` | 5.5/10 | `assets/jiangshi.png` | `1320×398` | `186×187` (Run) / `192×186` (Atk) | `300 px` | **1.60×** | **Tier M / `280 px`** | 輪內與車架全黑、缺清朝官帽剪影弱、Run 靜止、Attack 僅換臉不動身體 |
| `foodpanda` | 5.8/10 | `assets/foodpanda.png` | `1320×398` | `200×188` (Run) / `199×183` (Atk) | `360 px` | **1.91×** | **Tier M / `280 px`** | 比例過大（大於騎士）、輪內與底盤大塊黑底、底部 1px 黑地線、Attack 第 3 格驟降跳動 |
| `bikini` | 5.7/10 | `assets/bikini.png` | `1320×398` | `207×196` (Run) / `207×191` (Atk) | `340 px` | **1.73×** | **Tier M / `275 px`** | 底部留白不齊（上下跳動 ~10px）、輪內與手臂下大片黑塊、頭身比與騎士分裂、假靜止 |
| `redlady` | 6.0/10 | `assets/redlady.png` | `1320×398` | `189×187` (Run) / `190×188` (Atk) | `300 px` | **1.60×** | **Tier M / `275 px`** | 車架與兩輪內部實心黑塊、Run 靜止、缺長髮流暢飄動與踩踏動態 |
| `grandma` | 6.5/10 | `assets/grandma.png` | `1320×398` | `204×190` (Run) / `204×191` (Atk) | `295 px` | **1.55×** | **Tier M / `270 px`** | 輪內與車架殘黑、Run 6 幀完全靜止未踩踏（原人設斗笠＋載菜三輪車與暴氣表情極佳，須完整保留） |

---

## 2. 現有動畫與缺失動畫盤點

- **觸發條件（嚴格沿用，絕不修改）**：`chase-scene.ts` 以單一布林 `showAtk = isDanger || dogState === 'returning' || (dogState === 'chasing' && isNervous && distance < 18)` 切換常態（Run / Chase）與攻擊（Attack / Aggressive）。
- **現有問題**：10 隻追逐者的舊版素材皆為「6 格靜止 Run + 3 格不連貫 Attack」，幾乎無真實踩踏／輪轉／步態與一致基準線。
- **Phase 3 最低動畫標準**：
  - **Vehicle（2 隻）**：連續同步前後輪轉、引擎／懸吊微震、車頂裝備動態、`CHASE` / `AGGRESSIVE` 雙表情零跳動切換、車頭大燈光錐、紅藍交替警燈閃爍、以及專屬特效（`firetruck` 噴水柱粒子池）。
  - **Creature（3 隻）**：高解析度逐幀 `8 幀 Run + 4 幀 Attack`（或依體型校準之穩定循環），固定地面基準線 `0px` 漂移、零服裝閃爍、保留各自代表性動態（`bear` 紅背心＋胸前白 V 字毛奔跑、`alien` 異質生物動態、`godzilla` 巨獸重量步態＋尾巴慣性＋咆哮／吐息）。
  - **Humanoid（5 隻）**：依各自結構選擇最適技術（乾淨 `8 幀 Run + 4 幀 Attack` Sprite Sheet 或模組化 Rig），避免強行套用公路車專用 `CyclistRig`（例如阿嬤為三輪車、殭屍為僵硬跳躍／跳踩節奏、紅衣小姐具長髮動態、外送員含保溫箱細節防變形）。

---

## 3. Character Manifest 現況與 Phase 3 技術分類

目前 `character-manifest.ts` 中 10 隻角色均已定義 `tier`、`targetDisplayHeight`、`palette`、`rimLight` 與 `legacy` fallback，且 `modernAssetPath` 皆為 `null`（安全回落舊版 PNG）。

### Phase 3 確認之技術分類

| 批次 | 角色 ID | 現有 Manifest `rigType` | Phase 3 採用技術路線 | 重用 Phase 2 元件 | 需新增之通用能力 |
|---|---|---|---|---|---|
| **Batch A** | `firetruck` | `vehicle_rig` | **`VehicleRig`** | `VehicleRig` + `ParticleContainer` 粒子池 + Additive 光錐 | 擴充 `VehicleRig` 支援配置化 `beaconMode: 'red_blue_alternating'`、車頂水砲／雲梯模組 (`topAttachment`)、以及 `AGGRESSIVE` 狀態觸發的固定容量**高壓噴水柱粒子池**（`water_cannon`） |
| **Batch A** | `ambulance` | `vehicle_rig` | **`VehicleRig`** | 直接重用擴充後之 `VehicleRig` | 零額外新類別：沿用 `red_blue_alternating` 紅藍交替警燈＋無煙霧／純車體避震配置 |
| **Batch B** | `bear` | `cyclist_rig` → 改為 `creature_sheet` | **`CreatureSpriteActor`** | `CreatureSpriteActor`（8 Run + 4 Attack） | 直接重用 `CreatureSpriteActor`（只需新增 `BEAR_SHEET_SPEC` 與 Tier L 尺寸） |
| **Batch B** | `alien` | `cyclist_rig` → 改為 `creature_sheet` | **`CreatureSpriteActor`** | `CreatureSpriteActor`（8 Run + 4 Attack） | 直接重用 `CreatureSpriteActor`（新增 `ALIEN_SHEET_SPEC`） |
| **Batch B** | `godzilla` | `cyclist_rig` → 改為 `creature_sheet` | **`CreatureSpriteActor`** | `CreatureSpriteActor`（8 Run + 4 Attack） | 直接重用 `CreatureSpriteActor`（新增 `GODZILLA_SHEET_SPEC`，搭配 Tier L 巨獸比例與背鰭發光） |
| **Batch C** | `jiangshi` | `cyclist_rig` → 評估 `creature_sheet` | **`CreatureSpriteActor`**（或專屬輕量模組） | `CreatureSpriteActor`（8 Run + 4 Attack） | 僵硬跳躍／節奏感動作與符紙擺動以逐幀校準呈現，避免強套公路車 IK |
| **Batch C** | `foodpanda` | `cyclist_rig` → 評估 `creature_sheet` | **`CreatureSpriteActor`**（或模組化 Rig） | 視 Hero Reference 結構決定，優先穩定無商標變形方案 | 確保外送箱與服裝細節幀間一致 |
| **Batch C** | `bikini` | `cyclist_rig` → 評估 `creature_sheet` | **`CreatureSpriteActor`**（或模組化 Rig） | 同上，自然運動姿態與 1:4.5 比例 | 徹底消除輪內黑塊與底部跳動 |
| **Batch C** | `redlady` | `cyclist_rig` → 評估 `creature_sheet` | **`CreatureSpriteActor`**（或模組化 Rig） | 同上，強調長髮飄動與幽綠邊光 | 零輪內黑塊與流暢長髮循環 |
| **Batch C** | `grandma` | `cyclist_rig` → 評估 `creature_sheet` | **`CreatureSpriteActor`**（或模組化 Rig） | 同上，保留斗笠、三輪車、青菜與暴氣表情 | 避免動作過度年輕化，維持親切穩健節奏 |

> **架構重點**：`VehicleRig` 將透過配置物件（`VehicleRigOptions`）支援 `dumptruck`、`firetruck`、`ambulance` 三台載具，**完全不修改 `dumptruck` 既有外觀、座標與五張素材**，亦不為每台車複製一份巨大類別。

---

## 4. 素材生成與去背需求

- **生圖管線**：使用 `image-generator` 依序先產出單一角色 **Hero Reference**（純 2D 側面朝右、純色 `#00FF00` 綠幕或乾淨單色底、對齊 Rider / Shiba / Dumptruck 的 *Stylized Cinematic Night-Ride 2D Illustration* 賽璐珞厚塗畫風），鎖定造型後再生成或拆分部件／動作幀。
- **去背與校準硬指標**：
  - PNG RGBA、真透明 Alpha、無假棋盤格、`green_spill = 0`。
  - 四邊保留 `≥ 15px` 安全透明留白（杜絕旋轉裁切與貼邊截斷）。
  - 車輪正圓居中（質心誤差 `< 1px`），雙表情底盤外輪廓 **IoU = `1.000000`**。
  - 若中途遭遇圖像生成服務額度不足，立即停止生圖並完整交付 Asset Brief、Prompt 與技術接口，絕不以幾何 placeholder 冒充。

---

## 5. Modern / Retro 隔離風險與防護策略

| 風險點 | 防護策略 |
|---|---|
| Retro Mode 誤載入 `assets/characters/modern/*` | `chase-scene.ts` 之 `_ensureAssets()` 與 `_buildChaser()` 嚴格包裹在 `if (this.sessionStyle === 'modern')` 內，且 `createModernVisualSession('retro', ...)` 固定回傳 `null`。 |
| 修改舊版 `assets/*.png` 或 `assets/retro/chasers/*.png` | 所有新素材一律寫入獨立目錄 `assets/characters/modern/{character-id}/`；舊檔保留為 fallback 與 Retro 資產，零修改。 |
| 變更 `themes.ts` 或 `game-state.ts` 造成玩法／Retro 偏移 | Phase 3 不修改 `game-state.ts`、`ble-manager.ts`、`visual-style.ts`、`retro-parallax.ts` 與 `assets/retro/**`；僅於 Modern 分支依 `resolveTargetDisplayHeight` 縮放新 Actor。 |
| 場景切換時紋理重複載入或粒子洩漏 | 透過 `loadModernPartBundle` 快取與 `actor.destroy()` 回收資源；所有粒子（煙霧、水柱）皆使用 PixiJS v8 `ParticleContainer` 固定容量槽位（0 次每幀動態配置）。 |

---

## 6. 預計執行順序（每次僅處理一隻角色，獨立驗收與 Checkpoint）

1. **Batch A — Vehicle Chasers**：`3A Firetruck` → `3B Ambulance`
2. **Batch B — Creature Chasers**：`3C Bear` → `3D Alien` → `3E Godzilla`
3. **Batch C — Humanoid Chasers**：`3F Jiangshi` → `3G Foodpanda` → `3H Bikini` → `3I Redlady` → `3J Grandma`

**目前立即啟動第一隻角色：`Phase 3A — Firetruck`**。
