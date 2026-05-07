import type { BaseColor } from "./draft"

/** 用于判断是否需要重新请求 `/api/generate`（含底色、意愿、再生成种子） */
export function buildGenerateInputHash(params: {
  confirmedBaseColors: BaseColor[]
  intentText: string
  intentMoodTags: string[]
  regenerateSeed: number
}): string {
  return JSON.stringify({
    /** 生成器契约修订：变更则跳过客户端草稿缓存，重新请求 API */
    v: 13,
    seed: params.regenerateSeed,
    colors: params.confirmedBaseColors.map((c) => ({
      name: c.name.trim(),
      hex: c.hex.trim().toUpperCase(),
    })),
    text: params.intentText.trim(),
    tags: [...params.intentMoodTags].map((t) => String(t).trim()).sort(),
  })
}
