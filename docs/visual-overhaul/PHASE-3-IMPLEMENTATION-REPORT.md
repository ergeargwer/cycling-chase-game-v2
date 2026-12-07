# PHASE 3 — Remaining Chasers Art Upgrade 實作總報告

> **報告狀態**：**`PARTIAL`**（Phase 3 全部 **10/10 隻追逐者**均已完成素材製作、整合、自動化檢核、使用者視覺驗收與獨立 Git Checkpoint：**3A Firetruck** `854cb18`、**3B Ambulance** `f4e3a3d`、**3C Bear** `9905dcb`、**3D Alien** `5c3dff6`、**3E Godzilla** `3a04112`、**3F Jiangshi** `79a1494`、**3G Foodpanda** `a148bcb`、**3H Bikini** `3f36ce8`、**3I Redlady** `40e23d0`、**3J Grandma** `Phase 3J - Grandma`；因本環境無法自動執行實機瀏覽器／Electron 截圖與 FPS/VRAM 量測，該項維持標註 `NOT VERIFIED`，故總狀態誠實維持 `PARTIAL`）
> **更新日期**：2026-12-07

---

## 1. Executive Summary

| 編號 | 批次 | 角色 | 技術路線 | 進度狀態 | Git Checkpoint | 實機截圖 |
|---|---|---|---|---|---|---|
| **3A** | Batch A (Vehicle) | **Firetruck** | `vehicle_rig`（5 部件 + 紅藍警燈 + 24 槽噴水柱粒子池） | **DONE & APPROVED** | `854cb18` (`Phase 3A - Firetruck`) | `NOT VERIFIED` |
| **3B** | Batch A (Vehicle) | **Ambulance** | `vehicle_rig`（3 部件 + 紅藍交替急診警燈） | **DONE & APPROVED** | `f4e3a3d` (`Phase 3B - Ambulance`) | `NOT VERIFIED` |
| **3C** | Batch B (Creature) | **Bear** | `creature_sheet`（8 Run + 4 Attack，紅背心＋白 V 毛） | **DONE & APPROVED** | `9905dcb` (`Phase 3C - Bear`) | `NOT VERIFIED` |
| **3D** | Batch B (Creature) | **Alien** | `creature_sheet`（8 Run + 4 Attack，異質反關節生物） | **DONE & APPROVED** | `5c3dff6` (`Phase 3D - Alien`) | `NOT VERIFIED` |
| **3E** | Batch B (Creature) | **Godzilla** | `creature_sheet`（8 Run + 4 Attack，512×384 巨獸長尾） | **DONE & APPROVED** | `3a04112` (`Phase 3E - Godzilla`) | `NOT VERIFIED` |
| **3F** | Batch C (Humanoid) | **Jiangshi** | `creature_sheet`（8 僵硬跳躍 + 4 黃符翻飛飛撲） | **DONE & APPROVED** | `79a1494` (`Phase 3F - Jiangshi`) | `NOT VERIFIED` |
| **3G** | Batch C (Humanoid) | **Foodpanda** | `creature_sheet`（8 疾奔趕單 + 4 焦急攔截衝刺） | **DONE & APPROVED** | `a148bcb` (`Phase 3G - Foodpanda`) | `NOT VERIFIED` |
| **3H** | Batch C (Humanoid) | **Bikini** | `creature_sheet`（8 海濱奔跑 + 4 陽光揮手衝刺） | **DONE & APPROVED** | `3f36ce8` (`Phase 3H - Bikini`) | `NOT VERIFIED` |
| **3I** | Batch C (Humanoid) | **Redlady** | `vehicle_rig`（粉紅淑女車 16 輻鏤空旋轉輪 + 猛鬼索命伸爪） | **DONE & APPROVED** | `40e23d0` (`Phase 3I - Redlady`) | `NOT VERIFIED` |
| **3J** | Batch C (Humanoid) | **Grandma** | `vehicle_rig`（酒紅電動助行車 5 輻旋轉輪 + 追上比倒讚唾棄體力） | **DONE & APPROVED** | `Phase 3J - Grandma` | `NOT VERIFIED` |

---

## 2. Technical Readiness

完整 10 隻追逐者之素材現況、原始／顯示尺寸、Manifest 設定、技術分類與風險隔離策略詳見：
- [PHASE-3-TECHNICAL-READINESS.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/PHASE-3-TECHNICAL-READINESS.md)

---

## 3. 已完成角色摘要

