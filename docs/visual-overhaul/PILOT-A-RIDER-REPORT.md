# PILOT A — Player Rider（Cyclist Rig）驗收報告

> **完成日期**：2026-11-27  
> **技術路線**：`cyclist_rig`（PixiJS v8 `Container + Pivot + Sprite` ＋ 2-Bone Analytical IK）  
> **狀態**：程式整合、資產去背、靜態與數學驗證全數通過；**實機瀏覽器／Electron 截圖標註為 `NOT VERIFIED`**（見 §5）。

---

## 1. 修改與新增檔案清單

### 新增程式碼（`src/renderer/game/visual/characters/`）
- `src/renderer/game/visual/characters/renderers/character-actor.ts` — 共用 `ModernCharacterActor` 與只讀 `CharacterUpdateInput` 契約（Pilot A / B / C 共用）。
- `src/renderer/game/visual/characters/rig/ik-solver.ts` — 純數學 2-Bone Analytical IK 求解器（鎖定踏板踩踏與把手握持）。
- `src/renderer/game/visual/characters/assets/modern-character-assets.ts` — Modern Mode 專屬多拆件載入／卸載器（`linear` 採樣，Retro Mode 永不呼叫）。
- `src/renderer/game/visual/characters/rig/cyclist-rig.ts` — 完整 `CyclistRig` 實作（雙層接觸陰影、遠／近側四肢層次、前後獨立車輪、3 種頭部表情、前燈光錐、尾燈脈衝、動態主題 Rim Light、衝刺氣流線）。

### 修改既有檔案
- `src/renderer/game/visual/characters/character-manifest.ts` — 更新 `rider.modernAssetPath = 'assets/characters/modern/rider'`（保留 `legacy` 作為安全 Fallback）。
- `src/renderer/game/visual/index.ts` — 匯出 Pilot A 新增模組。
- `src/renderer/game/chase-scene.ts` — 僅在 `sessionStyle === 'modern' && modernVisual !== null` 時載入並掛接 `CyclistRig`，Retro Mode 100% 走原路徑不動。

### 新增報告與視覺檢核圖（`docs/visual-overhaul/`）
- `docs/visual-overhaul/PHASE-2-TECHNICAL-READINESS.md`
- `docs/visual-overhaul/PILOT-A-RIDER-REPORT.md`
- `docs/visual-overhaul/previews/pilot-a-rider-parts.png`（10 部件去背 QA 總覽）
- `docs/visual-overhaul/previews/pilot-a-rider-poses.png`（`CRUISE` / `SPRINT` / `DANGER / LOOK BACK` 三狀態關節校準合成圖）

---

## 2. 新增素材清單（`assets/characters/modern/rider/`）

所有素材採高解析度 AI 生成（固定 Art Bible 風格）＋ OpenCV HSV 綠幕精準去背與 Despill 去溢色，經逐張目視檢查與像素自動化檢核：

| 檔名 | 尺寸 (px) | 格式 | 大小 | 透明率 | 綠溢色殘留 | 備註 |
|---|---|---|---|---|---|---|
| `frame.png` | 512×364 | PNG RGBA | 131.7 KB | 73.6% | 0 px | 紅黑碳纖公路車架＋水壺＋後變速＋鏤空車架三角（已移除靜態曲柄臂） |
| `wheel.png` | 320×320 | PNG RGBA | 114.0 KB | 61.6% | 0 px | 正圓置中細輻條輪組（輪內 100% 透明，前後輪共用此貼圖零重複 VRAM） |
| `torso.png` | 314×320 | PNG RGBA | 99.9 KB | 43.2% | 0 px | 紅白賽車服＋深藍車褲，40° 競速前傾 |
| `head_cruise.png` | 224×256 | PNG RGBA | 77.9 KB | 33.4% | 0 px | 紅色空力安全帽＋黑髮，專注微笑（純側面朝右） |
| `head_sprint.png` | 225×256 | PNG RGBA | 80.0 KB | 33.1% | 0 px | 同款安全帽與比例，咬牙全力衝刺表情 |
| `head_danger.png` | 224×256 | PNG RGBA | 80.7 KB | 31.1% | 0 px | 同款安全帽與比例，回頭朝左張望緊張表情 |
| `upper_leg.png` | 101×256 | PNG RGBA | 27.0 KB | 27.7% | 0 px | 車褲大腿＋膝關節（遠／近腿共用，遠側微暗 tint 區分層次） |
| `lower_leg.png` | 117×256 | PNG RGBA | 27.7 KB | 51.5% | 0 px | 小腿＋白襪＋紅黑卡鞋（鞋底平貼踏板） |
| `upper_arm.png` | 97×220 | PNG RGBA | 29.1 KB | 28.5% | 0 px | 紅白袖口＋上臂（無縫銜接軀幹肩部） |
| `forearm.png` | 87×220 | PNG RGBA | 21.2 KB | 47.2% | 0 px | 前臂＋紅黑半指手套（握把姿態） |

**10 部件總容量**：**689.3 KB**（比舊版單張 `assets/rider.png` 800.2 KB 更小，但解析度與動態流暢度大幅提升；舊版 `assets/rider.png` 完整保留作為安全 Fallback，未刪除）。

