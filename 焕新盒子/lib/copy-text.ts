/** 客户端剪贴板写入；非 HTTPS 或权限被拒时返回 false */
export async function copyPlainText(text: string): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) return false
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
