// Modern Mode 角色多拆件／序列貼圖載入與釋放器（PixiJS v8.19.0）
// 嚴格只服務 Modern Mode；Retro Mode 永不呼叫本模組。

import * as PIXI from 'pixi.js'
import { unloadAssetAlias } from '../../../asset-loader'

export interface ModernPartBundleSpec {
  readonly characterId: string
  /** partKey -> 相對 public/ 的資產路徑，例如 "assets/characters/modern/rider/frame.png" */
  readonly parts: Readonly<Record<string, string>>
}

export type LoadedPartTextures = Record<string, PIXI.Texture>

const loadedBundles = new Map<string, string[]>()

export function modernPartAlias(characterId: string, partKey: string): string {
  return `modern-rig:${characterId}:${partKey}`
}

/**
 * 載入角色所有拆件貼圖（強制線性採樣 linear），任一關鍵拆件失敗則回傳 null 讓呼叫端安全回落 legacy。
 */
export async function loadModernPartBundle(
  spec: ModernPartBundleSpec,
): Promise<LoadedPartTextures | null> {
  const result: LoadedPartTextures = {}
  const aliases: string[] = []

  try {
    for (const [partKey, src] of Object.entries(spec.parts)) {
      const alias = modernPartAlias(spec.characterId, partKey)
      let tex = PIXI.Assets.get(alias) as PIXI.Texture | undefined
      if (!tex) {
        await PIXI.Assets.load({ alias, src })
        tex = PIXI.Assets.get(alias) as PIXI.Texture | undefined
      }
      if (!tex) {
        console.warn(`[modern-assets] missing texture after load: ${src}`)
        return null
      }
      if (tex.source) {
        tex.source.scaleMode = 'linear'
      }
      result[partKey] = tex
      aliases.push(alias)
    }
    loadedBundles.set(spec.characterId, aliases)
    return result
  } catch (err) {
    console.warn(`[modern-assets] failed to load bundle for ${spec.characterId}`, err)
    return null
  }
}

/** 釋放指定角色所有已載入的 Modern 拆件貼圖（切換角色／場景時避免 VRAM 累積） */
export async function unloadModernPartBundle(characterId: string): Promise<void> {
  const aliases = loadedBundles.get(characterId)
  if (!aliases) return
  for (const alias of aliases) {
    await unloadAssetAlias(alias)
  }
  loadedBundles.delete(characterId)
}
