function toBlobPathname(input: string): string {
  if (!input) return ""
  if (input.startsWith("http://") || input.startsWith("https://")) {
    const u = new URL(input)
    return u.pathname.replace(/^\//, "")
  }
  return input.replace(/^\//, "")
}

async function sleep(ms: number) {
  await new Promise((r) => setTimeout(r, ms))
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const raw = searchParams.get("pathname") ?? searchParams.get("url") ?? ""
    const token = process.env.BLOB_READ_WRITE_TOKEN
    if (!token) {
      return Response.json({ error: "missing_blob_token" }, { status: 500 })
    }

    // Require a full blob URL to avoid guessing store hosts.
    const isUrl = raw.startsWith("http://") || raw.startsWith("https://")
    const targetUrl = isUrl ? raw : ""
    const pathname = toBlobPathname(raw)

    if (!pathname) {
      return Response.json({ error: "missing_pathname" }, { status: 400 })
    }
    if (!targetUrl) {
      return Response.json({ error: "missing_url" }, { status: 400 })
    }

    const ifNoneMatch = req.headers.get("if-none-match") ?? undefined
    const cacheControl = "private, max-age=3600"

    // Use direct fetch + longer timeout to avoid transient "fetch failed" in SDK.
    let lastErr: unknown = null
    for (let attempt = 0; attempt < 3; attempt++) {
      const controller = new AbortController()
      const timeoutMs = 25000
      const t = setTimeout(() => controller.abort(), timeoutMs)
      try {
        const res = await fetch(targetUrl, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            ...(ifNoneMatch ? { "If-None-Match": ifNoneMatch } : {}),
          },
          signal: controller.signal,
        })

        if (res.status === 304) {
          return new Response(null, {
            status: 304,
            headers: {
              ETag: res.headers.get("etag") ?? "",
              "Cache-Control": cacheControl,
            },
          })
        }

        if (!res.ok) {
          const text = await res.text().catch(() => "")
          return Response.json(
            { error: "blob_fetch_failed", status: res.status, pathname, message: text || res.statusText },
            { status: 500 },
          )
        }

        return new Response(res.body, {
          headers: {
            "Content-Type": res.headers.get("content-type") ?? "application/octet-stream",
            "X-Content-Type-Options": "nosniff",
            ETag: res.headers.get("etag") ?? "",
            "Cache-Control": cacheControl,
          },
        })
      } catch (e) {
        lastErr = e
        const delay = attempt === 0 ? 0 : attempt === 1 ? 300 : 900
        if (delay) await sleep(delay)
      } finally {
        clearTimeout(t)
      }
    }

    const message = lastErr instanceof Error ? lastErr.message : "unknown_error"
    return Response.json({ error: "blob_fetch_failed", message, pathname }, { status: 500 })
  } catch (err) {
    const message = err instanceof Error ? err.message : "unknown_error"
    return Response.json({ error: "blob_fetch_failed", message }, { status: 500 })
  }
}

