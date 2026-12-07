# PHASE 3G — Foodpanda（外送員 — Humanoid Sprite Sheet）Asset Brief

> **建立日期**：2026-12-01  
> **角色 ID**：`foodpanda`（Tier M — 台灣夜市趕單外送員追逐者；Batch C Humanoid 第二隻）  
> **技術路線**：`creature_sheet`（直接重用 `CreatureSpriteActor`：8 幀疾奔趕單 Run + 4 幀全力衝刺揮手攔截 Attack，`512×384` 統一單格、`baselineRatio = 356/384`）  
> **風格基準**：嚴格對齊 Rider、Shiba、Dumptruck、Firetruck、Ambulance、Bear、Alien、Godzilla 與 Jiangshi。  
> **目前狀態**：**`HERO REFERENCE LOCKED — AWAITING QUOTA FOR SPRITE SHEETS`**（已鎖定 [foodpanda-hero.jpg](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/foodpanda-hero.jpg)；因 `gemini-3.1-flash-image` 額度達上限 429，預計 `2026-12-04 10:37 (+08:00)` 重置，重置後立即以該 Hero Reference 生成 8 幀 Run 與 4 幀 Attack 精靈表，絕不使用 placeholder）。

---

## 1. 視覺設計定位與 Phase 0 缺陷修正

- **修正 Phase 0 痛點**：徹底消除舊版 `assets/foodpanda.png` 比例過大（360px 壓過騎士）、輪內與底盤大片純黑殘留、底部 1px 黑地線、苦瓜臉靜止幀與 Attack 第 3 格高度驟降跳動問題。
- **角色辨識度與細節一致性（Phase 3 §4.3）**：
  - 台灣街頭極具辨識度的**亮桃粉紅（`#e11d74`）＋深炭灰（`#334155`）外送防風夾克**、亮桃粉紅安全帽與護目鏡、深灰運動褲與跑鞋。
  - 背上標誌性大型硬殼方形**亮桃粉紅保溫外送箱**，側面採簡潔俐落之純白幾何熊貓圖標（**嚴禁出現雜亂或幀間變形的文字商標**，確保 12/12 幀外觀 100% 穩定一致）。
  - 充滿台灣幽默感與熱血節奏的「趕單衝鋒」表情與 1:4.5 運動比例，Tier M `targetDisplayHeight = 280 px @ 760p`（與玩家騎士 `275 px` 同級協調）。

---

## 2. 正式素材規格（`assets/characters/modern/foodpanda/`）

| 檔名 | 尺寸 (px) | 格線 / 單格 | 規格與校準要求 |
|---|---|---|---|
| `run-sheet.png` | `2048×768` | `4×2` (8 幀) / `512×384` | 8 幀背著外送箱疾奔趕單完整跑步循環（保溫箱隨步伐自然微晃不變形）；固定 `baselineRatio = 356/384`、四邊留白 ≥16px、`green_spill = 0`。 |
| `attack-sheet.png` | `2048×384` | `4×1` (4 幀) / `512×384` | 4 幀全力前傾衝刺＋焦急揮手吶喊追趕（對應既有 `showAtk` 觸發）；與 Run 體積與基準線 1:1 銜接。 |
