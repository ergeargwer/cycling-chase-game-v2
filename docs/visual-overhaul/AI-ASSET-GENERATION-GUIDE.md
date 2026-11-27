# AI 美術素材製作與整合規格指南（AI Asset Generation Guide）

> **適用對象**：Phase 2（角色重製）、Phase 3（12 套電影視差場景）、Phase 4（VFX 粒子與光影）、Phase 5（UI 立繪與圖示）。  
> **配合規範**：所有產出皆須符合 [ART-BIBLE.md](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/ART-BIBLE.md) 之 §12 Quality Gate。

---

## 1. 核心生產哲學（為什麼不直接讓 AI 生整張 Sprite Sheet）

Phase 0 稽核證明，直接要求 AI 一次輸出 6–9 格多幀 Sprite Sheet 會產生四大災難：
1. **服裝與配件閃爍**（如現行 `bear.png` 第 5–6 幀突然出現紅背心）。
2. **假靜止動畫**（現行 10/12 隻追逐者 Run 6 幀完全未踩踏）。
3. **體積與基準線跳動**（如 `shiba` 高度 123–178px、`bikini` 底部跳動 6px）。
4. **封閉區域黑塊**（外圍 Flood-fill 去背無法清除車輪內與車架三角區）。

因此本專案正式採用 **「高解析度單張原稿 → AI 語意精準去背 → Krita 拆件 → 程式化 Rig / 精選關鍵幀」** 管線。

---

## 2. 角色原稿規格（Character Master Artwork）

### 2.1 畫布與格式
- **基準畫布**：單格／單角色原稿 **`512 × 512 px`**（大型載具 Tier XL 可用 **`768 × 512 px`**，保持寬高比 ≤ 1.65）。
- **留白安全邊距**：角色外輪廓距離畫布四邊至少預留 **24 px 透明安全區**（避免邊緣裁切與濾鏡溢位）。
- **檔案管理**：
  - 開發原始大檔（AI 生成原稿、Krita `.kra` 分層檔）存放於專案外或 `art-src/`（**嚴禁放入 `public/assets/`**）。
  - 正式上線資產經 Texture Atlas 打包為 **WebP / PNG + PixiJS JSON** 後，才輸出至 `public/assets/modern/`。

### 2.2 角色生成 Prompt 結構模板（固定畫風一致性）

所有 13 隻角色生成時皆套用同一套風格錨點（Style Anchor）與負面提示詞（Negative Prompt）：

```text
[Style Anchor — 全角色共用]
Stylized cinematic 2D game illustration, refined Japanese-Western cel-shading with soft gradients,
crisp dark indigo-brown ink outline (medium-bold outer silhouette, thinner inner detail lines),
3-step cel shading with subtle bounce light, clean side-profile view (strictly facing RIGHT,
maximum 10 degree depth), top-front 40-degree key light, high readability silhouette,
isolated on solid uniform neutral chroma-key background (#00FF00 or flat #FFFFFF with zero drop shadow),
commercial indie game art quality inspired by Streets of Rage 4 and Hi-Fi RUSH art direction.

[Subject Block — 依角色填入]
- Tier M Cyclist example: Young athletic road cyclist riding a sleek red racing bicycle,
  red helmet, red-and-white cycling jersey, dark navy cycling shorts, aerodynamic forward-leaning posture,
  1:4.5 stylized heroic proportion, spoked transparent bicycle wheels.
- Tier XL Anthropomorphic Vehicle example: Menacing anthropomorphic Taiwanese gravel dump truck,
  expressive angry glowing headlights/windshield eyes and metallic grille grin, heavy rugged tires,
  strictly side profile facing right with slight 10-degree thickness, weathered amber-orange paint.

[Negative Prompt — 嚴格禁止]
3/4 front perspective, isometric, top-down, sprite sheet grid, multiple poses, text, watermark,
checkerboard background, drop shadow on ground, blurry, low-res, solid black filled bicycle wheels,
cut off wheels, gore, photorealistic 3D render.
```

> **一致性的關鍵**：先生成並人工定稿 **Pilot 3 隻**（玩家騎士、`shiba`、`dumptruck`），後續 10 隻一律將這 3 張定稿圖作為 **IP-Adapter / Style Reference** 輸入，鎖定筆觸、線粗與上色質感。

---

## 3. 精準去背流程（Zero-Defect Alpha Pipeline）

**嚴格禁止**使用簡易魔術棒或外圍 Flood-fill 去背！必須執行以下步驟：

1. **AI 語意分割去背**：使用開源 **BiRefNet** 或 **RMBG-2.0**（本地 Python 執行，免費且對車輪輻條、髮絲鏤空精準度極高）。
2. **人工檢查三大高危區（Krita）**：
   - 車輪輪框內部與輻條間隙（鋪一層亮洋紅 `#FF00FF` 檢查底圖，確保無殘留黑塊或白邊）。
   - 車架三角區、手臂與龍頭夾角。
   - 淺色毛皮／白色車衣／救護車白漆（防止誤挖破洞，如舊版 `bear.png`）。
