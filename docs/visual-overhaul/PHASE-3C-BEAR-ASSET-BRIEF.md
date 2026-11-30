# PHASE 3C — Bear（Creature Sprite Sheet）Asset Brief & Prompts

> **建立日期**：2026-11-30  
> **角色 ID**：`bear`（Tier L — 大型生物追逐者；Phase 0 評分 `3.5/10` 全場最低，最高優先修復對象）  
> **技術路線**：`creature_sheet`（直接重用 Phase 2B `CreatureSpriteActor`：8 幀 Run + 4 幀 Attack，`384×384` 統一單格、`baselineRatio = 356/384`）  
> **目前狀態**：**`AWAITING ART ASSETS`**（`gemini-3.1-flash-image` 額度暫達上限 429，約 4 小時 42 分後重置；依 Phase 3 §7 規範，先完成 Asset Brief、Prompt 與技術接口規格，絕不使用幾何圖或 placeholder 假裝完成）。

---

## 1. Phase 0 嚴重缺陷與本階段必修正項目

1. **修復胸前白色 V 字領毛被去背挖空破洞**：台灣黑熊胸前標誌性淺米白／乳白色 V 字毛（`#f8fafc` / `#f1f5f9`）改採 `#00FF00` 綠幕去背＋連通元件保護，確保 100% 實心不透明，絕不誤挖成透明破洞。
2. **徹底根除紅背心幀間閃爍 Bug**：舊版 `assets/bear.png` Run 第 1–4 格沒穿衣、第 5–6 格突然出現紅背心。新版強制在 **全部 8 幀 Run 與全部 4 幀 Attack 均固定穿著同一件鮮紅運動背心（`#dc2626`）**，領口完整露出白色 V 字胸毛，零服裝閃爍。
3. **重製威嚴與幽默反差兼備的奔跑生物體態**：捨棄舊版黑塊假單車與靜止幀，依 Phase 3 §4.2 採用 **Creature Animation** 路線，呈現厚實肌肉感、重踏衝鋒步態與狂野揮爪咆哮，保留 Tier L 大型壓迫感。

---

## 2. 視覺定位、比例與風格對齊

- **正式畫風**：*Stylized Cinematic Night-Ride 2D Illustration*（對齊已驗收之 Rider、Shiba、Dumptruck、Firetruck、Ambulance）。
- **線稿與光影**：深靛墨線 `#121426`（禁死黑 `#000000`），3 層賽璐珞厚塗＋毛皮質感高光，頂前方 40° 主光，背部預留森林霧林主題之 **螢火青綠 Rim Light**（`#b8f28a`）。
- **視角**：**純 2D 側面視角（Side Profile）**，朝 **右側（+X）** 奔跑追逐。
- **比例級距**：**Tier L**（安全遊戲區高度 `62%–68%`），760p 下 `targetDisplayHeight = 330 px`（低於舊版 `380 px` 並明顯大於 Tier M 騎士 `275 px` 與 Tier S 柴犬 `160 px`）。

---

## 3. 正式素材規格（`assets/characters/modern/bear/`）

| 檔名 | 尺寸 (px) | 格線 | 單格尺寸 | 規格與校準要求 |
|---|---|---|---|---|
| `run-sheet.png` | `1536 × 768` | `4 × 2`（8 幀） | `384 × 384` | 完整重型熊類奔跑循環（四足／半直立狂奔撲衝）；每幀腳掌觸地線嚴格對齊 `y = 356`（`baselineRatio = 356/384`），胸前白 V 毛與紅背心 8/8 幀一致，四邊留白 ≥16px、`green_spill = 0`。 |
| `attack-sheet.png` | `1536 × 384` | `4 × 1`（4 幀） | `384 × 384` | 張口露齒咆哮＋前掌猛力揮爪撲擊（對應既有 `showAtk` 觸發）；同樣鎖定 `baselineRatio = 356/384`、紅背心與白 V 毛 4/4 幀一致、高度與體積與 Run 銜接平順。 |

