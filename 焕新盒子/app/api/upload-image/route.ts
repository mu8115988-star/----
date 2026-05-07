import { put } from "@vercel/blob"
import { NextResponse } from "next/server"

/** 与常见 Hobby 函数请求体上限对齐；超限请改用分片或更大套餐 */
export const runtime = "nodejs"

const MAX_BYTES = 4 * 1024 * 1024

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"])

/** 仅允许客户端生成的 uploads/uuid-filename 形态，防路径穿越 */
function resolvePathname(raw: unknown, fileName: string): string {
  if (
    typeof raw === "string" &&
    raw.startsWith("uploads/") &&
    raw.length <= 512 &&
    !raw.includes("..") &&
    /^uploads\/[\w.\-()]+$/.test(raw)
  ) {
    return raw
  }
  const safe = fileName.replace(/[^\w.\-()]+/g, "_").slice(0, 180)
  return `uploads/${crypto.randomUUID()}-${safe || "image"}`
}

export async function POST(req: Request) {
  try {
    const form = await req.formData()
    const file = form.get("file")
    const pathnameHint = form.get("pathname")

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "missing_file", message: "缺少文件字段 file" }, { status: 400 })
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ error: "invalid_type", message: "仅支持 JPG / PNG / WebP" }, { status: 400 })
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        {
          error: "payload_too_large",
          message: `单张不超过 ${MAX_BYTES / 1024 / 1024}MB（当前走服务端代传，受函数体积限制）`,
        },
        { status: 413 },
      )
    }

    const pathname = resolvePathname(pathnameHint, file.name)

    const blob = await put(pathname, file, {
      access: "private",
      addRandomSuffix: false,
    })

    return NextResponse.json({ url: blob.url })
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown_error"
    return NextResponse.json({ error: "upload_failed", message }, { status: 500 })
  }
}
