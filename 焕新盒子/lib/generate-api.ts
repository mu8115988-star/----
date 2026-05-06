import type { RefreshRecipe } from "./sample-data"

/** POST /api/generate 成功响应（Step 5 契约：3 套方案） */
export type GenerateApiSuccessBody = {
  recipes: RefreshRecipe[]
}

/** POST /api/generate 校验或解析失败 */
export type GenerateApiErrorBody = {
  error: string
}
