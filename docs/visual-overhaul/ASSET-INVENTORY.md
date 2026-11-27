# 美術素材總清單（Asset Inventory）

> **盤點範圍**：`assets/`（由 `public/assets -> ../assets` symlink 掛載為 Vite 靜態資源目錄）  
> **總計檔案數**：276 個圖片與設定檔，總磁碟容量約 **42.5 MB**（其中超過 **30.6 MB / 72%** 為未使用或重複檔案，建置時全數被複製進 `dist/assets/`）。

---

## 1. 現代模式執行期使用素材（Active Modern Assets）

| 檔案路徑 | 格式 / 色彩 | 尺寸 (px) | 檔案大小 | 透明率 / 半透明率 | 使用位置 | 狀態與問題 |
|---|---|---|---|---|---|---|
| `assets/rider.png` | PNG RGBA | 1536×600 | 800.2 KB | 73.6% / 11.3% | `chase-scene.ts:57-75` (`visual-style.ts:57`) | 使用中；畫風與追逐者不統一 |
| `assets/dog.png` | PNG RGBA | 1320×400 | 362.3 KB | 70.8% / 3.8% | `themes.ts:349` | 使用中；與 `shiba.png` 完全重複 |
| `assets/bear.png` | PNG RGBA | 1320×398 | 302.5 KB | 78.2% / 1.9% | `themes.ts:409` | **損壞**：胸口挖洞＋紅背心閃爍 |
| `assets/godzilla.png` | PNG RGBA | 1320×398 | 494.0 KB | 63.4% / 1.1% | `themes.ts:469` | 使用中；第 4 攻擊幀未用、輪內黑塊 |
| `assets/redlady.png` | PNG RGBA | 1320×398 | 387.8 KB | 66.8% / 1.6% | `themes.ts:533` | 使用中；輪內與車架黑塊、Run 靜止 |
| `assets/jiangshi.png` | PNG RGBA | 1320×398 | 327.2 KB | 72.6% / 0.9% | `themes.ts:596` | 使用中；輪內黑塊、Run 靜止 |
| `assets/alien.png` | PNG RGBA | 1320×398 | 360.0 KB | 72.5% / 0.9% | `themes.ts:655` | **損壞**：攻擊幀輪子截斷、手臂黑膜 |
| `assets/dumptruck.png` | PNG RGBA | 1320×398 | 573.0 KB | 57.8% / 1.0% | `themes.ts:714` | 使用中；2.87× 放大模糊、撞穿 HUD |
| `assets/foodpanda.png` | PNG RGBA | 1320×398 | 374.9 KB | 69.1% / 0.9% | `themes.ts:774` | 使用中；輪內黑塊＋底線、Run 靜止 |
| `assets/grandma.png` | PNG RGBA | 1320×398 | 480.6 KB | 66.3% / 0.6% | `themes.ts:834` | 使用中；輪內黑塊、Run 靜止 |
| `assets/ambulance.png` | PNG RGBA | 1320×398 | 392.1 KB | 66.5% / 0.6% | `themes.ts:893` | 使用中；2.92× 放大模糊 |
| `assets/firetruck.png` | PNG RGBA | 1320×398 | 497.7 KB | 60.6% / 0.7% | `themes.ts:952` | **損壞**：噴水幀黑塊光暈、2.89× 模糊 |
| `assets/bikini.png` | PNG RGBA | 1320×398 | 394.0 KB | 66.7% / 1.2% | `themes.ts:1011` | 使用中；輪內黑塊、底部抖動 |
| `assets/sweat.png` | PNG RGBA | 2816×1536 | **6,202.5 KB** | **0.0% / 0.0%** | `chase-scene.ts:74, 1389` | **嚴重損壞**：6.2 MB 無透明假棋盤格＋切片尺寸少一半＋右下角浮水印 |

**現代有效素材小計**：14 檔，共 **11.95 MB**（其中 `sweat.png` 單獨就佔 6.2 MB）。

---

## 2. 復古模式素材（Retro Assets — 不可破壞）

