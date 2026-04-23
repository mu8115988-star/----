import { get } from "@vercel/blob"

function toBlobPathname(input: string): string {
  if (!input) return ""
  if (input.startsWith("http://") || input.startsWith("https://")) {
    const u = new URL(input)
    return u.pathname.replace(/^\//, "")
  }
  return input.replace(/^\//, "")
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const raw = searchParams.get("pathname") ?? searchParams.get("url") ?? ""
    const pathname = toBlobPathname(raw)

    if (!pathname) {
      return Response.json({ error: "missing_pathname" }, { status: 400 })
    }

    const result = await get(pathname, {
      access: "private",
      ifNoneMatch: req.headers.get("if-none-match") ?? undefined,
    })

    if (!result) {
      return new Response("Not found", { status: 404 })
    }

    if (result.statusCode === 304) {
      return new Response(null, {
        status: 304,
        headers: {
          ETag: result.blob.etag,
          "Cache-Control": "private, no-cache",
        },
      })
    }

    return new Response(result.stream, {
      headers: {
        "Content-Type": result.blob.contentType,
        "X-Content-Type-Options": "nosniff",
        ETag: result.blob.etag,
        "Cache-Control": "private, no-cache",
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown_error"
    return Response.json({ error: "blob_fetch_failed", message }, { status: 500 })
  }
}

