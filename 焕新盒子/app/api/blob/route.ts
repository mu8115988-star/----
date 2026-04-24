import { get } from "@vercel/blob"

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
    const pathname = toBlobPathname(raw)

    if (!pathname) {
      return Response.json({ error: "missing_pathname" }, { status: 400 })
    }

    // Private blob reads can be flaky on some networks; retry a couple times.
    const ifNoneMatch = req.headers.get("if-none-match") ?? undefined
    let lastErr: unknown = null
    let result:
      | Awaited<ReturnType<typeof get>>
      | null
      | undefined = undefined

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        result = await get(pathname, { access: "private", ifNoneMatch })
        break
      } catch (e) {
        lastErr = e
        // Backoff: 0ms, 250ms, 750ms
        const delay = attempt === 0 ? 0 : attempt === 1 ? 250 : 750
        if (delay) await sleep(delay)
      }
    }

    if (!result && lastErr) {
      const message = lastErr instanceof Error ? lastErr.message : "unknown_error"
      return Response.json(
        { error: "blob_fetch_failed", message, pathname },
        { status: 500 },
      )
    }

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