### 3A. Firetruck（消防車 — Tier XL `vehicle_rig`）
- **Brief 與獨立報告**：[PHASE-3A-FIRETRUCK-ASSET-BRIEF.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/PHASE-3A-FIRETRUCK-ASSET-BRIEF.md)、[PILOT-firetruck-REPORT.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/reports/PILOT-firetruck-REPORT.md)
- **Hero Reference 與 QA 預覽**：[firetruck-hero.jpg](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/firetruck-hero.jpg)、[firetruck-parts.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/firetruck-parts.png)、[firetruck-poses.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/firetruck-poses.png)
- **正式素材**：`assets/characters/modern/firetruck/`（5 張 RGBA PNG，總計 `1,033.1 KB`：`chassis_chase` & `chassis_aggressive` `816×492` IoU=`1.000000`、`turret` `250×108`、`wheel` `256×256` 質心誤差 `0.32px`、`water_spray` `128×128`，零溢色）。
- **動畫與特效**：重用配置化 `VehicleRig`，實作雙輪同步旋轉、車頂水砲後座力微震、紅藍雙色交替緊急警示燈、Additive 遠光燈光錐、動態主題 Rim Light，以及 `AGGRESSIVE` 狀態觸發的 PixiJS v8 `ParticleContainer` 24 槽固定容量高壓噴水柱粒子池（`ULTRA 19≤24` / `HIGH 16≤16` / `BALANCED 8≤8` / `PERFORMANCE 0≤0`）。

### 3B. Ambulance（救護車 — Tier XL `vehicle_rig`）
- **Brief 與獨立報告**：[PHASE-3B-AMBULANCE-ASSET-BRIEF.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/PHASE-3B-AMBULANCE-ASSET-BRIEF.md)、[PILOT-ambulance-REPORT.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/reports/PILOT-ambulance-REPORT.md)
- **Hero Reference 與 QA 預覽**：[ambulance-hero.jpg](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/ambulance-hero.jpg)、[ambulance-parts.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/ambulance-parts.png)、[ambulance-poses.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/ambulance-poses.png)
- **正式素材**：`assets/characters/modern/ambulance/`（3 張 RGBA PNG，總計 `1,015.4 KB`：`chassis_chase` & `chassis_aggressive` `849×492` IoU=`1.000000`、`wheel` `256×256` 質心誤差 **`0.00px`**，零綠溢色）。
- **動畫與特效**：零新增類別，直接重用 `VehicleRig`（`AMBULANCE_LAYOUT`：雙輪同步旋轉、紅藍交替爆閃急診警燈、Additive 遠光燈光錐、動態主題 Rim Light、`CHASE`/`AGGRESSIVE` 零跳動切換）。

### 3C. Bear（台灣黑熊 — Tier L `creature_sheet`）
- **Brief 與獨立報告**：[PHASE-3C-BEAR-ASSET-BRIEF.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/PHASE-3C-BEAR-ASSET-BRIEF.md)、[PILOT-bear-REPORT.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/reports/PILOT-bear-REPORT.md)
- **Hero Reference 與 QA 預覽**：[bear-hero.jpg](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/bear-hero.jpg)、[bear-sheet.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/bear-sheet.png)、[bear-poses.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/bear-poses.png)
- **正式素材**：`assets/characters/modern/bear/`（`run-sheet.png` `1536×768` 8 幀 `803.2 KB`、`attack-sheet.png` `1536×384` 4 幀 `430.5 KB`，總計 `1,233.7 KB`，`green_spill = 0`，徹底根除胸前白 V 毛破洞與紅背心閃爍 Bug）。
- **動畫與特效**：直接重用 `CreatureSpriteActor`（`BEAR_SHEET_SPEC`，`384×384`、`baselineRatio = 356/384`、Tier L `331 px @ 760p`）。

### 3D. Alien（異質外星生物 — Tier M `creature_sheet`）
- **Brief 與獨立報告**：[PHASE-3D-ALIEN-ASSET-BRIEF.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/PHASE-3D-ALIEN-ASSET-BRIEF.md)、[PILOT-alien-REPORT.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/reports/PILOT-alien-REPORT.md)
- **Hero Reference 與 QA 預覽**：[alien-hero.jpg](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/alien-hero.jpg)、[alien-sheet.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/alien-sheet.png)、[alien-poses.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/alien-poses.png)
- **正式素材**：`assets/characters/modern/alien/`（`run-sheet.png` `1536×768` 8 幀 `1,002.7 KB`、`attack-sheet.png` `1536×384` 4 幀 `402.0 KB`，總計 `1,404.7 KB`，`green_spill = 0`，徹底消除舊版底部截斷與手臂黑膜）。
- **動畫與特效**：直接重用 `CreatureSpriteActor`（`ALIEN_SHEET_SPEC`，`384×384`、`baselineRatio = 356/384`、Tier M `270 px @ 760p`）。

