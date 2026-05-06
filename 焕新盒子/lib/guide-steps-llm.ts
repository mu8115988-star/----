/**
 * LLM 接入占位（当前未接线）。
 *
 * 将来可在此实现：意愿文案 + 底色摘要 + palette + 预算明细 → `RefreshGuideStep[]`。
 * 建议在 `generateRecipesValidated` 末尾：若启用 env，则用模型输出**替换**规则生成的 `guideSteps`，
 * 且必须校验每条 `itemName`/`qty` 与 `budgetBreakdown` 一致，禁止编造清单外物品。
 *
 * @see buildGuideStepsFromBudget in `./refresh-generate`
 */

export {}
