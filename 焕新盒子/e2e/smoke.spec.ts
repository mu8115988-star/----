import { expect, test } from "@playwright/test"

/**
 * 轻量 Step 8：单条冒烟 — 示例图走通创建闭环（不测失败路径、不强依赖 data-testid）。
 * 首次：`npx playwright install chromium`
 */
test("示例图：上传→底色→意愿→生成→复制入口→再生成", async ({ page }) => {
  await page.goto("/create/upload")

  await page.getByRole("button", { name: "使用示例照片" }).click()
  await expect(page.getByRole("button", { name: "下一步" })).toBeEnabled({ timeout: 5000 })
  await page.getByRole("button", { name: "下一步" }).click()

  await page.waitForURL("**/create/base-colors")
  await expect(page.getByText("已生成候选")).toBeVisible({ timeout: 25_000 })

  await page
    .getByRole("button")
    .filter({ has: page.locator(".font-mono") })
    .first()
    .click()
  await expect(page.getByRole("button", { name: "下一步" })).toBeEnabled()
  await page.getByRole("button", { name: "下一步" }).click()

  await page.waitForURL("**/create/intent")
  await page.getByPlaceholder(/想让书桌更利索一点/).fill("E2E：治愈感与利索桌面")
  await page.getByRole("button", { name: "下一步" }).click()

  await page.waitForURL("**/create/results")
  await expect(page.getByRole("tab", { name: /暖色/ })).toBeVisible({ timeout: 30_000 })
  await expect(page.getByRole("button", { name: "一键复制全部小红书词" })).toBeVisible()

  await page.getByRole("button", { name: /再生成一版/ }).click()
  await expect(page.getByText("已换新一版方案")).toBeVisible({ timeout: 30_000 })
})