> **總計**：155 張正式像素素材 + 6 張 `_ai_ref` 參考圖（共 161 張，僅 **334.4 KB**，其中正式素材 ~59 KB）。

| 目錄 | 檔案數 | 規格尺寸 | 使用位置 | 狀態 |
|---|---|---|---|---|
| `assets/retro/characters/rider.png` | 1 | 288×96 (6×2 格, 48×48) | `visual-style.ts:56` | 正式使用，0% 半透明（硬邊乾淨） |
| `assets/retro/chasers/*.png` | 12 | 288×96 (6+3 格, 48×48) | `visual-style.ts:72` | 12 隻全齊，0% 半透明 |
| `assets/retro/tiles/shared/*.png` + 主題 tile | 15 | 16–48px 像素磚 | `visual-style.ts:98-106`, `retro-parallax.ts` | 正式使用（L0/L4） |
| `assets/retro/mid/<theme>/*.png` | 17 | 無縫像素長條 | `retro-parallax.ts:80-107` | 正式使用（L1/L2） |
| `assets/retro/props/<theme>/*.png` | 93 | 像素路側物件 | `retro-parallax.ts:158-171` | 正式使用（L3） |
| `assets/retro/fx/sweat.png` | 1 | 64×16 | `visual-style.ts:63`, `chase-scene.ts:1397` | 載入正常但切片索引越界（待 Phase 4 修復，不動圖檔） |
| `assets/retro/fx/<theme>/*.png` | 16 | 2f/4f 動畫條 | `visual-style.ts` manifest 列出 | 已宣告於 manifest，但 `retro-parallax.ts` 尚未實作 L6 掛載 |
| `assets/retro/_ai_ref/*` | 6 | 參考圖（275.4 KB） | 無 | 生成參考檔，未於執行期使用 |

---

## 3. 未使用／冗餘／脫節資產（Unused & Redundant Assets）

| 路徑 | 檔案數 | 總大小 | 尺寸 | 說明與處置建議（未來 Phase 清理，本階段禁止刪除） |
|---|---|---|---|---|
| `assets/backgrounds/*.png` | 11 | **23.2 MB** | 1920×1080 RGB | 11 個主題（缺 `shiba`）的高質感單張靜態插畫背景，**程式碼零引用**。可移出 `public/assets/` 至設計參考目錄，作為 Phase 3 繪製分層視差背景的色彩與構圖參考！ |
| `assets/backgrounds/*.jpg` | 11 | **3.3 MB** | 1280×720 RGB | 同上之 JPG 壓縮版，程式碼零引用。 |
| `assets/_sprite-preview/*` | 70 | **4.1 MB** | 不等 | 開發期切片除錯預覽圖（已列 `.gitignore`，但因 `public/assets` symlink 仍會被 Vite 打包進 `dist/`！）。 |
| `assets/shiba.png` | 1 | 362.3 KB | 1320×400 RGBA | 與 `assets/dog.png` 100% 相同（MD5 一致），程式碼只讀 `dog.png`。 |
| `assets/sprites/cyclist-frame1-left.png` | 1 | 46.7 KB | — | 早期測試單幀，程式碼零引用。 |
| `assets/chaser-frames.json` | 1 | ~20 KB | JSON | 未被程式 import，`displayHeight` 與 `themes.ts` 嚴重脫節。 |
| `assets/sprite-frames.json` | 1 | ~3 KB | JSON | 未被程式 import，僅為註解參考。 |

---

## 4. 關鍵發包體積影響

執行 `npm run build` 時，Vite 會將 `public/assets`（symlink 到 `assets/`）完整複製到 `dist/assets/`。目前光是不必要的 `backgrounds/`（26.5 MB）+ `_sprite-preview/`（4.1 MB）+ 損壞的 `sweat.png`（6.2 MB）就佔了 **36.8 MB** 打包體積。未來 Phase 1 建立正式資產管線時，應改為僅將「正式執行期 Atlas / WebP 資產」放入 `public/assets/`，開發原稿與參考圖移至獨立 `art-src/`（不進入 `public/`）。
