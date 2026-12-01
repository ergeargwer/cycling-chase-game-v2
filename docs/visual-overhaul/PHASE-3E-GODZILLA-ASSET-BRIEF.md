# PHASE 3E — Godzilla（Creature Sprite Sheet）Asset Brief

> **建立日期**：2026-12-01  
> **角色 ID**：`godzilla`（Tier L — 巨型怪獸追逐者；Phase 0 評分 `5.5/10`）  
> **技術路線**：`creature_sheet`（直接重用 `CreatureSpriteActor`：8 幀 Run + 4 幀 Attack，`384×384` 統一單格、`baselineRatio = 356/384`）  
> **風格基準**：嚴格對齊 Rider、Shiba、Dumptruck、Firetruck、Ambulance、Bear 與 Alien。

---

## 1. 視覺設計定位與 Phase 0 缺陷修正

- **修正 Phase 0 痛點**：徹底消除舊版 `assets/godzilla.png` 之 2.14× 放大模糊、Run 2–6 幀靜止、Attack 第 4 幀被遺棄與輪子壓扁變形問題。
- **巨型怪獸威脅感與重量比例（Phase 3 §4.2）**：
  - 保留壓倒性巨型怪獸體格（Tier L `targetDisplayHeight = 345 px @ 760p`，嚴禁縮小成小型生物）。
  - 厚重深岩灰綠鱗甲（`#3b4d46`）配淺灰綠腹甲（`#94a396`）與深靛墨線（`#121426`）。
  - 標誌性鋸齒狀**核能電漿青發光背鰭**（`#5eead4`），由頸背一路延伸至粗壯長尾。
  - **重量感步態與尾巴慣性**：8 幀重踏奔襲循環具明顯雙足前後協調交替與粗重尾巴上下慣性擺動；4 幀攻擊動畫呈現背鰭核能蓄能暴亮＋仰首張口咆哮與原子吐息前兆蓄能光（對應既有 `showAtk` 觸發，絕不外溢黑塊或裁切邊界）。

---

## 2. 正式素材規格（`assets/characters/modern/godzilla/`）

| 檔名 | 尺寸 (px) | 格線 / 單格 | 規格與校準要求 |
|---|---|---|---|
| `run-sheet.png` | `1536×768` | `4×2` (8 幀) / `384×384` | 8 幀巨獸重踏衝鋒循環（前後足協調交替＋粗尾慣性波浪）；固定 `baselineRatio = 356/384`、四邊留白 ≥16px、`green_spill = 0`（完整保護核能青背鰭）。 |
| `attack-sheet.png` | `1536×384` | `4×1` (4 幀) / `384×384` | 4 幀背鰭蓄能暴亮＋張口狂暴咆哮與原子能量聚光前衝（對應既有 `showAtk` 觸發）；與 Run 體積與基準線無縫銜接。 |