### 3E. Godzilla（巨型怪獸 — Tier L `creature_sheet`）
- **Brief 與獨立報告**：[PHASE-3E-GODZILLA-ASSET-BRIEF.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/PHASE-3E-GODZILLA-ASSET-BRIEF.md)、[PILOT-godzilla-REPORT.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/reports/PILOT-godzilla-REPORT.md)
- **Hero Reference 與 QA 預覽**：[godzilla-hero.jpg](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/godzilla-hero.jpg)、[godzilla-sheet.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/godzilla-sheet.png)、[godzilla-poses.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/godzilla-poses.png)
- **正式素材**：`assets/characters/modern/godzilla/`（`run-sheet.png` `2048×768` 8 幀 `1,317.2 KB`、`attack-sheet.png` `2048×384` 4 幀 `777.3 KB`，總計 `2,094.5 KB`，`512×384` 寬格容納完整長尾與 Run/Attack 1:1 等高對齊，`green_spill = 0`）。
- **動畫與特效**：直接重用 `CreatureSpriteActor`（`GODZILLA_SHEET_SPEC`，`512×384`、`baselineRatio = 356/384`、Tier L `346 px @ 760p`）。

### 3F. Jiangshi（跳殭屍 — Tier M `creature_sheet`）
- **Brief 與獨立報告**：[PHASE-3F-JIANGSHI-ASSET-BRIEF.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/PHASE-3F-JIANGSHI-ASSET-BRIEF.md)、[PILOT-jiangshi-REPORT.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/reports/PILOT-jiangshi-REPORT.md)
- **Hero Reference 與 QA 預覽**：[jiangshi-hero.jpg](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/jiangshi-hero.jpg)、[jiangshi-sheet.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/jiangshi-sheet.png)、[jiangshi-poses.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/jiangshi-poses.png)
- **正式素材**：`assets/characters/modern/jiangshi/`（`run-sheet.png` `2048×768` 8 幀 `608.5 KB`、`attack-sheet.png` `2048×384` 4 幀 `410.7 KB`，總計 `1,019.2 KB`，`green_spill = 0`，補齊清代官帽紅纓與黃符翻飛飛撲）。
- **動畫與特效**：直接重用 `CreatureSpriteActor`（`JIANGSHI_SHEET_SPEC`，`512×384`、`baselineRatio = 356/384`、Tier M `280 px @ 760p`）。

### 3G. Foodpanda（外送員 — Tier M `creature_sheet`）
- **Brief 與獨立報告**：[PHASE-3G-FOODPANDA-ASSET-BRIEF.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/PHASE-3G-FOODPANDA-ASSET-BRIEF.md)、[PILOT-foodpanda-REPORT.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/reports/PILOT-foodpanda-REPORT.md)
- **Hero Reference 與 QA 預覽**：[foodpanda-hero.jpg](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/foodpanda-hero.jpg)、[foodpanda-sheet.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/foodpanda-sheet.png)、[foodpanda-poses.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/foodpanda-poses.png)
- **正式素材**：`assets/characters/modern/foodpanda/`（`run-sheet.png` `2048×768` 8 幀 `904.5 KB`、`attack-sheet.png` `2048×384` 4 幀 `545.2 KB`，總計 `1,449.7 KB`，`green_spill = 0`，保溫箱與服裝細節 12/12 幀一致零變形）。
- **動畫與特效**：直接重用 `CreatureSpriteActor`（`FOODPANDA_SHEET_SPEC`，`512×384`、`baselineRatio = 356/384`、Tier M `280 px @ 760p`）。

### 3H. Bikini（海濱運動跑者 — Tier M `creature_sheet`）
- **Brief 與獨立報告**：[PHASE-3H-BIKINI-ASSET-BRIEF.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/PHASE-3H-BIKINI-ASSET-BRIEF.md)、[PILOT-bikini-REPORT.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/reports/PILOT-bikini-REPORT.md)
- **Hero Reference 與 QA 預覽**：[bikini-hero.jpg](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/bikini-hero.jpg)、[bikini-sheet.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/bikini-sheet.png)、[bikini-poses.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/bikini-poses.png)
- **正式素材**：`assets/characters/modern/bikini/`（`run-sheet.png` `2048×768` 8 幀 `770.4 KB`、`attack-sheet.png` `2048×384` 4 幀 `406.2 KB`，總計 `1,176.6 KB`，`green_spill = 0`，自然 1:4.5 運動比例、徹底修正底部跳動與黑塊）。
- **動畫與特效**：直接重用 `CreatureSpriteActor`（`BIKINI_SHEET_SPEC`，`512×384`、`baselineRatio = 356/384`、Tier M `275 px @ 760p`）。