---

## 3. 動畫技術說明（Cyclist Rig + 2-Bone IK）

1. **統一座標系**：Canonical Space 原點 `(0, 0)` 位於前後輪觸地線中心（等同 `anchor(0.5, 1.0)`），任何縮放與坡度旋轉皆以地面為基準，零浮空、零幀間跳動。
2. **精準 2-Bone IK 驅動**：
   - 雙腿（遠／近腿相位差 `π`）由 `solveTwoBoneIK` 鎖定旋轉曲柄上的左右踏板，膝蓋自然向前（`+X`）彎曲，腳掌永不滑離踏板。
   - 雙臂（遠／近臂）由 `solveTwoBoneIK` 鎖定公路車下把位，即使軀幹在 `SPRINT` 狀態前傾或隨踩踏上下擺動，雙手依然緊握把手。
3. **三種動畫狀態（只讀既有狀態，不修改玩法）**：
   - `CRUISE`：自然穩定踩踏、車輪連續旋轉、身體微幅呼吸擺動。
   - `SPRINT`（`powerRatio >= 1.15`）：身體平滑前傾（`+0.14 rad`）、踩踏與擺動強度提升、切換咬牙表情、啟動預先配置之 6 條 Additive 氣流速度線（`PERFORMANCE` 模式自動關閉）。
   - `DANGER / LOOK BACK`（`isNervous || isDanger`）：頭部切換為回頭張望表情（掛載於 `torsoContainer` 內，頭盔永不與頸部脫離）、尾燈急促紅光脈衝。
4. **訓練數據唯讀聯動**：
   - 車輪轉速讀取 `roadSpeedPxPerSec`；踩踏轉速優先讀取 `state.currentCadence`（無 BLE 踏頻時依 `powerRatio` 平滑預設 60–115 RPM，絕不卡死或閃爍）。
5. **畫質分級相容**：`ULTRA` / `HIGH` / `BALANCED` / `PERFORMANCE` 皆保留完整角色高解析度，僅依設定開關動態陰影、前燈光錐、Rim Light 與衝刺速度線；全數 DisplayObject 預先建立重用，零每幀配置。

---

## 4. Build、TypeScript 與自動化測試結果

| 測試項目 | 結果 | 細節 |
|---|---|---|
| Renderer TypeScript (`tsc`) | **PASS** | 0 errors |
| Vite Production Build (`vite build`) | **PASS** | 746 modules transformed, 10.60s |
| Electron TypeScript (`tsc -p tsconfig.electron.json`) | **PASS** | 0 errors |
| 10 項新增 PNG 存在性 / RGBA / 透明率 / 零綠溢色檢查 | **PASS** | 10/10 通過，`green_spill = 0` |
| Character Manifest 完整性 (`validateCharacterManifests`) | **PASS** | 0 issues，`rider.modernAssetPath` 已就緒 |
| 360° 2-Bone IK 連續性與骨長精度驗證（36 角度） | **PASS** | 全部有限值，誤差 < 0.5px |
| HUD 安全區檢核（900×600 / 1280×760 / 1920×1080） | **PASS** | 顯示高分別為 205 / 275 / 416 px，皆嚴格低於頂欄 ≥24px |
| Modern / Retro 隔離檢核 | **PASS** | `createModernVisualSession('retro') === null`；Retro Mode 不載入 `RIDER_MODERN_PARTS` |

---

## 5. 視覺預覽與實機畫面驗證狀態

- **拆件去背 QA 圖**：[pilot-a-rider-parts.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/pilot-a-rider-parts.png)
- **三狀態關節校準合成圖（CRUISE / SPRINT / DANGER）**：[pilot-a-rider-poses.png](file:///home/sweet/.gemini/antigravity/scratch/cycling-chase-game/docs/visual-overhaul/previews/pilot-a-rider-poses.png)
- **遊戲實機瀏覽器／Electron 運行截圖**：**`NOT VERIFIED`**（本環境內建瀏覽器存取 `http://localhost:5173` 需手動授權 Origin，無法自動擷取實機畫面；請於本機啟動 `npm run dev:web` 實際檢視 `?screen=chase&theme=shiba&style=modern` 與 `&style=retro`）。

---

## 6. 已知問題與後續微調點

1. 目前 `head_danger.png` 採回頭瞬間切換，未來 Phase 4 可加入 80ms 微縮放過渡使轉頭更柔順。
2. 實機運行下若於極窄視窗或不同 `groundY` 下有細微比例感受差異，可直接調整 `DEFAULT_RIDER_RIG_LAYOUT` 常數而無需重畫素材。
3. 舊版 `assets/sweat.png` 仍未於本階段替換（依 Roadmap 留待 Phase 4 統一粒子池處理）。

---

## 7. Git Checkpoint 狀態（未自動提交，待您確認）

依規則不自動執行 `git commit`。若您審核通過 Pilot A，建議執行：

```bash
git add docs/visual-overhaul/ assets/characters/modern/rider/ src/renderer/game/visual/ src/renderer/game/asset-loader.ts src/renderer/game/themes.ts src/renderer/game/chase-scene.ts
git commit -m "Phase 2A - Rider Cyclist Rig"
```
