// 2-Bone Analytical Inverse Kinematics Solver（純數學，零依賴）
// 用於 CyclistRig：
// - 雙腿精準鎖定旋轉曲柄踏板（膝蓋自然向前彎曲，零腳滑／零關節斷裂）
// - 雙臂精準鎖定公路車下把位（身體衝刺前傾或顛簸時雙手仍緊握把手）

import type { Vec2 } from '../../visual-types'

export interface TwoBoneIKResult {
  /** 第一段骨頭（大腿 / 上臂）相對 +Y 向下軸的旋轉角（rad） */
  readonly upperAngle: number
  /** 第二段骨頭（小腿 / 前臂）相對 +Y 向下軸的旋轉角（rad） */
  readonly lowerAngle: number
  /** 關節點（膝蓋 / 手肘）在角色局部座標系中的位置 */
  readonly joint: Vec2
  /** 實際末端位置（受最大伸展長度夾限） */
  readonly end: Vec2
}

/**
 * 求解 2D 二節反向運動學。
 * @param root        起始關節（髖關節 / 肩關節）
 * @param target      目標點（踏板 / 把手）
 * @param upperLen    第一段長度（大腿 / 上臂）
 * @param lowerLen    第二段長度（小腿 / 前臂）
 * @param bendDir     彎曲方向：+1 表示朝行進方向前方彎（膝蓋向右/+X），-1 表示向後彎（手肘向左/-X）
 */
export function solveTwoBoneIK(
  root: Vec2,
  target: Vec2,
  upperLen: number,
  lowerLen: number,
  bendDir: 1 | -1,
): TwoBoneIKResult {
  const dx = target.x - root.x
  const dy = target.y - root.y
  const rawDist = Math.hypot(dx, dy)

  // 避免過度伸直導致 acos NaN 或奇異點抖動
  const minDist = Math.abs(upperLen - lowerLen) + 1
  const maxDist = (upperLen + lowerLen) * 0.992
  const dist = Math.max(minDist, Math.min(maxDist, rawDist))

  // 從 root 指向 target 的方向角（以 +X 為 0，順時針為正）
  const baseAngle = Math.atan2(dy, dx)

  // 餘弦定理求第一段骨頭相對 baseAngle 的偏移角
  const cosAlpha =
    (upperLen * upperLen + dist * dist - lowerLen * lowerLen) /
    (2 * upperLen * dist)
  const alpha = Math.acos(Math.max(-1, Math.min(1, cosAlpha)))

  // bendDir = +1 時膝蓋偏向順時針/前側（在朝右的螢幕座標 +X 右、+Y 下，膝蓋向前為 -alpha）
  const upperDirAngle = baseAngle - bendDir * alpha

  const jointX = root.x + Math.cos(upperDirAngle) * upperLen
  const jointY = root.y + Math.sin(upperDirAngle) * upperLen

  const endX = root.x + Math.cos(baseAngle) * dist
  const endY = root.y + Math.sin(baseAngle) * dist

  const lowerDirAngle = Math.atan2(endY - jointY, endX - jointX)

  // 轉換為相對 +Y（垂直向下 limb 圖片朝向）的 PixiJS rotation：
  // PixiJS 中 +Y 方向為 Math.PI / 2，因此 rotation = dirAngle - Math.PI / 2
  return {
    upperAngle: upperDirAngle - Math.PI / 2,
    lowerAngle: lowerDirAngle - Math.PI / 2,
    joint: { x: jointX, y: jointY },
    end: { x: endX, y: endY },
  }
}