### 3I. Redlady（粉紅淑女車猛鬼索命紅衣小姐 — Tier M `vehicle_rig`）
- **Brief 與獨立報告**：[PHASE-3I-REDLADY-ASSET-BRIEF.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/PHASE-3I-REDLADY-ASSET-BRIEF.md)、[PILOT-redlady-REPORT.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/reports/PILOT-redlady-REPORT.md)
- **Hero Reference 與 QA 預覽**：[redlady-hero.jpg](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/redlady-hero.jpg)、[redlady-parts.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/redlady-parts.png)、[redlady-poses.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/redlady-poses.png)
- **正式素材**：`assets/characters/modern/redlady/`（3 張 RGBA PNG，總計 `797.3 KB`：`chassis_chase` & `chassis_aggressive` `541×492` ECC 0.01px 對齊、`wheel` `256×256` 16 輻 100% 鏤空鋼絲輪，`green_spill = 0`）。
- **動畫與特效**：重用 `VehicleRig`（`wheelsBehindBody: true`，16 輻鏤空輪於粉紅前叉與鏈蓋後方 60fps 旋轉、車身狂飆微震、`CHASE` 陰森狂追 ↔ `AGGRESSIVE` 猛鬼索命張口伸爪無縫切換）。

### 3J. Grandma（電動助行車飆速阿嬤 — Tier M `vehicle_rig`）
- **Brief 與獨立報告**：[PHASE-3J-GRANDMA-ASSET-BRIEF.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/PHASE-3J-GRANDMA-ASSET-BRIEF.md)、[PILOT-grandma-REPORT.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/reports/PILOT-grandma-REPORT.md)
- **Hero Reference 與 QA 預覽**：[grandma-hero.jpg](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/grandma-hero.jpg)、[grandma-parts.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/grandma-parts.png)、[grandma-poses.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/grandma-poses.png)
- **正式素材**：`assets/characters/modern/grandma/`（3 張 RGBA PNG，總計 `584.5 KB`：`chassis_chase` & `chassis_aggressive` `491×492` ECC `0.011px` 對齊、`wheel` `256×256` 5 輻銀色鋁圈輪質心誤差 `0.63px`，`green_spill = 0`）。
- **動畫與特效**：重用 `VehicleRig`（`wheelsBehindBody: true`、`enableHeadlight: true`，雙輪於酒紅擋泥板後方 60fps 旋轉、暖黃車頭遠光燈光錐、`CHASE` 淡定飆速 ↔ `AGGRESSIVE` 皺眉撇嘴比出大倒讚唾棄騎士體力無縫切換）。

---

## 4. Modern / Retro 回歸與效能

- **Build & TypeScript**：Renderer `tsc`、`vite build`（748 modules, 10.64s）、Electron `tsc` 全數 PASS。
- **12/12 全角色 Manifest 與回歸**：`validateCharacterManifests()` 0 issues；全體 12 隻追逐者（Phase 2 Pilot 2 隻 + Phase 3 全部 10 隻）均已掛接 Modern 正式素材，Dumptruck / Shiba / Rider 行為與素材零回歸。
- **Retro Mode 隔離**：`createModernVisualSession('retro') === null`，全數 `assets/retro/**` 與復古邏輯零改動（實機截圖 `NOT VERIFIED`）。
- **實機 FPS / VRAM**：`NOT VERIFIED`。

---

## 5. 後續步驟與 Phase 4 建議

1. Phase 3 全部 10/10 隻追逐者已完成獨立 Git Checkpoint（`3A`～`3J`），可隨時將 `Phase 3I - Redlady` 與 `Phase 3J - Grandma` 推送備份至 GitHub `v2/main`。
2. **本機實機視覺與效能抽檢**：建議於本機執行 `npm run dev:web`，以 `?screen=chase&theme=<id>&style=modern` 與 `&style=retro` 快速巡檢 10 隻追逐者之實機動態、FPS 與 VRAM。
3. **Phase 4 建議方向（場景與環境視差藝術升級）**：
   - 針對 12 組主題場景（老街、墓園、夜市、海濱、山林、工地等）導入多層夜間電影感視差圖層（遠景天際線／中景建築剪影／近景路燈與反光路面），與現有 Modern 角色之 Rim Light 色溫與景深霧氣徹底融合。
   - 導入環境動態燈光（路燈光柱、路面車燈倒影、主題專屬氛圍微粒池）與畫質自動分級驗證。
