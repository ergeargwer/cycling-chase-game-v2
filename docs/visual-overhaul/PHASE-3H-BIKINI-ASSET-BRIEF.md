# PHASE 3H — Bikini（海濱運動跑者 — Humanoid Sprite Sheet）Asset Brief

> **建立日期**：2026-12-07  
> **角色 ID**：`bikini`（Tier M — 月光海濱河岸公路追逐者；Batch C Humanoid 第三隻）  
> **技術路線**：`creature_sheet`（直接重用 `CreatureSpriteActor`：8 幀海濱自然奔跑 Run + 4 幀陽光揮手加速衝刺 Attack，`512×384` 統一單格、`baselineRatio = 356/384`）  
> **風格基準**：嚴格對齊 Rider、Shiba、Dumptruck、Firetruck、Ambulance、Bear、Alien、Godzilla、Jiangshi 與 Foodpanda。

---

## 1. 視覺設計定位與 Phase 0 缺陷修正

- **修正 Phase 0 痛點**：徹底消除舊版 `assets/bikini.png` 之底部留白不齊（上下跳動 ~10px）、輪內／車架／手臂下大片實心黑塊、與玩家騎士頭身比分裂及假靜止幀問題。
- **自然健康運動美學（Phase 3 §4.3）**：
  - 保留原角色鮮紅海濱運動風兩截式泳裝（`#ef4444` 配簡潔白運動滾邊）、健康小麥色陽光肌理、海風飄揚的栗棕色長髮與紅白輕量跑鞋。
  - 採**自然、非誇張的 1:4.5 專業運動員比例與姿勢**（與玩家騎士、外送員同級協調，絕不以誇張身材取代角色美術品質）。
  - Tier M `targetDisplayHeight = 275 px @ 760p`，深靛墨線 `#121426`，頂前方 40° 主光與海月銀藍 Rim Light（`#7dd3fc`）。

---

## 2. 正式素材規格（`assets/characters/modern/bikini/`）

| 檔名 | 尺寸 (px) | 格線 / 單格 | 規格與校準要求 |
|---|---|---|---|
| `run-sheet.png` | `2048×768` | `4×2` (8 幀) / `512×384` | 8 幀流暢海濱慢跑／疾跑循環（長髮隨海風自然波浪擺動）；固定 `baselineRatio = 356/384`（0px 底部跳動）、四邊留白 ≥16px、`green_spill = 0`。 |
| `attack-sheet.png` | `2048×384` | `4×1` (4 幀) / `512×384` | 4 幀自信加速衝刺＋熱情揮手追逐（對應既有 `showAtk` 觸發）；與 Run 體積與基準線 1:1 銜接。 |
