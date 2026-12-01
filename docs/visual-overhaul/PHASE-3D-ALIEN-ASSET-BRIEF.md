# PHASE 3D — Alien（Creature Sprite Sheet）Asset Brief

> **建立日期**：2026-11-30  
> **角色 ID**：`alien`（Tier M — 異質外星生物追逐者；Phase 0 評分 `4.7/10` 倒數第二）  
> **技術路線**：`creature_sheet`（直接重用 `CreatureSpriteActor`：8 幀 Run + 4 幀 Attack，`384×384` 統一單格、`baselineRatio = 356/384`）  
> **風格基準**：嚴格對齊 Rider、Shiba、Dumptruck、Firetruck、Ambulance 與 Bear。

---

## 1. 視覺設計定位與 Phase 0 缺陷修正

- **修正 Phase 0 痛點**：徹底消除舊版 `assets/alien.png` 之 Attack 幀底部截斷、手臂下大片黑膜殘留、輪內黑塊與單調靜止感。
- **異質外星生物辨識度（嚴禁做成普通人形）**：
  - 標誌性後傾膨大外星顱骨（Elongated Bulbous Cranium）＋巨大發光電漿青杏仁眼（`#2dd4bf`）。
  - 銀灰藍異質肌理（`#94a3b8` / `#64748b`）搭配深曜石生物裝甲紋路（`#0f172a`）與電漿青發光能量脈絡。
  - 修長三指利爪前肢與**反關節（Digitigrade）異星長腿**，呈現低伏迅捷、非人類力學的詭譎飛躍追逐步態。
- **視角與比例**：純 2D 側面朝右（`+X`），Tier M `targetDisplayHeight = 270 px @ 760p`，深靛墨線 `#121426`，頂前方 40° 主光與深夜麥田電漿青 Rim Light。

---

## 2. 正式素材規格（`assets/characters/modern/alien/`）

| 檔名 | 尺寸 (px) | 格線 / 單格 | 規格與校準要求 |
|---|---|---|---|
| `run-sheet.png` | `1536×768` | `4×2` (8 幀) / `384×384` | 8 幀異星反關節低伏掠地飛奔循環；固定 `baselineRatio = 356/384`、四邊留白 ≥16px、`green_spill = 0`。 |
| `attack-sheet.png` | `1536×384` | `4×1` (4 幀) / `384×384` | 4 幀雙眼暴亮電漿光＋修長三指利爪向前念力抓撲（對應既有 `showAtk` 觸發）；與 Run 體積與基準線無縫銜接。 |
