# PHASE 3F — Jiangshi（跳殭屍 — Humanoid Sprite Sheet）Asset Brief

> **建立日期**：2026-12-01  
> **角色 ID**：`jiangshi`（Tier M — 台灣民俗跳殭屍追逐者；Batch C Humanoid 第一隻）  
> **技術路線**：`creature_sheet`（重用 `CreatureSpriteActor`：8 幀僵硬節奏跳躍 Run + 4 幀符紙飛起紅眼撲擊 Attack，`384×384` 統一單格、`baselineRatio = 356/384`；避免強套公路車專用 IK）  
> **風格基準**：嚴格對齊 Rider、Shiba、Dumptruck、Firetruck、Ambulance、Bear、Alien 與 Godzilla。  
> **目前狀態**：**`HERO REFERENCE LOCKED — AWAITING QUOTA FOR SPRITE SHEETS`**（已鎖定 [jiangshi-hero.jpg](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/jiangshi-hero.jpg)；因 `gemini-3.1-flash-image` 達 429 額度上限，預計 `2026-12-01 13:27 (+08:00)` 重置，重置後立即以該 Hero Reference 生成 8 幀 Run 與 4 幀 Attack 精靈表，絕不使用 placeholder）。

---

## 1. 視覺設計定位與 Phase 0 缺陷修正

- **修正 Phase 0 痛點**：徹底補齊舊版 `assets/jiangshi.png` 缺乏清朝官帽的剪影弱點、清除輪內與車架實心黑塊，並將靜止幀升級為具強烈節奏感的**僵硬上下彈跳追逐動畫**。
- **民俗辨識度與比例（Phase 3 §4.3）**：
  - 標誌性清代官帽（紅絨頂珠與垂纓）＋額前鮮黃道士符紙（`#facc15` 紅硃砂符文）＋長黑辮。
  - 深靛青清朝官服（`#1e293b`）配金線滾邊補子與紅金袖口、蒼白青灰膚色、雙臂筆直前伸與深色長指爪。
  - 人形比例約 `1:4.5`，Tier M `targetDisplayHeight = 280 px @ 760p`，不血腥、強調民間懸疑與幽默反差。
- **動作節奏**：
  - **8 幀 Run（Stiff Hop Cycle）**：雙腳併攏微屈蓄力 → 僵直起跳騰空 → 滯空前衝（官服下擺、紅纓、長辮與黃符隨風飄揚）→ 僵硬落地微震緩衝，節奏感鮮明一致。
  - **4 幀 Attack（Talisman Flip Lunge）**：額前黃符被氣流吹起露出熾熱紅眼、雙手長爪前撲抓咬（對應既有 `showAtk` 觸發）。

---

## 2. 正式素材規格（`assets/characters/modern/jiangshi/`）

| 檔名 | 尺寸 (px) | 格線 / 單格 | 規格與校準要求 |
|---|---|---|---|
| `run-sheet.png` | `1536×768` | `4×2` (8 幀) / `384×384` | 8 幀僵硬節奏跳躍循環（含騰空與落地緩衝）；固定 `baselineRatio = 356/384`、四邊留白 ≥16px、`green_spill = 0`。 |
| `attack-sheet.png` | `1536×384` | `4×1` (4 幀) / `384×384` | 4 幀黃符翻飛＋紅眼張口長爪前撲；與 Run 體積與基準線 1:1 銜接。 |