### 程式接口預備（待正式 PNG 產出後再啟用）
- 在 `src/renderer/game/visual/characters/animation/creature-sprite-actor.ts` 新增 `BEAR_SHEET_SPEC`（`id: 'bear'`, `runSheet: 'assets/characters/modern/bear/run-sheet.png'`, `attackSheet: 'assets/characters/modern/bear/attack-sheet.png'`, `cellWidth: 384`, `cellHeight: 384`, `baselineRatio: 356 / 384`）。
- 在 `character-manifest.ts` 更新 `bear.rigType = 'creature_sheet'` 與 `bear.modernAssetPath = 'assets/characters/modern/bear'`（目前維持 `null` 以確保現有 Fallback 與 Build 100% 乾淨）。
- 在 `chase-scene.ts` 之 Modern 分支掛載 `CreatureSpriteActor(BEAR_SHEET_SPEC, ...)`。

---

## 4. 待額度恢復後直接使用之 AI 生圖 Prompts

### Prompt 1 — Bear Hero Reference（鎖定角色造型）
```text
Stylized cinematic 2D game character illustration, refined Japanese-Western cel-shading with soft gradients
matching Streets of Rage 4 and Hi-Fi RUSH art direction.
Subject: A powerful, imposing yet slightly humorous Formosan Black Bear (台灣黑熊) sprinting fiercely
in STRICTLY PURE 2D SIDE-PROFILE VIEW FACING RIGHT (zero 3/4 perspective).
Details: Thick dark charcoal-black fur (#26211e with cool deep blue-gray cel-shaded highlights so fur volume
is clearly readable in night scenes), unmistakable crisp cream-white V-shaped crescent fur patch on the chest
(#f8fafc), wearing a fitted vivid crimson-red athletic vest (#dc2626) with an open neckline clearly showing
the white V-shaped chest fur, fierce determined glowing golden-amber eyes, bared fangs, muscular limbs and
sharp claws mid-stride.
Art specs: Crisp dark indigo ink outer outline (#121426), 3-step cel shading with top-front 40-degree key light,
subtle forest-green rim light hint along the back.
Background: Completely flat, solid, uniform bright neon chroma-key green (#00FF00), ZERO drop shadow,
ZERO ground line, ZERO text, ZERO watermarks, generous empty solid green margin on all 4 sides.
```

### Prompt 2 — 8-Frame Run Sprite Sheet（依據 Hero Reference 生成）
```text
Using the locked Formosan Black Bear Hero Reference (exact same black fur, white V-shaped chest fur,
and vivid red athletic vest in EVERY SINGLE FRAME), generate a clean 4-columns by 2-rows (8-frame)
2D side-profile sprinting run cycle sprite sheet facing RIGHT on a flat solid #00FF00 green background.
Frame consistency rules:
- IDENTICAL head size, body length, red vest, white V-shaped chest fur, and scale in all 8 frames.
- Consistent horizontal ground baseline across all 8 frames, generous spacing between cells so limbs never touch.
- 8 smooth heavy-weight quadrupedal/loping bear gallop stride phases: contact -> push -> airborne stretch ->
  gathering -> opposite contact -> drive -> recoil -> recovery.
- ZERO grid lines, ZERO text, ZERO shadows, ZERO background props.
```

### Prompt 3 — 4-Frame Attack Sprite Sheet（依據 Hero Reference 生成）
```text
Using the locked Formosan Black Bear Hero Reference (exact same black fur, white V-shaped chest fur,
and vivid red athletic vest in EVERY SINGLE FRAME), generate a clean 4-columns by 1-row (4-frame)
2D side-profile lunging roar and claw-swipe attack animation facing RIGHT on a flat solid #00FF00 green background.
4 smooth frames: 1) coil back glaring, 2) rear up roaring with wide jaws, 3) powerful forward right-paw claw swipe
lunge, 4) follow-through heavy landing ready to loop back to run.
IDENTICAL scale, red vest, white V-chest fur, and ground baseline across all 4 frames. ZERO grid lines, ZERO shadows.
```