3. **Alpha Matting 去溢色（Decontaminate Colors）**：消除邊緣 1–2px 綠幕或白底溢色 Halo。
4. **基準線對齊**：將輪底／腳底最低不透明像素精準對齊畫布底部基準線（`baselineY`）。

---

## 4. 三類動畫拆件與製作規範

### 4.1 `cyclist_rig`（玩家騎士、`redlady`、`jiangshi`、`alien`、`foodpanda`、`grandma`、`bikini`、`bear`、`godzilla`）
在 Krita 中將定稿原稿拆分為以下獨立圖層，匯出 PNG 打包為單一角色 Texture Atlas：
- `wheel_rear.png` / `wheel_front.png`：正圓輪胎＋輪輻，樞紐點（Pivot）置於圓心，程式依速度連續旋轉。
- `bike_frame.png`：車架、龍頭、坐墊、車燈（不含輪子與踏板）。
- `leg_far.png` / `leg_near.png`（或拆大腿＋小腿）：掛載於曲柄中心，隨踏頻 60fps 平滑旋轉踩踏。
- `torso.png`：上身與手臂，隨功率微幅起伏與衝刺搖車。
- `head_normal.png` / `head_attack.png`（騎士為 `head_normal`, `head_nervous`, `head_sprint`）：用 AI Inpainting 局部重繪頭部表情，確保身體與單車 **100% 零閃爍**。
- `prop_secondary.png`（可選）：飄動長髮、殭屍符紙、外送保溫箱、阿嬤菜籃，由程式施加二次彈性擺動。

### 4.2 `vehicle_rig`（`dumptruck`、`ambulance`、`firetruck`）
- `chassis_normal.png` / `chassis_attack.png`：局部 Inpainting 重繪眼神、張嘴／噴水／警示狀態，車體結構 100% 固定。
- `wheel_rear.png` / `wheel_front.png`：獨立圓形輪胎，程式依路面速度連續旋轉。
- `fx_anchors`：於 manifest 標記車頭大燈座標、車頂警燈座標、排氣管座標，由 PixiJS Additive 光錐與粒子系統動態繪製，**禁止把光暈或黑底水花畫死在車體 PNG 裡**。

### 4.3 `creature_sheet`（`shiba`）
- 採用高解析度 **8 幀 Run + 4 幀 Attack** 逐幀 Atlas（單格 `512×512`）。
- 製作方式：以定稿柴犬為 Reference，使用線稿控制（ControlNet Pose / OpenPose / 手繪關鍵幀草圖）逐幀生成，並在 Krita 疊圖（Onion Skin）檢查每幀體積、腳底基準線與尾巴流暢度。

---

## 5. 電影視差背景生成規格（Phase 3 預備）

每個主題須產出 **4 個獨立圖層素材**（參考 `assets/backgrounds/*.jpg` 的色調與台灣在地元素，但改為水平構圖）：
1. **L0 Sky**（`1920×600` 或程式漸層＋月亮/雲層貼圖）
2. **L1 Far Strip**（`2560×420` Ultra / `1280×210` Perf，**左右無縫可平鋪**，底部透明過渡）
3. **L2 Mid Strip**（`2560×520` Ultra / `1280×260` Perf，**左右無縫可平鋪**，明確建築／森林／墓園輪廓，帶微霧氣）
4. **L3 Roadside Props Atlas**（單一 2048×2048 Atlas，包含 5–8 種等比例物件：高大路燈 `280–340px`、電線桿、招牌、護欄、行道樹等，去背乾淨且底部對齊路面）

**無縫檢驗規則**：在 Krita 開啟 Wrap-Around Mode（快捷鍵 `W`）檢視左右接縫，修補任何亮度斷層或截斷建築。

---

## 6. 嚴格退件清單（Hard Rejection Criteria）

出現以下任一瑕疵，資產一律退回修正，**禁止合入主分支**：
- 出現任何假灰白棋盤格背景（如舊版 `sweat.png`）或 AI 浮水印。
- 車輪內部、車架三角或手臂下方殘留純黑／純白塊。
- 淺色毛皮、服裝或車體被去背演算法挖空破洞。
- 幀間服裝、配件、輪徑或體積突然改變。
- 輪底／腳底接觸基準線偏移 > 1px。
- 原生單格解析度過低導致實際顯示放大倍率 > `1.0×`（所有新素材皆應為縮放倍率 ≤ `0.85×` 之降採樣銳利顯示）。
- 錯誤的 3/4 透視或朝向左方（所有角色原稿統一**朝右行進**）。
